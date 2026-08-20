import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Globe,
  SearchCheck,
  Save,
  CheckCircle2,
  AlertCircle,
  Share2,
  Sparkles,
  Tag,
  Link,
  Twitter,
  FileCode,
} from 'lucide-react';
import { SEOConfig } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface SeoManagerProps {
  seoConfig: SEOConfig;
  onUpdateSeo: (newSeo: SEOConfig) => Promise<void>;
}

export const SeoManager: React.FC<SeoManagerProps> = ({
  seoConfig,
  onUpdateSeo,
}) => {
  const { lang } = useLanguage();
  const [formData, setFormData] = useState<SEOConfig>(seoConfig);
  const [keywordInput, setKeywordInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Sync state if prop changes
  React.useEffect(() => {
    setFormData(seoConfig);
  }, [seoConfig]);

  const handleAddKeyword = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return;
    e.preventDefault();
    const clean = keywordInput.trim();
    if (!clean) return;
    if (!formData.keywords.includes(clean)) {
      setFormData({
        ...formData,
        keywords: [...formData.keywords, clean],
      });
    }
    setKeywordInput('');
  };

  const handleRemoveKeyword = (kw: string) => {
    setFormData({
      ...formData,
      keywords: formData.keywords.filter((k) => k !== kw),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      await onUpdateSeo(formData);
      setSuccessMsg(lang === 'ar' ? 'تم تحديث إعدادات الـ SEO ومحركات البحث بنجاح' : 'SEO and search engine metadata updated successfully');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: any) {
      console.error('Failed to update SEO:', err);
      setErrorMsg(lang === 'ar' ? 'حدث خطأ أثناء حفظ إعدادات الـ SEO' : 'Failed to update SEO configuration');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-neutral-900/60 p-5 rounded-2xl border border-neutral-800 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <SearchCheck className="w-5 h-5 text-red-500" />
            <span>{lang === 'ar' ? 'إدارة محركات البحث والأرشفة (SEO & Metadata)' : 'Search Engine Optimization & Metadata'}</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            {lang === 'ar'
              ? 'تخصيص عناوين الصفحات، وسوم Open Graph، الكلمات المفتاحية، ومعلومات التواصل الاجتماعي لمحركات البحث'
              : 'Customize page title, meta description, Open Graph tags, social sharing, and search indexing'}
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Search Meta */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-red-400" />
            <span>{lang === 'ar' ? 'العنوان والوصف الأساسي (Standard Meta)' : 'Standard Meta Information'}</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
              {lang === 'ar' ? 'عنوان الموقع (Site Title)' : 'Page Title (Meta Title)'}
            </label>
            <input
              type="text"
              required
              value={formData.siteTitle}
              onChange={(e) => setFormData({ ...formData, siteTitle: e.target.value })}
              className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs focus:border-red-500 focus:outline-none"
              placeholder="LAUNCH | All Online Business Services"
            />
            <p className="text-[11px] text-neutral-500 mt-1">
              {lang === 'ar' ? 'عدد الأحرف الموصى به: 50-60 حرفاً' : 'Recommended length: 50-60 characters'} ({formData.siteTitle.length} chars)
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
              {lang === 'ar' ? 'وصف الموقع لمحركات البحث (Meta Description)' : 'Search Description (Meta Description)'}
            </label>
            <textarea
              rows={3}
              required
              value={formData.metaDescription}
              onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
              className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs focus:border-red-500 focus:outline-none leading-relaxed"
              placeholder="LAUNCH provides end-to-end business solutions..."
            />
            <p className="text-[11px] text-neutral-500 mt-1">
              {lang === 'ar' ? 'عدد الأحرف الموصى به: 120-160 حرفاً' : 'Recommended length: 120-160 characters'} ({formData.metaDescription.length} chars)
            </p>
          </div>

          {/* Keywords */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
              {lang === 'ar' ? 'الكلمات المفتاحية (Meta Keywords)' : 'Keywords'}
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyDown={handleAddKeyword}
                placeholder={lang === 'ar' ? 'أضف كلمة مفتاحية واضغط Enter...' : 'Add a keyword and press Enter...'}
                className="flex-1 p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs focus:border-red-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddKeyword}
                className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {lang === 'ar' ? 'إضافة' : 'Add'}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {formData.keywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-800 text-neutral-200 text-[11px] border border-neutral-700"
                >
                  <Tag className="w-3 h-3 text-red-400" />
                  <span>{kw}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveKeyword(kw)}
                    className="hover:text-red-400 text-neutral-400 font-bold ml-1"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Open Graph & Social Sharing */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Share2 className="w-4 h-4 text-red-400" />
            <span>{lang === 'ar' ? 'معاينة المشاركة في وسائل التواصل (Open Graph & Twitter)' : 'Social Share & Open Graph'}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                {lang === 'ar' ? 'رابط الصورة الترويجية (OG Image URL)' : 'OG Image URL'}
              </label>
              <input
                type="url"
                value={formData.ogImage || ''}
                onChange={(e) => setFormData({ ...formData, ogImage: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs font-mono focus:border-red-500 focus:outline-none"
                placeholder="https://launch-agency.com/og-image.jpg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                {lang === 'ar' ? 'الرابط الأساسي المعتمد (Canonical URL)' : 'Canonical URL'}
              </label>
              <input
                type="url"
                value={formData.canonicalUrl || ''}
                onChange={(e) => setFormData({ ...formData, canonicalUrl: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs font-mono focus:border-red-500 focus:outline-none"
                placeholder="https://launch-agency.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
              {lang === 'ar' ? 'حساب تويتر (Twitter Handle)' : 'Twitter / X Handle'}
            </label>
            <input
              type="text"
              value={formData.twitterHandle || ''}
              onChange={(e) => setFormData({ ...formData, twitterHandle: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs font-mono focus:border-red-500 focus:outline-none"
              placeholder="@launch_agency"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <input
              type="checkbox"
              id="enableIndexing"
              checked={formData.enableIndexing}
              onChange={(e) => setFormData({ ...formData, enableIndexing: e.target.checked })}
              className="w-4 h-4 rounded text-red-600 bg-neutral-950 border-neutral-800 focus:ring-red-500"
            />
            <label htmlFor="enableIndexing" className="text-xs text-neutral-300 font-semibold cursor-pointer">
              {lang === 'ar'
                ? 'السماح لعناكب محركات البحث بفهرسة الموقع (Allow Indexing & Following: index, follow)'
                : 'Allow search engine bots to index this website (index, follow)'}
            </label>
          </div>
        </div>

        {/* Live Search Snippet Preview */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{lang === 'ar' ? 'معاينة النتيجة في Google' : 'Google Search Snippet Preview'}</span>
          </h3>

          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-1.5 max-w-xl">
            <div className="text-[11px] text-neutral-400 font-mono flex items-center gap-1.5">
              <span>{formData.canonicalUrl || 'https://launch-agency.com'}</span>
              <span>›</span>
              <span>home</span>
            </div>
            <div className="text-base font-medium text-blue-400 hover:underline cursor-pointer leading-snug">
              {formData.siteTitle || 'LAUNCH | All Online Business Services'}
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed line-clamp-2">
              {formData.metaDescription || 'LAUNCH provides end-to-end business solutions...'}
            </p>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 via-red-500 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-red-600/30 transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{lang === 'ar' ? 'حفظ إعدادات الـ SEO' : 'Save SEO Configuration'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
