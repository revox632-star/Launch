import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, X, Link, Check, RefreshCw, Loader2, Sparkles } from 'lucide-react';
import { compressImage } from '../../lib/imageUtils';
import { storage, storageRef, uploadBytesResumable, getDownloadURL } from '../../lib/firebase';

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  placeholder?: string;
  helpText?: string;
  maxDimension?: number;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  value,
  onChange,
  label = 'Image Asset',
  placeholder = 'https://images.unsplash.com/... or upload from device',
  helpText = 'Upload an image directly from your computer/device or paste a URL',
  maxDimension = 1400,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [urlInput, setUrlInput] = useState(value);
  const [fileSizeInfo, setFileSizeInfo] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('الرجاء اختيار ملف صورة صالح (PNG, JPG, WEBP, SVG, GIF)');
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      alert('حجم الصورة كبير جداً (أكثر من 25 ميجابايت). الرجاء اختيار صورة أصغر.');
      return;
    }

    setIsProcessing(true);
    setUploadProgress(10);

    try {
      // 1. Try uploading directly to Firebase Storage with progress tracking
      const cleanFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const filePath = `uploads/${Date.now()}_${cleanFileName}`;
      const imageStorageRef = storageRef(storage, filePath);

      // Attempt resumable upload
      const uploadTask = uploadBytesResumable(imageStorageRef, file, {
        contentType: file.type,
      });
      const uploadTimeout = window.setTimeout(() => {
        uploadTask.cancel();
      }, 15000);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          setUploadProgress(progress);
        },
        async (error) => {
          window.clearTimeout(uploadTimeout);
          console.warn('Firebase Storage direct upload note (falling back to optimized payload):', error);
          // Graceful fallback to client-side compressed data URL
          try {
            const optimizedDataUrl = await compressImage(file, {
              maxDimension,
              quality: 0.84,
              maxSizeBytes: 450 * 1024,
            });
            const approxKb = Math.round((optimizedDataUrl.length * 3) / 4 / 1024);
            setFileSizeInfo(`✓ محسنة ومضغوطة تلقائياً (${approxKb} KB)`);
            onChange(optimizedDataUrl);
            setUrlInput(optimizedDataUrl);
          } catch (compressErr) {
            console.error('Compression fallback error:', compressErr);
            alert('حدث خطأ أثناء معالجة الصورة. يرجى تجربة صورة أخرى أو استخدام رابط مباشر.');
          } finally {
            setIsProcessing(false);
            setUploadProgress(null);
          }
        },
        async () => {
          window.clearTimeout(uploadTimeout);
          // Success
          try {
            const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
            const sizeKb = Math.round(file.size / 1024);
            setFileSizeInfo(`✓ تم الرفع إلى Firebase Storage (${sizeKb} KB)`);
            onChange(downloadUrl);
            setUrlInput(downloadUrl);
          } catch (urlErr) {
            console.warn('Get download url note:', urlErr);
          } finally {
            setIsProcessing(false);
            setUploadProgress(null);
          }
        }
      );
    } catch (err: any) {
      console.warn('Process file error, using optimization:', err);
      try {
        const optimizedDataUrl = await compressImage(file, {
          maxDimension,
          quality: 0.84,
          maxSizeBytes: 450 * 1024,
        });
        const approxKb = Math.round((optimizedDataUrl.length * 3) / 4 / 1024);
        setFileSizeInfo(`✓ محسنة ومضغوطة (${approxKb} KB)`);
        onChange(optimizedDataUrl);
        setUrlInput(optimizedDataUrl);
      } catch (fallbackErr) {
        alert('تعذر معالجة الصورة. يرجى استخدام رابط مباشر.');
      } finally {
        setIsProcessing(false);
        setUploadProgress(null);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleUrlApply = () => {
    if (urlInput.trim()) {
      onChange(urlInput.trim());
      setFileSizeInfo(null);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-neutral-300">{label}</label>
        <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-lg border border-neutral-800 text-[10px]">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-2 py-0.5 rounded font-bold transition-colors cursor-pointer ${
              mode === 'upload' ? 'bg-red-600 text-white' : 'text-neutral-400 hover:text-white'
            }`}
          >
            📁 Device File / رفع من الجهاز
          </button>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`px-2 py-0.5 rounded font-bold transition-colors cursor-pointer ${
              mode === 'url' ? 'bg-red-600 text-white' : 'text-neutral-400 hover:text-white'
            }`}
          >
            🔗 Image URL
          </button>
        </div>
      </div>

      {isProcessing ? (
        <div className="rounded-2xl bg-neutral-950 border border-neutral-800 p-6 flex flex-col items-center justify-center text-center space-y-3">
          <Loader2 className="w-8 h-8 text-red-500 animate-spin" />
          <p className="text-xs font-bold text-white">
            {uploadProgress !== null ? `جاري الرفع إلى Firebase (${uploadProgress}%)...` : 'جاري معالجة وتحسين جودة الصورة...'}
          </p>
          {uploadProgress !== null && (
            <div className="w-48 bg-neutral-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-red-600 to-red-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}
          <p className="text-[11px] text-neutral-400">جاري رفع وتحسين الصورة لسرعة تحميلها</p>
        </div>
      ) : value ? (
        <div className="relative group rounded-2xl bg-neutral-950 border border-neutral-800 p-3 flex items-center gap-4 overflow-hidden">
          <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-neutral-800 bg-neutral-900 shrink-0 flex items-center justify-center">
            <img src={value} alt="Preview" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0 text-xs">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <p className="font-bold text-white flex items-center gap-1 text-emerald-400">
                <Check className="w-3.5 h-3.5" /> تم حفظ رابط الصورة
              </p>
              {fileSizeInfo && (
                <span className="px-2 py-0.5 rounded-md bg-emerald-950/80 border border-emerald-800 text-[10px] font-mono text-emerald-300">
                  {fileSizeInfo}
                </span>
              )}
            </div>
            <p className="text-[11px] text-neutral-400 font-mono truncate">{value.substring(0, 80)}...</p>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold text-[11px] border border-neutral-800 flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3 text-red-400" /> تغيير الصورة
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setUrlInput('');
                  setFileSizeInfo(null);
                }}
                className="px-2.5 py-1 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-400 font-bold text-[11px] border border-red-800/60 flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3 h-3" /> حذف
              </button>
            </div>
          </div>
        </div>
      ) : mode === 'upload' ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-red-500 bg-red-950/20'
              : 'border-neutral-800 bg-neutral-950 hover:border-red-600/60 hover:bg-neutral-900/50'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="w-12 h-12 mx-auto rounded-full bg-neutral-900 border border-neutral-800 text-red-500 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Upload className="w-6 h-6" />
          </div>
          <p className="text-xs font-extrabold text-white">
            انقر لاختيار صورة من جهازك <span className="text-red-400">(Upload from Device)</span>
          </p>
          <p className="text-[11px] text-neutral-400 mt-1">
            أو اسحب واسقط الملف هنا • يدعم التخزين المباشر على Firebase Storage مع تحسين الجودة
          </p>
        </div>
      ) : (
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Link className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder={placeholder}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white outline-none focus:border-red-500 font-mono"
            />
          </div>
          <button
            type="button"
            onClick={handleUrlApply}
            className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
          >
            تطبيق
          </button>
        </div>
      )}

      {helpText && <p className="text-[10px] text-neutral-500 italic">{helpText}</p>}
    </div>
  );
};
