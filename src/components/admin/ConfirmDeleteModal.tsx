import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  title?: string;
  message?: string;
  itemLabel?: string;
  confirmText?: string;
  cancelText?: string;
  isDeleting?: boolean;
  onConfirm: () => void | Promise<void>;
  onClose?: () => void;
  onCancel?: () => void;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  isOpen,
  title,
  message,
  itemLabel,
  confirmText,
  cancelText,
  isDeleting = false,
  onConfirm,
  onClose,
  onCancel,
}) => {
  const { lang } = useLanguage();

  if (!isOpen) return null;

  const handleDismiss = () => {
    if (onClose) onClose();
    if (onCancel) onCancel();
  };

  const defaultTitle = lang === 'ar' ? 'تأكيد الحذف' : 'Confirm Deletion';
  const defaultMessage =
    lang === 'ar'
      ? 'هل أنت متأكد من رغبتك في حذف هذا العنصر بشكل نهائي؟ لا يمكن التراجع عن هذا الإجراء.'
      : 'Are you sure you want to permanently delete this item? This action cannot be undone.';
  const defaultConfirmText = lang === 'ar' ? 'نعم، احذف' : 'Yes, Delete';
  const defaultCancelText = lang === 'ar' ? 'إلغاء' : 'Cancel';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.15 }}
          className="relative w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-7 shadow-2xl text-white overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={handleDismiss}
            disabled={isDeleting}
            className="absolute top-5 right-5 rtl:right-auto rtl:left-5 p-2 rounded-full bg-neutral-950/60 text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer disabled:opacity-50"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Icon header */}
          <div className="flex items-center gap-3.5 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-red-950/80 border border-red-800/60 text-red-400 flex items-center justify-center shrink-0">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white leading-tight">
                {title || defaultTitle}
              </h3>
              <p className="text-xs text-red-400/90 font-medium flex items-center gap-1 mt-0.5">
                <AlertTriangle className="w-3.5 h-3.5 inline shrink-0" />
                {lang === 'ar' ? 'إجراء لا يمكن التراجع عنه' : 'Irreversible Action'}
              </p>
            </div>
          </div>

          {/* Item details badge if provided */}
          {itemLabel && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-xs font-mono text-neutral-300 break-all">
              <span className="text-neutral-500 mr-2 rtl:mr-0 rtl:ml-2">
                {lang === 'ar' ? 'العنصر المحدد:' : 'Target:'}
              </span>
              {itemLabel}
            </div>
          )}

          {/* Body message */}
          <p className="text-sm text-neutral-300 leading-relaxed mb-6">
            {message || defaultMessage}
          </p>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleDismiss}
              disabled={isDeleting}
              className="px-4 py-2.5 rounded-xl bg-neutral-800 text-neutral-300 hover:bg-neutral-700 hover:text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              {cancelText || defaultCancelText}
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={async () => {
                await onConfirm();
              }}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:bg-red-800 text-white text-sm font-bold shadow-lg shadow-red-900/30 flex items-center gap-2 transition-all cursor-pointer active:scale-95 disabled:opacity-60"
            >
              <Trash2 className="w-4 h-4" />
              {isDeleting
                ? lang === 'ar'
                  ? 'جاري الحذف...'
                  : 'Deleting...'
                : confirmText || defaultConfirmText}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
