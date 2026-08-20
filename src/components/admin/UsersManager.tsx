import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Users,
  Search,
  Filter,
  UserPlus,
  Shield,
  Phone,
  Mail,
  Calendar,
  Trash2,
  Edit2,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  AlertCircle,
  Save,
  X,
  FileSpreadsheet,
  Download,
} from 'lucide-react';
import { UserProfile } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { isValidPhoneNumber } from '../../lib/userProfile';
import { exportDatasetToExcel } from '../../lib/excelUtils';
import { WhatsAppButton } from '../WhatsAppButton';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

interface UsersManagerProps {
  users: UserProfile[];
  onSaveUser: (user: UserProfile) => Promise<void>;
  onDeleteUser: (uid: string) => Promise<void>;
  currentAdminEmail: string;
  onAuditLog?: (module: 'user' | 'client' | 'lead' | 'team' | 'settings', action: string, details: string) => Promise<void>;
}

export const UsersManager: React.FC<UsersManagerProps> = ({
  users,
  onSaveUser,
  onDeleteUser,
  currentAdminEmail,
  onAuditLog,
}) => {
  const { lang } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'editor' | 'leads_manager' | 'user'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [phoneVerifiedFilter, setPhoneVerifiedFilter] = useState<'all' | 'verified' | 'unverified'>('all');

  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Delete modal state
  const [userToDelete, setUserToDelete] = useState<{ uid: string; email: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form State
  const [formData, setFormData] = useState<Partial<UserProfile>>({
    name: '',
    email: '',
    phone: '',
    phoneVerified: false,
    role: 'user',
    status: 'active',
    provider: 'password',
  });

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.phone || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
    const matchesPhoneVerified =
      phoneVerifiedFilter === 'all' ||
      (phoneVerifiedFilter === 'verified' && Boolean(u.phoneVerified)) ||
      (phoneVerifiedFilter === 'unverified' && !u.phoneVerified);

    return matchesSearch && matchesRole && matchesStatus && matchesPhoneVerified;
  });

  const handleOpenEdit = (user: UserProfile) => {
    setEditingUser(user);
    setFormData({
      uid: user.uid,
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      phoneVerified: Boolean(user.phoneVerified),
      role: user.role || 'user',
      status: user.status || 'active',
      provider: user.provider || 'password',
    });
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleOpenCreate = () => {
    setIsCreatingUser(true);
    setEditingUser(null);
    setFormData({
      uid: `usr_${Date.now()}`,
      name: '',
      email: '',
      phone: '',
      phoneVerified: false,
      role: 'user',
      status: 'active',
      provider: 'password',
    });
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleCloseModal = () => {
    setEditingUser(null);
    setIsCreatingUser(false);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!formData.name?.trim()) {
      setErrorMsg(lang === 'ar' ? 'الاسم مطلوب' : 'Full name is required');
      return;
    }
    if (!formData.email?.trim()) {
      setErrorMsg(lang === 'ar' ? 'البريد الإلكتروني مطلوب' : 'Email address is required');
      return;
    }
    if (!formData.phone?.trim()) {
      setErrorMsg(lang === 'ar' ? 'رقم الهاتف مطلوب' : 'Phone number is required');
      return;
    }
    if (!isValidPhoneNumber(formData.phone)) {
      setErrorMsg(
        lang === 'ar'
          ? 'يرجى إدخال رقم هاتف صحيح (مثال: 01012345678 أو +201012345678)'
          : 'Please enter a valid phone number (e.g., 01012345678 or +201012345678)'
      );
      return;
    }

    setIsSaving(true);
    try {
      const userPayload: UserProfile = {
        uid: formData.uid || `usr_${Date.now()}`,
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        phoneVerified: Boolean(formData.phoneVerified),
        role: formData.role || 'user',
        status: formData.status || 'active',
        provider: formData.provider || (editingUser?.provider || 'password'),
        createdAt: editingUser?.createdAt || new Date(),
        updatedAt: new Date(),
        lastLoginAt: editingUser?.lastLoginAt || new Date(),
      };

      await onSaveUser(userPayload);
      setSuccessMsg(lang === 'ar' ? 'تم حفظ بيانات المستخدم بنجاح' : 'User profile saved successfully');
      setTimeout(() => {
        handleCloseModal();
      }, 700);
    } catch (err: any) {
      console.error('Error saving user profile:', err);
      setErrorMsg(lang === 'ar' ? 'فشل حفظ بيانات المستخدم' : 'Failed to save user profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteClick = (uid: string, email: string) => {
    if (email.toLowerCase() === 'pixelblaze77@gmail.com') {
      setErrorMsg(lang === 'ar' ? 'لا يمكن حذف الحساب الإداري الأساسي (Primary Administrator) للنظام.' : 'Primary Administrator account cannot be deleted.');
      return;
    }
    setUserToDelete({ uid, email });
  };

  const handleExportUsers = async (mode: 'all' | 'filtered') => {
    const listToExport = mode === 'all' ? users : filteredUsers;
    if (listToExport.length === 0) {
      setErrorMsg(lang === 'ar' ? 'لا توجد بيانات لتصديرها.' : 'No users to export.');
      return;
    }

    setIsExporting(true);
    setErrorMsg('');
    try {
      const now = new Date().toISOString().split('T')[0];
      const filename = `LAUNCH_Users_${mode === 'all' ? 'All' : 'Filtered'}_${now}.xlsx`;

      exportDatasetToExcel({
        filename,
        sheetName: 'Users',
        data: listToExport,
        columns: [
          { key: 'name', header: lang === 'ar' ? 'الاسم' : 'Name' },
          { key: 'email', header: lang === 'ar' ? 'البريد الإلكتروني' : 'Email' },
          { key: 'phone', header: lang === 'ar' ? 'رقم الهاتف' : 'Phone' },
          {
            key: 'phoneVerified',
            header: lang === 'ar' ? 'حالة توثيق الهاتف' : 'Phone Verified',
          },
          { key: 'role', header: lang === 'ar' ? 'الصلاحية' : 'Role' },
          { key: 'status', header: lang === 'ar' ? 'الحالة' : 'Status' },
          { key: 'provider', header: lang === 'ar' ? 'طريقة التسجيل' : 'Provider' },
          { key: 'uid', header: 'UID' },
        ],
      });

      if (onAuditLog) {
        await onAuditLog(
          'user',
          'excel_export',
          `Exported ${listToExport.length} users (${mode}) to Excel`
        );
      }

      setSuccessMsg(
        lang === 'ar'
          ? `تم تصدير ${listToExport.length} مستخدم بنجاح بصيغة Excel.`
          : `Successfully exported ${listToExport.length} users to Excel.`
      );
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      console.error('Export error:', err);
      setErrorMsg(err.message || (lang === 'ar' ? 'فشل تصدير الملف.' : 'Export failed.'));
    } finally {
      setIsExporting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);
    try {
      await onDeleteUser(userToDelete.uid);
      setUserToDelete(null);
    } catch (err) {
      console.error('Error deleting user:', err);
      setErrorMsg(lang === 'ar' ? 'حدث خطأ أثناء الحذف' : 'Failed to delete user');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Success Notification */}
      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-bold">{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg('')} className="text-emerald-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header & Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-neutral-900/60 p-5 rounded-2xl border border-neutral-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <Users className="w-5 h-5 text-red-500" />
            <span>{lang === 'ar' ? 'إدارة المستخدمين والحسابات المسجلة' : 'User Accounts & Profile Management'}</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            {lang === 'ar'
              ? `إجمالي المستخدمين المسجلين في Firestore: ${users.length} مستخدم مع أرقام الهواتف والصلاحيات`
              : `Total registered users in Firestore: ${users.length} users with validated phones and roles`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Export Excel Button with Modes */}
          <div className="flex items-center rounded-xl bg-neutral-900 border border-neutral-800 overflow-hidden">
            <button
              onClick={() => handleExportUsers('filtered')}
              disabled={isExporting || filteredUsers.length === 0}
              className="px-3 py-2 text-xs font-bold text-emerald-400 hover:bg-emerald-950/60 hover:text-emerald-300 flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              title={lang === 'ar' ? 'تصدير نتائج البحث الحالية' : 'Export Current Filtered View'}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'تصدير المعروض' : 'Export View'}</span>
            </button>
            <span className="w-[1px] h-4 bg-neutral-800" />
            <button
              onClick={() => handleExportUsers('all')}
              disabled={isExporting || users.length === 0}
              className="px-3 py-2 text-xs font-bold text-neutral-300 hover:bg-neutral-800 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              title={lang === 'ar' ? 'تصدير كافة المستخدمين المسجلين' : 'Export All Users'}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              <span>{lang === 'ar' ? 'تصدير الكل' : 'Export All'}</span>
            </button>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-red-600/20 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{lang === 'ar' ? 'إضافة مستخدم جديد' : 'Add New User'}</span>
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-500 absolute top-1/2 -translate-y-1/2 left-3 rtl:left-auto rtl:right-3" />
          <input
            type="text"
            placeholder={lang === 'ar' ? 'بحث بالاسم، البريد، أو الهاتف...' : 'Search by name, email, or phone...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 rtl:pl-3 rtl:pr-9 pr-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-white text-xs placeholder:text-neutral-500 focus:outline-none focus:border-red-500"
          />
        </div>

        {/* Role Filter */}
        <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-xl">
          <Filter className="w-4 h-4 text-neutral-500 shrink-0" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as any)}
            className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer"
          >
            <option value="all" className="bg-neutral-900">{lang === 'ar' ? 'جميع الصلاحيات (All Roles)' : 'All Roles'}</option>
            <option value="admin" className="bg-neutral-900">{lang === 'ar' ? 'مدير نظام (Admin)' : 'Admin'}</option>
            <option value="editor" className="bg-neutral-900">{lang === 'ar' ? 'محرر (Editor)' : 'Editor'}</option>
            <option value="leads_manager" className="bg-neutral-900">{lang === 'ar' ? 'مدير استفسارات (Leads Manager)' : 'Leads Manager'}</option>
            <option value="user" className="bg-neutral-900">{lang === 'ar' ? 'مستخدم عادي (User)' : 'User'}</option>
          </select>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-xl">
          <Shield className="w-4 h-4 text-neutral-500 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer"
          >
            <option value="all" className="bg-neutral-900">{lang === 'ar' ? 'جميع الحالات (All Status)' : 'All Status'}</option>
            <option value="active" className="bg-neutral-900">{lang === 'ar' ? 'نشط (Active)' : 'Active'}</option>
            <option value="suspended" className="bg-neutral-900">{lang === 'ar' ? 'موقوف (Suspended)' : 'Suspended'}</option>
          </select>
        </div>

        {/* Phone Verification Filter */}
        <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-xl">
          <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
          <select
            value={phoneVerifiedFilter}
            onChange={(e) => setPhoneVerifiedFilter(e.target.value as any)}
            className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer"
          >
            <option value="all" className="bg-neutral-900">{lang === 'ar' ? 'توثيق الهاتف: الكل' : 'Phone: All'}</option>
            <option value="verified" className="bg-neutral-900">{lang === 'ar' ? '✓ موثق بـ SMS (Verified)' : '✓ Verified SMS'}</option>
            <option value="unverified" className="bg-neutral-900">{lang === 'ar' ? '⚠ غير موثق (Unverified)' : '⚠ Unverified'}</option>
          </select>
        </div>
      </div>

      {/* Users Table / Grid */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs text-neutral-300">
            <thead className="bg-neutral-950/80 border-b border-neutral-800 text-neutral-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-4 text-start">{lang === 'ar' ? 'المستخدم' : 'User'}</th>
                <th className="p-4 text-start">{lang === 'ar' ? 'بيانات الاتصال والواتساب' : 'Contact Details & WhatsApp'}</th>
                <th className="p-4 text-start">{lang === 'ar' ? 'الصلاحية (Role)' : 'Role'}</th>
                <th className="p-4 text-start">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                <th className="p-4 text-start">{lang === 'ar' ? 'طريقة التسجيل' : 'Provider'}</th>
                <th className="p-4 text-end">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-neutral-500">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-40 text-red-400" />
                    <span>{lang === 'ar' ? 'لا يوجد مستخدمين يطابقون خيارات البحث.' : 'No users found matching current filters.'}</span>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isPrimary = user.email.toLowerCase() === 'pixelblaze77@gmail.com';
                  return (
                    <tr key={user.uid} className="hover:bg-neutral-800/40 transition-colors">
                      {/* Name & UID */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                            isPrimary
                              ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                              : 'bg-neutral-800 text-neutral-200 border border-neutral-700'
                          }`}>
                            {(user.name || user.email || 'U')[0].toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-white flex items-center gap-2 truncate">
                              <span>{user.name || (lang === 'ar' ? 'مستخدم بدون اسم' : 'Unnamed User')}</span>
                              {isPrimary && (
                                <span className="text-[10px] px-2 py-0.5 rounded bg-red-600/20 text-red-400 font-bold border border-red-500/30">
                                  {lang === 'ar' ? 'المسؤول الرئيسي' : 'Primary Admin'}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-neutral-500 font-mono truncate">
                              UID: {user.uid}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Contact & WhatsApp */}
                      <td className="p-4 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-neutral-300">
                          <Mail className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                          <span className="font-mono">{user.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-neutral-400 flex-wrap">
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            <span className="font-mono text-emerald-400 font-semibold">{user.phone || (lang === 'ar' ? 'غير مسجل' : 'Not set')}</span>
                          </div>
                          {user.phone && (
                            <WhatsAppButton
                              phone={user.phone}
                              customerName={user.name}
                              size="xs"
                              showLabel={true}
                            />
                          )}
                        </div>
                        <div className="pt-0.5">
                          {user.phoneVerified ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-950/80 text-emerald-400 border border-emerald-800/80 text-[10px] font-bold">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                              <span>{lang === 'ar' ? 'موثق برمز SMS' : 'SMS Verified'}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-950/50 text-amber-400 border border-amber-800/60 text-[10px] font-medium">
                              <Clock className="w-3 h-3 text-amber-400 shrink-0" />
                              <span>{lang === 'ar' ? 'غير موثق' : 'Unverified'}</span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Role */}
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                          user.role === 'admin'
                            ? 'bg-red-600/20 text-red-400 border border-red-500/30'
                            : user.role === 'editor'
                            ? 'bg-amber-600/20 text-amber-400 border border-amber-500/30'
                            : user.role === 'leads_manager'
                            ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                            : 'bg-neutral-800 text-neutral-300 border border-neutral-700'
                        }`}>
                          <Shield className="w-3 h-3" />
                          <span className="capitalize">{user.role}</span>
                        </span>
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          user.status === 'active'
                            ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800'
                            : 'bg-red-950/60 text-red-400 border border-red-800'
                        }`}>
                          {user.status === 'active' ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <XCircle className="w-3 h-3 text-red-400" />
                          )}
                          <span className="capitalize">{user.status}</span>
                        </span>
                      </td>

                      {/* Provider */}
                      <td className="p-4">
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-neutral-950 border border-neutral-800 text-neutral-400 uppercase">
                          {user.provider || 'password'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-end">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenEdit(user)}
                            className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                            title={lang === 'ar' ? 'تعديل البيانات' : 'Edit user'}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {!isPrimary && (
                            <button
                              onClick={() => handleDeleteClick(user.uid, user.email)}
                              className="p-2 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 hover:text-red-300 transition-colors border border-red-900/40 cursor-pointer"
                              title={lang === 'ar' ? 'حذف الحساب' : 'Delete user'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CONFIRM DELETE MODAL */}
      <ConfirmDeleteModal
        isOpen={!!userToDelete}
        title={lang === 'ar' ? 'تأكيد حذف حساب المستخدم' : 'Confirm User Profile Deletion'}
        message={
          lang === 'ar'
            ? `هل أنت متأكد من رغبتك في حذف حساب المستخدم نهائياً؟ لن يتمكن هذا المستخدم من الدخول للنظام.`
            : `Are you sure you want to permanently delete this user account? They will lose access immediately.`
        }
        itemLabel={userToDelete?.email}
        confirmText={lang === 'ar' ? 'حذف الحساب' : 'Delete User'}
        cancelText={lang === 'ar' ? 'إلغاء' : 'Cancel'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setUserToDelete(null)}
        isDeleting={isDeleting}
      />

      {/* EDIT / CREATE USER MODAL */}
      {(editingUser || isCreatingUser) && (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-2xl text-white relative"
          >
            <button
              onClick={handleCloseModal}
              className="absolute top-4 left-4 rtl:left-auto rtl:right-4 p-2 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-red-500" />
              <span>
                {isCreatingUser
                  ? (lang === 'ar' ? 'إضافة مستخدم جديد إلى المنظومة' : 'Add New User Profile')
                  : (lang === 'ar' ? 'تعديل بيانات المستخدم والصلاحيات' : 'Edit User Profile & Permissions')}
              </span>
            </h3>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    {lang === 'ar' ? 'الاسم بالكامل (إلزامي)' : 'Full Name (Required)'}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs focus:border-red-500 focus:outline-none"
                    placeholder="John Doe"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    {lang === 'ar' ? 'البريد الإلكتروني (إلزامي)' : 'Email (Required)'}
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs font-mono focus:border-red-500 focus:outline-none"
                    placeholder="user@example.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Phone */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    {lang === 'ar' ? 'رقم الهاتف (إلزامي)' : 'Phone Number (Required)'}
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs font-mono focus:border-red-500 focus:outline-none"
                    placeholder="01012345678 / +20..."
                  />
                </div>

                {/* Provider */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    {lang === 'ar' ? 'طريقة التسجيل' : 'Auth Provider'}
                  </label>
                  <select
                    value={formData.provider || 'password'}
                    onChange={(e) => setFormData({ ...formData, provider: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs focus:border-red-500 focus:outline-none"
                  >
                    <option value="password">{lang === 'ar' ? 'كلمة مرور (Email/Password)' : 'Email / Password'}</option>
                    <option value="google">{lang === 'ar' ? 'جوجل (Google Sign-In)' : 'Google Sign-In'}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Role */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    {lang === 'ar' ? 'الدور والصلاحية (Role)' : 'Role / Authorization'}
                  </label>
                  <select
                    value={formData.role || 'user'}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs focus:border-red-500 focus:outline-none"
                  >
                    <option value="user">{lang === 'ar' ? 'مستخدم عادي (User)' : 'User'}</option>
                    <option value="admin">{lang === 'ar' ? 'مدير نظام (Admin)' : 'Admin'}</option>
                    <option value="editor">{lang === 'ar' ? 'محرر (Editor)' : 'Editor'}</option>
                    <option value="leads_manager">{lang === 'ar' ? 'مدير استفسارات (Leads Manager)' : 'Leads Manager'}</option>
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    {lang === 'ar' ? 'حالة الحساب' : 'Account Status'}
                  </label>
                  <select
                    value={formData.status || 'active'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs focus:border-red-500 focus:outline-none"
                  >
                    <option value="active">{lang === 'ar' ? 'نشط (Active)' : 'Active'}</option>
                    <option value="suspended">{lang === 'ar' ? 'موقوف (Suspended)' : 'Suspended'}</option>
                  </select>
                </div>
              </div>

              {/* Phone Verification Toggle */}
              <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-500" />
                  <div>
                    <div className="text-xs font-bold text-white">
                      {lang === 'ar' ? 'توثيق رقم الهاتف (SMS OTP)' : 'Phone OTP Verification'}
                    </div>
                    <div className="text-[11px] text-neutral-400">
                      {lang === 'ar' ? 'تأكيد صحة الهاتف برمز SMS حقيقي' : 'Verified via SMS OTP'}
                    </div>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(formData.phoneVerified)}
                    onChange={(e) => setFormData({ ...formData, phoneVerified: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-neutral-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-3 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-bold transition-colors cursor-pointer"
                >
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-red-600/30 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'حفظ البيانات' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
