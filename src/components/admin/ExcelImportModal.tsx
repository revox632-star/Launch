import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ArrowRight,
  ArrowLeft,
  Settings2,
  Table as TableIcon,
  RefreshCw,
  Save,
  HelpCircle,
  FileText,
  Download,
} from 'lucide-react';
import {
  parseSpreadsheetFile,
  autoDetectColumnMapping,
  validateAndProcessRows,
  exportDatasetToExcel,
  ColumnMapping,
  ImportValidationResult,
  ParsedRowData,
} from '../../lib/excelUtils';
import { ClientItem } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface ExcelImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingClients: ClientItem[];
  onImportConfirm: (
    records: Partial<ClientItem>[],
    duplicateStrategy: 'skip' | 'update' | 'import_new',
    stats: { total: number; imported: number; skipped: number; invalid: number }
  ) => Promise<void>;
}

export const ExcelImportModal: React.FC<ExcelImportModalProps> = ({
  isOpen,
  onClose,
  existingClients,
  onImportConfirm,
}) => {
  const { lang } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Steps: 1: Upload, 2: Map Columns, 3: Validate & Preview, 4: Importing
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [rawHeaders, setRawHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, any>[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({
    name: '',
    email: '',
    phone: '',
    company: '',
    services: '',
    status: '',
    notes: '',
    budget: '',
  });

  const [validationResult, setValidationResult] = useState<ImportValidationResult | null>(null);
  const [duplicateStrategy, setDuplicateStrategy] = useState<'skip' | 'update' | 'import_new'>('skip');
  const [previewTab, setPreviewTab] = useState<'all' | 'valid' | 'duplicates' | 'invalid'>('all');

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  if (!isOpen) return null;

  const handleDownloadSampleTemplate = async () => {
    try {
      await exportDatasetToExcel({
        filename: 'LAUNCH_Clients_Template.xlsx',
        sheetName: 'Clients Template',
        data: [
          {
            name: 'محمد أحمد علي',
            email: 'mohamed@example.com',
            phone: '01012345678',
            company: 'شركة النور للدعاية',
            services: 'Motion Graphics, Brand Identity',
            notes: 'عميل مهتم بحملة إعلانية شاملة',
          },
          {
            name: 'سارة إبراهيم',
            email: 'sara.ibrahim@example.com',
            phone: '01198765432',
            company: 'متجر سارة للأزياء',
            services: 'Web Development',
            notes: 'طلب متجر إلكتروني متكامل',
          },
        ],
        columns: [
          { key: 'name', header: lang === 'ar' ? 'الاسم بالكامل' : 'Full Name' },
          { key: 'phone', header: lang === 'ar' ? 'رقم الهاتف' : 'Phone Number' },
          { key: 'email', header: lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address' },
          { key: 'company', header: lang === 'ar' ? 'اسم الشركة' : 'Company Name' },
          { key: 'services', header: lang === 'ar' ? 'الخدمات المطلوبة' : 'Services' },
          { key: 'notes', header: lang === 'ar' ? 'ملاحظات' : 'Notes' },
        ],
      });
    } catch (e: any) {
      setErrorMessage(e.message || 'Failed to download sample template');
    }
  };

  const handleFileChange = async (file: File) => {
    setErrorMessage('');
    const lowerName = file.name.toLowerCase();
    const isXlsx = lowerName.endsWith('.xlsx');

    if (!isXlsx) {
      setErrorMessage(
        lang === 'ar'
          ? 'صيغة الملف غير مدعومة. يرجى رفع ملف إكسل بصيغة .xlsx فقط لضمان الأمان والأداء.'
          : 'Unsupported file format. Please upload a secure .xlsx Excel file.'
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage(
        lang === 'ar'
          ? 'حجم الملف يتجاوز الحد المسموح به (10 ميجابايت).'
          : 'File exceeds 10MB maximum limit.'
      );
      return;
    }

    setIsProcessing(true);
    try {
      const { headers, rows } = await parseSpreadsheetFile(file);
      setSelectedFile(file);
      setRawHeaders(headers);
      setRawRows(rows);

      // Auto detect column mapping
      const detected = autoDetectColumnMapping(headers);
      setMapping(detected);

      // Perform initial validation
      const result = validateAndProcessRows(rows, detected, existingClients);
      setValidationResult(result);
      setStep(2);
    } catch (err: any) {
      console.error('Spreadsheet read error:', err);
      setErrorMessage(
        err.message ||
          (lang === 'ar' ? 'فشل قراءة الملف. تأكد من أن الملف سليم ويحتوي على بيانات.' : 'Failed to parse file. Ensure it contains valid data.')
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleApplyMapping = () => {
    if (!mapping.name) {
      setErrorMessage(lang === 'ar' ? 'يجب تحديد عمود الاسم على الأقل.' : 'Column mapping for Name is required.');
      return;
    }
    setErrorMessage('');
    const result = validateAndProcessRows(rawRows, mapping, existingClients);
    setValidationResult(result);
    setStep(3);
  };

  const handleExecuteImport = async () => {
    if (!validationResult) return;
    setIsProcessing(true);
    setErrorMessage('');

    try {
      let recordsToSave: Partial<ClientItem>[] = [];
      let skippedCount = 0;

      if (duplicateStrategy === 'skip') {
        recordsToSave = validationResult.validRows.map((r) => ({
          id: r.id || `client-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          name: r.name,
          email: r.email,
          phone: r.phone,
          company: r.company || '',
          services: r.services || ['Graphic Design'],
          status: (r.status as any) || 'active',
          notes: r.notes || '',
        }));
        skippedCount = validationResult.duplicateRows.length + validationResult.invalidRows.length;
      } else if (duplicateStrategy === 'update') {
        // Include valid rows and updated duplicate rows
        const validMapped = validationResult.validRows.map((r) => ({
          id: r.id || `client-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          name: r.name,
          email: r.email,
          phone: r.phone,
          company: r.company || '',
          services: r.services || ['Graphic Design'],
          status: (r.status as any) || 'active',
          notes: r.notes || '',
        }));

        const dupMapped = validationResult.duplicateRows.map((r) => ({
          id: r.matchedExistingId || r.id || `client-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          name: r.name,
          email: r.email,
          phone: r.phone,
          company: r.company || '',
          services: r.services || ['Graphic Design'],
          status: (r.status as any) || 'active',
          notes: r.notes ? `${r.notes} (Updated from Excel)` : 'Updated from Excel',
        }));

        recordsToSave = [...validMapped, ...dupMapped];
        skippedCount = validationResult.invalidRows.length;
      } else {
        // Import all valid and duplicate as new records
        recordsToSave = [...validationResult.validRows, ...validationResult.duplicateRows].map((r) => ({
          id: `client-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
          name: r.name,
          email: r.email,
          phone: r.phone,
          company: r.company || '',
          services: r.services || ['Graphic Design'],
          status: (r.status as any) || 'active',
          notes: r.notes || '',
        }));
        skippedCount = validationResult.invalidRows.length;
      }

      await onImportConfirm(recordsToSave, duplicateStrategy, {
        total: validationResult.total,
        imported: recordsToSave.length,
        skipped: skippedCount,
        invalid: validationResult.invalidRows.length,
      });

      onClose();
    } catch (err: any) {
      console.error('Import execution error:', err);
      setErrorMessage(
        err.message || (lang === 'ar' ? 'حدث خطأ أثناء حفظ البيانات في Firestore.' : 'Error writing imported data to Firestore.')
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const currentPreviewList = validationResult
    ? previewTab === 'valid'
      ? validationResult.validRows
      : previewTab === 'duplicates'
      ? validationResult.duplicateRows
      : previewTab === 'invalid'
      ? validationResult.invalidRows
      : [...validationResult.validRows, ...validationResult.duplicateRows, ...validationResult.invalidRows]
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="w-full max-w-4xl bg-neutral-950 border border-neutral-800 rounded-3xl p-5 sm:p-7 shadow-2xl text-white flex flex-col max-h-[92vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-neutral-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-950/80 border border-emerald-700/60 text-emerald-400">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
                <span>{lang === 'ar' ? 'استيراد العملاء من ملف Excel' : 'Import Customers via Excel'}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-900 text-neutral-400 font-mono border border-neutral-800">
                  .xlsx / .xls / .csv
                </span>
              </h2>
              <p className="text-xs text-neutral-400 mt-0.5">
                {lang === 'ar'
                  ? 'رفع ومعاينة ومطابقة بيانات العملاء قبل الحفظ في السجل المركزي'
                  : 'Upload, map columns, preview validation, and import to Firestore CRM'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer border border-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-3 gap-2 my-4 text-xs font-bold text-center shrink-0">
          <div
            className={`py-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 ${
              step === 1
                ? 'bg-red-950/60 border-red-600 text-white'
                : 'bg-neutral-900 border-neutral-800 text-neutral-400'
            }`}
          >
            <Upload className="w-3.5 h-3.5 shrink-0 text-red-400" />
            <span className="truncate">{lang === 'ar' ? '1. رفع الملف' : '1. Upload File'}</span>
          </div>
          <div
            className={`py-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 ${
              step === 2
                ? 'bg-red-950/60 border-red-600 text-white'
                : 'bg-neutral-900 border-neutral-800 text-neutral-400'
            }`}
          >
            <Settings2 className="w-3.5 h-3.5 shrink-0 text-amber-400" />
            <span className="truncate">{lang === 'ar' ? '2. مطابقة الأعمدة' : '2. Map Columns'}</span>
          </div>
          <div
            className={`py-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 ${
              step === 3
                ? 'bg-red-950/60 border-red-600 text-white'
                : 'bg-neutral-900 border-neutral-800 text-neutral-400'
            }`}
          >
            <TableIcon className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
            <span className="truncate">{lang === 'ar' ? '3. الفحص والتأكيد' : '3. Preview & Confirm'}</span>
          </div>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/80 border border-red-800 text-red-300 text-xs flex items-center gap-2 shrink-0">
            <XCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span className="flex-1">{errorMessage}</span>
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar space-y-4 text-xs">
          {/* STEP 1: UPLOAD */}
          {step === 1 && (
            <div className="space-y-4">
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center transition-all cursor-pointer ${
                  isDragging
                    ? 'border-red-500 bg-red-950/20'
                    : 'border-neutral-800 bg-neutral-900/60 hover:bg-neutral-900 hover:border-neutral-700'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
                  accept=".xlsx"
                  className="hidden"
                />

                <div className="w-16 h-16 rounded-3xl bg-red-950/60 border border-red-700/60 text-red-400 mx-auto flex items-center justify-center mb-4">
                  <Upload className="w-8 h-8" />
                </div>

                <h3 className="text-base font-extrabold text-white mb-1">
                  {lang === 'ar' ? 'اسحب ملف Excel (.xlsx) وأفلته هنا' : 'Drag and drop your Excel (.xlsx) file here'}
                </h3>
                <p className="text-xs text-neutral-400 max-w-md mx-auto">
                  {lang === 'ar'
                    ? 'أو اضغط لتصفح الملفات من جهازك. يدعم ملفات (.xlsx) بأعلى معايير الأمان مع الفحص التلقائي للبيانات واللغة العربية.'
                    : 'Or click to browse from device. Supports (.xlsx) with automatic validation and Arabic text support.'}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-400">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{lang === 'ar' ? 'الأعمدة: الاسم، الهاتف، البريد، الشركة، الخدمة، الملاحظات' : 'Columns: Name, Phone, Email, Company, Service, Notes'}</span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownloadSampleTemplate();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/60 text-[11px] font-bold text-emerald-300 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'تحميل نموذج جاهز (.xlsx)' : 'Download Sample (.xlsx)'}</span>
                  </button>
                </div>
              </div>

              {/* Sample Template Tip */}
              <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-start gap-3">
                <HelpCircle className="w-5 h-5 text-neutral-400 shrink-0 mt-0.5" />
                <div className="text-neutral-300">
                  <p className="font-bold text-white mb-1">
                    {lang === 'ar' ? 'إرشادات الاستيراد الناجح:' : 'Spreadsheet Formatting Guidelines:'}
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-neutral-400 leading-relaxed">
                    <li>{lang === 'ar' ? 'تأكد من أن الصف الأول يحتوي على أسماء الأعمدة (Header Row).' : 'Make sure row 1 contains descriptive column headers.'}</li>
                    <li>{lang === 'ar' ? 'أرقام الهواتف المصرية (010, 011, 012, 015) سيتم تنسيقها تلقائياً للواتساب.' : 'Egyptian phone numbers (010...) will be normalized for WhatsApp automatically.'}</li>
                    <li>{lang === 'ar' ? 'سيتم اكتشاف وتنبيهك عن أي سجلات مكررة قبل الحفظ.' : 'Duplicate emails or phones will be detected and flagged before saving.'}</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: COLUMN MAPPING */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-between">
                <div>
                  <span className="text-neutral-400">{lang === 'ar' ? 'الملف المحدد:' : 'Selected File:'} </span>
                  <strong className="text-white">{selectedFile?.name}</strong>
                  <span className="text-neutral-500 ml-2 font-mono">({rawRows.length} {lang === 'ar' ? 'صف' : 'rows'})</span>
                </div>
                <button
                  onClick={() => setStep(1)}
                  className="text-xs text-red-400 hover:text-red-300 underline font-bold cursor-pointer"
                >
                  {lang === 'ar' ? 'تغيير الملف' : 'Change file'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div className="p-3.5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-1.5">
                  <label className="block font-bold text-neutral-200">
                    {lang === 'ar' ? 'الاسم بالكامل (إلزامي)' : 'Customer Name (Required)'} *
                  </label>
                  <select
                    value={mapping.name}
                    onChange={(e) => setMapping({ ...mapping, name: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-medium outline-none focus:border-red-500"
                  >
                    <option value="">-- {lang === 'ar' ? 'اختر العمود' : 'Select Column'} --</option>
                    {rawHeaders.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Email */}
                <div className="p-3.5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-1.5">
                  <label className="block font-bold text-neutral-200">
                    {lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
                  </label>
                  <select
                    value={mapping.email}
                    onChange={(e) => setMapping({ ...mapping, email: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-medium outline-none focus:border-red-500"
                  >
                    <option value="">-- {lang === 'ar' ? 'اختر العمود' : 'Select Column'} --</option>
                    {rawHeaders.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Phone */}
                <div className="p-3.5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-1.5">
                  <label className="block font-bold text-neutral-200">
                    {lang === 'ar' ? 'رقم الهاتف / واتساب' : 'Phone / WhatsApp'}
                  </label>
                  <select
                    value={mapping.phone}
                    onChange={(e) => setMapping({ ...mapping, phone: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-medium outline-none focus:border-red-500"
                  >
                    <option value="">-- {lang === 'ar' ? 'اختر العمود' : 'Select Column'} --</option>
                    {rawHeaders.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Company */}
                <div className="p-3.5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-1.5">
                  <label className="block font-bold text-neutral-200">
                    {lang === 'ar' ? 'الشركة / النشاط' : 'Company / Brand'}
                  </label>
                  <select
                    value={mapping.company}
                    onChange={(e) => setMapping({ ...mapping, company: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-medium outline-none focus:border-red-500"
                  >
                    <option value="">-- {lang === 'ar' ? 'اختر العمود' : 'Select Column'} --</option>
                    {rawHeaders.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Services */}
                <div className="p-3.5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-1.5">
                  <label className="block font-bold text-neutral-200">
                    {lang === 'ar' ? 'الخدمة المطلوبة' : 'Requested Service'}
                  </label>
                  <select
                    value={mapping.services}
                    onChange={(e) => setMapping({ ...mapping, services: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-medium outline-none focus:border-red-500"
                  >
                    <option value="">-- {lang === 'ar' ? 'اختر العمود' : 'Select Column'} --</option>
                    {rawHeaders.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Notes */}
                <div className="p-3.5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-1.5">
                  <label className="block font-bold text-neutral-200">
                    {lang === 'ar' ? 'الملاحظات / الوصف' : 'Notes / Message'}
                  </label>
                  <select
                    value={mapping.notes}
                    onChange={(e) => setMapping({ ...mapping, notes: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-medium outline-none focus:border-red-500"
                  >
                    <option value="">-- {lang === 'ar' ? 'اختر العمود' : 'Select Column'} --</option>
                    {rawHeaders.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: VALIDATION & PREVIEW */}
          {step === 3 && validationResult && (
            <div className="space-y-4">
              {/* Metric Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-800 text-center">
                  <div className="text-[11px] text-neutral-400 font-semibold">{lang === 'ar' ? 'إجمالي الصفوف' : 'Total Rows'}</div>
                  <div className="text-xl font-extrabold text-white mt-0.5">{validationResult.total}</div>
                </div>

                <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-800/60 text-center">
                  <div className="text-[11px] text-emerald-400 font-semibold">{lang === 'ar' ? 'صالحة وجاهزة' : 'Valid Rows'}</div>
                  <div className="text-xl font-extrabold text-emerald-400 mt-0.5">{validationResult.validRows.length}</div>
                </div>

                <div className="p-3 rounded-2xl bg-amber-950/40 border border-amber-800/60 text-center">
                  <div className="text-[11px] text-amber-400 font-semibold">{lang === 'ar' ? 'سجلات مكررة' : 'Duplicates'}</div>
                  <div className="text-xl font-extrabold text-amber-400 mt-0.5">{validationResult.duplicateRows.length}</div>
                </div>

                <div className="p-3 rounded-2xl bg-red-950/40 border border-red-800/60 text-center">
                  <div className="text-[11px] text-red-400 font-semibold">{lang === 'ar' ? 'غير صالحة' : 'Invalid Rows'}</div>
                  <div className="text-xl font-extrabold text-red-400 mt-0.5">{validationResult.invalidRows.length}</div>
                </div>
              </div>

              {/* Duplicate Strategy Option */}
              {validationResult.duplicateRows.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-800/60 space-y-2">
                  <div className="flex items-center gap-2 text-amber-400 font-bold">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{lang === 'ar' ? 'تم اكتشاف سجلات مكررة (Duplicate Detection):' : 'Duplicate Records Detected:'}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs">
                    <label
                      className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-colors ${
                        duplicateStrategy === 'skip'
                          ? 'bg-amber-950/80 border-amber-500 text-white font-bold'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="dupStrategy"
                        value="skip"
                        checked={duplicateStrategy === 'skip'}
                        onChange={() => setDuplicateStrategy('skip')}
                        className="text-amber-500"
                      />
                      <span>{lang === 'ar' ? 'تخطي المكرر (موصى به)' : 'Skip Duplicates (Default)'}</span>
                    </label>

                    <label
                      className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-colors ${
                        duplicateStrategy === 'update'
                          ? 'bg-amber-950/80 border-amber-500 text-white font-bold'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="dupStrategy"
                        value="update"
                        checked={duplicateStrategy === 'update'}
                        onChange={() => setDuplicateStrategy('update')}
                        className="text-amber-500"
                      />
                      <span>{lang === 'ar' ? 'تحديث بيانات الموجود' : 'Update Existing Records'}</span>
                    </label>

                    <label
                      className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-colors ${
                        duplicateStrategy === 'import_new'
                          ? 'bg-amber-950/80 border-amber-500 text-white font-bold'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="dupStrategy"
                        value="import_new"
                        checked={duplicateStrategy === 'import_new'}
                        onChange={() => setDuplicateStrategy('import_new')}
                        className="text-amber-500"
                      />
                      <span>{lang === 'ar' ? 'استيراد كسجل جديد' : 'Import as New Records'}</span>
                    </label>
                  </div>
                </div>
              )}

              {/* Preview Table Tabs */}
              <div className="flex items-center gap-2 border-b border-neutral-800 pb-2">
                <button
                  onClick={() => setPreviewTab('all')}
                  className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer text-xs ${
                    previewTab === 'all' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {lang === 'ar' ? `الكل (${validationResult.total})` : `All (${validationResult.total})`}
                </button>
                <button
                  onClick={() => setPreviewTab('valid')}
                  className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer text-xs ${
                    previewTab === 'valid' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {lang === 'ar' ? `جاهز (${validationResult.validRows.length})` : `Valid (${validationResult.validRows.length})`}
                </button>
                <button
                  onClick={() => setPreviewTab('duplicates')}
                  className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer text-xs ${
                    previewTab === 'duplicates' ? 'bg-amber-950 text-amber-300 border border-amber-800' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {lang === 'ar' ? `مكرر (${validationResult.duplicateRows.length})` : `Duplicates (${validationResult.duplicateRows.length})`}
                </button>
                <button
                  onClick={() => setPreviewTab('invalid')}
                  className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer text-xs ${
                    previewTab === 'invalid' ? 'bg-red-950 text-red-300 border border-red-800' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {lang === 'ar' ? `غير صالح (${validationResult.invalidRows.length})` : `Invalid (${validationResult.invalidRows.length})`}
                </button>
              </div>

              {/* Preview Table List */}
              <div className="max-h-60 overflow-y-auto border border-neutral-800 rounded-2xl bg-neutral-900/60 custom-scrollbar">
                <table className="w-full text-start text-xs">
                  <thead className="bg-neutral-950 text-neutral-400 border-b border-neutral-800 sticky top-0 font-bold">
                    <tr>
                      <th className="p-3 text-start">{lang === 'ar' ? 'الاسم' : 'Name'}</th>
                      <th className="p-3 text-start">{lang === 'ar' ? 'الهاتف' : 'Phone'}</th>
                      <th className="p-3 text-start">{lang === 'ar' ? 'البريد' : 'Email'}</th>
                      <th className="p-3 text-start">{lang === 'ar' ? 'الحالة والفحص' : 'Validation Status'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/60">
                    {currentPreviewList.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-6 text-center text-neutral-500">
                          {lang === 'ar' ? 'لا توجد عناصر في هذا التبويب.' : 'No records in this tab.'}
                        </td>
                      </tr>
                    ) : (
                      currentPreviewList.slice(0, 100).map((r, i) => (
                        <tr key={i} className="hover:bg-neutral-800/40">
                          <td className="p-3 font-bold text-white">{r.name || <span className="text-red-400 italic">Missing Name</span>}</td>
                          <td className="p-3 font-mono text-neutral-300">{r.phone || '-'}</td>
                          <td className="p-3 font-mono text-neutral-400">{r.email || '-'}</td>
                          <td className="p-3">
                            {r.isValid && !r.isDuplicate ? (
                              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{lang === 'ar' ? 'صالح' : 'Ready'}</span>
                              </span>
                            ) : r.isDuplicate ? (
                              <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                <span>{lang === 'ar' ? 'مكرر' : 'Duplicate'}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-red-400 font-semibold" title={r.errors.join(', ')}>
                                <XCircle className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate max-w-xs">{r.errors.join(' • ')}</span>
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="pt-4 border-t border-neutral-800 flex items-center justify-between gap-3 shrink-0">
          <div>
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as any)}
                disabled={isProcessing}
                className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold border border-neutral-800 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                <span>{lang === 'ar' ? 'السابق' : 'Back'}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold border border-neutral-800 cursor-pointer disabled:opacity-50"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>

            {step === 2 && (
              <button
                type="button"
                onClick={handleApplyMapping}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-extrabold flex items-center gap-1.5 shadow-lg shadow-red-600/30 cursor-pointer"
              >
                <span>{lang === 'ar' ? 'متابعة للفحص' : 'Proceed to Validation'}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </button>
            )}

            {step === 3 && validationResult && (
              <button
                type="button"
                onClick={handleExecuteImport}
                disabled={isProcessing || (validationResult.validRows.length === 0 && duplicateStrategy === 'skip')}
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-extrabold flex items-center gap-2 shadow-lg shadow-emerald-600/30 cursor-pointer disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{lang === 'ar' ? 'جاري الاستيراد...' : 'Importing...'}</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>
                      {lang === 'ar'
                        ? `تأكيد الاستيراد (${
                            duplicateStrategy === 'skip'
                              ? validationResult.validRows.length
                              : duplicateStrategy === 'update'
                              ? validationResult.validRows.length + validationResult.duplicateRows.length
                              : validationResult.validRows.length + validationResult.duplicateRows.length
                          } عميل)`
                        : `Confirm Import (${
                            duplicateStrategy === 'skip'
                              ? validationResult.validRows.length
                              : duplicateStrategy === 'update'
                              ? validationResult.validRows.length + validationResult.duplicateRows.length
                              : validationResult.validRows.length + validationResult.duplicateRows.length
                          } Records)`}
                    </span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
