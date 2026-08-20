import ExcelJS from 'exceljs';
import { normalizePhoneNumberForWhatsApp } from './phoneUtils';
import { isValidEmail, sanitizeInput } from './security';

export interface ColumnMapping {
  name: string;
  email: string;
  phone: string;
  company: string;
  services: string;
  status: string;
  notes: string;
  budget: string;
}

export interface ParsedRowData {
  id?: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  services?: string[];
  status?: string;
  notes?: string;
  budget?: string;
  isValid: boolean;
  isDuplicate: boolean;
  errors: string[];
  matchedExistingId?: string;
  raw: Record<string, any>;
}

export interface ImportValidationResult {
  total: number;
  validRows: ParsedRowData[];
  duplicateRows: ParsedRowData[];
  invalidRows: ParsedRowData[];
  unmappedColumns: string[];
}

/**
 * Security limits & validation constants
 */
export const MAX_EXCEL_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB limit
export const MAX_IMPORT_ROW_LIMIT = 5000; // Limit max rows to protect against memory exhaustion

/**
 * Strips dangerous formula prefixes to prevent CSV/Excel Formula Injection (CWE-1236)
 */
export function sanitizeFormulaInjection(value: any): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  // If the cell begins with formula characters (=, +, -, @, tab, return, newline)
  if (/^[\=\+\-\@\t\r\n]/.test(str)) {
    return `'${str}`; // Prepend single quote to neutralize formula execution in spreadsheet software
  }
  return str;
}

/**
 * Prototype pollution safe key assignment
 */
function safeAssignProp(target: Record<string, any>, key: string, value: any): void {
  const sanitizedKey = key.trim();
  // Reject prototype pollution vectors
  if (
    sanitizedKey === '__proto__' ||
    sanitizedKey === 'constructor' ||
    sanitizedKey === 'prototype' ||
    sanitizedKey.length === 0
  ) {
    return;
  }
  target[sanitizedKey] = value;
}

/**
 * Safely extracts raw scalar text from ExcelJS CellValue without executing formulas
 */
function extractScalarCellValue(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) {
    return '';
  }
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value).trim();
  }
  if (value instanceof Date) {
    return value.toISOString().split('T')[0];
  }
  // Formula or RichText object
  if (typeof value === 'object') {
    if ('result' in value && value.result !== undefined && value.result !== null) {
      return String(value.result).trim();
    }
    if ('richText' in value && Array.isArray(value.richText)) {
      return value.richText.map((item) => item.text || '').join('').trim();
    }
    if ('text' in value && typeof value.text === 'string') {
      return value.text.trim();
    }
  }
  return '';
}

/**
 * Auto detects the best matching column for each standard field
 */
export function autoDetectColumnMapping(headers: string[]): ColumnMapping {
  const normalize = (h: string) => h.toLowerCase().trim().replace(/[\s\-_]/g, '');

  const findMatch = (aliases: string[]): string => {
    for (const header of headers) {
      const norm = normalize(header);
      for (const alias of aliases) {
        if (norm === normalize(alias) || norm.includes(normalize(alias))) {
          return header;
        }
      }
    }
    return '';
  };

  return {
    name: findMatch(['name', 'fullname', 'full name', 'customer', 'customer name', 'client', 'client name', 'الاسم', 'اسم العميل', 'الاسم بالكامل']),
    email: findMatch(['email', 'e-mail', 'email address', 'mail', 'البريد', 'البريد الالكتروني', 'الايميل']),
    phone: findMatch(['phone', 'phone number', 'mobile', 'mobile number', 'whatsapp', 'cell', 'الهاتف', 'الموبايل', 'رقم الهاتف', 'واتساب', 'تليفون', 'جوال']),
    company: findMatch(['company', 'company name', 'business', 'brand', 'organization', 'الشركة', 'اسم الشركة', 'المؤسسة', 'النشاط']),
    services: findMatch(['service', 'services', 'service type', 'requested service', 'category', 'الخدمة', 'نوع الخدمة', 'الخدمة المطلوبة', 'الخدمات']),
    status: findMatch(['status', 'state', 'الحالة', 'حالة العميل']),
    notes: findMatch(['notes', 'note', 'message', 'description', 'comments', 'details', 'ملاحظات', 'رسالة', 'الوصف', 'تفاصيل']),
    budget: findMatch(['budget', 'price', 'cost', 'amount', 'الميزانية', 'التكلفة', 'السعر']),
  };
}

/**
 * Hardened parser for spreadsheet files (.xlsx) using ExcelJS.
 * Validates file boundaries, prevents Prototype Pollution, and neutralizes formula execution.
 */
export async function parseSpreadsheetFile(file: File): Promise<{ headers: string[]; rows: Record<string, any>[] }> {
  // 1. File size validation
  if (file.size > MAX_EXCEL_FILE_SIZE_BYTES) {
    throw new Error(
      `File exceeds the 10MB maximum size limit / حجم الملف يتجاوز الحد المسموح به (10 ميجابايت)`
    );
  }

  // 2. Extension validation
  const lowerName = file.name.toLowerCase();
  const isXlsx = lowerName.endsWith('.xlsx');
  if (!isXlsx) {
    throw new Error(
      'Only .xlsx Excel files are supported for secure processing / يرجى رفع ملف بصيغة .xlsx فقط'
    );
  }

  // 3. ArrayBuffer reading
  const arrayBuffer = await file.arrayBuffer();
  const workbook = new ExcelJS.Workbook();

  try {
    await workbook.xlsx.load(arrayBuffer);
  } catch (err: any) {
    throw new Error(
      'Invalid or corrupted Excel spreadsheet / الملف تالف أو غير صالح كملف إكسل'
    );
  }

  // 4. Worksheet existence check
  const worksheet = workbook.worksheets[0];
  if (!worksheet || worksheet.rowCount === 0) {
    throw new Error('Spreadsheet has no sheets or rows / الملف لا يحتوي على أوراق عمل أو بيانات');
  }

  const rawHeaderList: string[] = [];
  const headerColIndexMap: { colNumber: number; header: string }[] = [];

  // Extract header row (row 1)
  const headerRow = worksheet.getRow(1);
  if (!headerRow || !headerRow.values) {
    throw new Error('Could not detect column headers in row 1 / تعذر قراءة عناوين الأعمدة في الصف الأول');
  }

  headerRow.eachCell({ includeEmpty: false }, (cell, colNumber) => {
    const rawVal = extractScalarCellValue(cell.value);
    const sanitizedHeader = sanitizeInput(rawVal).trim();
    if (sanitizedHeader.length > 0 && sanitizedHeader !== '__proto__' && sanitizedHeader !== 'constructor') {
      rawHeaderList.push(sanitizedHeader);
      headerColIndexMap.push({ colNumber, header: sanitizedHeader });
    }
  });

  if (rawHeaderList.length === 0) {
    throw new Error('No valid column headers found in row 1 / لم يتم العثور على عناوين أعمدة صالحة في الصف الأول');
  }

  // Extract data rows with limit protection
  const rows: Record<string, any>[] = [];
  const totalRowCount = worksheet.rowCount;

  if (totalRowCount > MAX_IMPORT_ROW_LIMIT + 1) {
    throw new Error(
      `File exceeds maximum limit of ${MAX_IMPORT_ROW_LIMIT} rows / يتجاوز الملف الحد الأقصى المسموح به (${MAX_IMPORT_ROW_LIMIT} صف)`
    );
  }

  worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    if (rowNumber === 1) return; // Skip header row

    const rowObj: Record<string, any> = {};
    let hasAnyData = false;

    headerColIndexMap.forEach(({ colNumber, header }) => {
      const cell = row.getCell(colNumber);
      const rawText = extractScalarCellValue(cell.value);
      if (rawText.length > 0) {
        hasAnyData = true;
      }
      safeAssignProp(rowObj, header, rawText);
    });

    if (hasAnyData) {
      rows.push(rowObj);
    }
  });

  if (rows.length === 0) {
    throw new Error('File contains headers but has no data rows / الملف يحتوي على العناوين فقط ولا توجد صفوف بيانات');
  }

  return { headers: rawHeaderList, rows };
}

/**
 * Validates rows against mapping and existing database records to catch duplicates and invalid fields
 */
export function validateAndProcessRows(
  rows: Record<string, any>[],
  mapping: ColumnMapping,
  existingCustomers: { id: string; email?: string; phone?: string; name?: string }[] = []
): ImportValidationResult {
  const existingEmails = new Set(
    existingCustomers.map((c) => (c.email || '').trim().toLowerCase()).filter(Boolean)
  );
  const existingPhones = new Set(
    existingCustomers
      .map((c) => normalizePhoneNumberForWhatsApp(c.phone))
      .filter(Boolean) as string[]
  );

  const seenInBatchEmails = new Set<string>();
  const seenInBatchPhones = new Set<string>();

  const validRows: ParsedRowData[] = [];
  const duplicateRows: ParsedRowData[] = [];
  const invalidRows: ParsedRowData[] = [];

  rows.forEach((row, index) => {
    const rawName = String(row[mapping.name] || '').trim();
    const rawEmail = String(row[mapping.email] || '').trim().toLowerCase();
    const rawPhone = String(row[mapping.phone] || '').trim();
    const rawCompany = String(row[mapping.company] || '').trim();
    const rawServices = String(row[mapping.services] || '').trim();
    const rawStatus = String(row[mapping.status] || '').trim().toLowerCase();
    const rawNotes = String(row[mapping.notes] || '').trim();
    const rawBudget = String(row[mapping.budget] || '').trim();

    const errors: string[] = [];

    // Basic validity checks
    if (!rawName) {
      errors.push('Name is required / الاسم مطلوب');
    }
    if (!rawEmail && !rawPhone) {
      errors.push('At least an email or phone number is required / يجب إدخال بريد أو هاتف');
    }
    if (rawEmail && !isValidEmail(rawEmail)) {
      errors.push('Invalid email format / صيغة البريد غير صحيحة');
    }

    const normalizedPhone = rawPhone ? normalizePhoneNumberForWhatsApp(rawPhone) : null;
    if (rawPhone && !normalizedPhone) {
      errors.push('Invalid phone format / رقم الهاتف غير صالح');
    }

    // Duplicate detection
    let isDuplicate = false;
    let matchedId: string | undefined;

    if (rawEmail && (existingEmails.has(rawEmail) || seenInBatchEmails.has(rawEmail))) {
      isDuplicate = true;
      const matched = existingCustomers.find((c) => (c.email || '').toLowerCase() === rawEmail);
      if (matched) matchedId = matched.id;
    }
    if (normalizedPhone && (existingPhones.has(normalizedPhone) || seenInBatchPhones.has(normalizedPhone))) {
      isDuplicate = true;
      const matched = existingCustomers.find((c) => normalizePhoneNumberForWhatsApp(c.phone) === normalizedPhone);
      if (matched) matchedId = matched.id;
    }

    if (rawEmail) seenInBatchEmails.add(rawEmail);
    if (normalizedPhone) seenInBatchPhones.add(normalizedPhone);

    const parsed: ParsedRowData = {
      id: `client-imp-${Date.now()}-${index}`,
      name: sanitizeInput(rawName),
      email: rawEmail,
      phone: rawPhone,
      company: sanitizeInput(rawCompany),
      services: rawServices ? rawServices.split(/[,;|]/).map((s) => s.trim()).filter(Boolean) : ['Graphic Design'],
      status: ['active', 'lead_converted', 'in_progress', 'completed'].includes(rawStatus) ? rawStatus : 'active',
      notes: sanitizeInput(rawNotes),
      budget: sanitizeInput(rawBudget),
      isValid: errors.length === 0,
      isDuplicate,
      errors,
      matchedExistingId: matchedId,
      raw: row,
    };

    if (errors.length > 0) {
      invalidRows.push(parsed);
    } else if (isDuplicate) {
      duplicateRows.push(parsed);
    } else {
      validRows.push(parsed);
    }
  });

  return {
    total: rows.length,
    validRows,
    duplicateRows,
    invalidRows,
    unmappedColumns: [],
  };
}

/**
 * Export datasets to a formatted Excel (.xlsx) file with full UTF-8 Arabic text support,
 * custom styling, and protection against spreadsheet formula injection (CWE-1236).
 */
export async function exportDatasetToExcel<T extends Record<string, any>>({
  filename,
  sheetName = 'Sheet1',
  data,
  columns,
}: {
  filename: string;
  sheetName?: string;
  data: T[];
  columns: { key: keyof T | string; header: string; format?: (val: any, row: T) => any }[];
}): Promise<void> {
  if (!data || data.length === 0) {
    throw new Error('No data available to export / لا توجد بيانات للتصدير');
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'LAUNCH Agency Platform';
  workbook.lastModifiedBy = 'LAUNCH Agency Admin';
  workbook.created = new Date();
  workbook.modified = new Date();

  const safeSheetName = sheetName.substring(0, 31).replace(/[*?:/\\\[\]]/g, '');
  const worksheet = workbook.addWorksheet(safeSheetName || 'Sheet1', {
    properties: { defaultRowHeight: 22 },
  });

  // Calculate dynamic column widths based on headers and Arabic/English text length
  const colConfigs = columns.map((col) => {
    const headerLen = String(col.header).length * 1.5;
    let maxContentLen = 10;
    data.forEach((item) => {
      const rawVal = typeof col.key === 'string' && col.key.includes('.')
        ? col.key.split('.').reduce((acc, part) => acc?.[part], item)
        : (item as any)[col.key];
      const valStr = col.format ? String(col.format(rawVal, item) || '') : String(rawVal || '');
      if (valStr.length > maxContentLen) {
        maxContentLen = valStr.length;
      }
    });

    const safeWidth = Math.min(Math.max(headerLen, maxContentLen + 3), 50);
    return {
      header: col.header,
      key: col.header,
      width: safeWidth,
    };
  });

  worksheet.columns = colConfigs;

  // Style Header Row
  const headerRow = worksheet.getRow(1);
  headerRow.height = 28;
  headerRow.eachCell((cell) => {
    cell.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1C1917' }, // Dark neutral header fill matching LAUNCH brand
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  // Add sanitized data rows with Formula Injection prevention
  data.forEach((item) => {
    const rowValues: Record<string, any> = {};
    columns.forEach((col) => {
      const rawVal = typeof col.key === 'string' && col.key.includes('.')
        ? col.key.split('.').reduce((acc, part) => acc?.[part], item)
        : (item as any)[col.key];

      const formattedVal = col.format ? col.format(rawVal, item) : (rawVal !== undefined && rawVal !== null ? rawVal : '');
      // Sanitize against Formula Injection
      rowValues[col.header] = sanitizeFormulaInjection(formattedVal);
    });

    const row = worksheet.addRow(rowValues);
    row.alignment = { vertical: 'middle' };
  });

  // Generate binary XLSX buffer
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  // Trigger browser download safely
  const fullFilename = filename.toLowerCase().endsWith('.xlsx') ? filename : `${filename}.xlsx`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fullFilename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
