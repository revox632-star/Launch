import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Rocket, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';
import { useFirebaseData } from '../hooks/useFirebaseData';
import { useLanguage } from '../context/LanguageContext';
import { auth } from '../lib/firebase';

interface StartNowModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialService?: string;
}

export const StartNowModal: React.FC<StartNowModalProps> = ({
  isOpen,
  onClose,
  initialService,
}) => {
  const { submitLead } = useFirebaseData();
  const { t, lang } = useLanguage();
  const [step, setStep] = useState<number>(1);
  const [selectedServices, setSelectedServices] = useState<string[]>(
    initialService ? [initialService] : ['Graphic Design']
  );
  const [businessGoal, setBusinessGoal] = useState<string>('Launch New Brand');
  const [timeline, setTimeline] = useState<string>('1-2 Weeks');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    notes: '',
  });
  const [submitted, setSubmitted] = useState<boolean>(false);

  // Autofill user info if logged in
  useEffect(() => {
    if (isOpen) {
      const user = auth.currentUser;
      if (user) {
        setFormData((prev) => ({
          ...prev,
          name: prev.name || user.displayName || '',
          email: prev.email || user.email || '',
          phone: prev.phone || user.phoneNumber || '',
        }));
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const servicesList = [
    { id: 'Graphic Design', en: 'Graphic Design', ar: 'تصميم الجرافيك' },
    { id: 'Video Editing', en: 'Video Editing', ar: 'المونتاج والفيديو' },
    { id: 'Artificial Intelligence', en: 'Artificial Intelligence', ar: 'حلول الذكاء الاصطناعي' },
    { id: 'Programming', en: 'Programming', ar: 'البرمجة وتطوير المواقع' },
    { id: 'Media Buying', en: 'Media Buying', ar: 'الإعلانات الممولة' },
    { id: 'Future Services', en: 'Future Services', ar: 'الخدمات المستقبلية' },
  ];

  const goalsList = [
    { id: 'Launch New Brand', en: 'Launch New Brand', ar: 'إطلاق علامة تجارية جديدة' },
    { id: 'Scale Digital Ads & ROAS', en: 'Scale Digital Ads & ROAS', ar: 'مضاعفة الإعلانات الرقمية والمبيعات' },
    { id: 'Redesign Website / App', en: 'Redesign Website / App', ar: 'تطوير وتحديث الموقع / التطبيق' },
    { id: 'Create Viral Video Content', en: 'Create Viral Video Content', ar: 'صناعة محتوى فيديو سريع الانتشار' },
    { id: 'Full Business Package', en: 'Full Business Package', ar: 'باقة شاملة لتأسيس وتنمية المشروع' },
  ];

  const timelinesList = [
    { id: 'Urgent (< 1 Wk)', en: 'Urgent (< 1 Wk)', ar: 'عاجل (أقل من أسبوع)' },
    { id: '1-2 Weeks', en: '1-2 Weeks', ar: '1-2 أسبوع' },
    { id: 'Flexible', en: 'Flexible', ar: 'مرن / غير محدد' },
  ];

  const getServiceDisplayName = (srvId: string) => {
    const found = servicesList.find((s) => s.id === srvId || s.en === srvId || s.ar === srvId);
    if (!found) return srvId;
    return lang === 'ar' ? found.ar : found.en;
  };

  const getGoalDisplayName = (goalId: string) => {
    const found = goalsList.find((g) => g.id === goalId || g.en === goalId || g.ar === goalId);
    if (!found) return goalId;
    return lang === 'ar' ? found.ar : found.en;
  };

  const getTimelineDisplayName = (tlId: string) => {
    const found = timelinesList.find((t) => t.id === tlId || t.en === tlId || t.ar === tlId);
    if (!found) return tlId;
    return lang === 'ar' ? found.ar : found.en;
  };

  const toggleService = (srvId: string) => {
    if (selectedServices.includes(srvId)) {
      if (selectedServices.length > 1) {
        setSelectedServices(selectedServices.filter((s) => s !== srvId));
      }
    } else {
      setSelectedServices([...selectedServices, srvId]);
    }
  };

  const executeSubmission = async () => {
    try {
      await submitLead({
        type: 'project_request',
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        services: selectedServices.map(getServiceDisplayName),
        businessGoal: getGoalDisplayName(businessGoal),
        timeline: getTimelineDisplayName(timeline),
        notes: formData.notes,
      });
    } catch (err) {
      console.error('Lead submit err:', err);
    }
    setSubmitted(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeSubmission();
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setStep(1);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-xl bg-neutral-900 border border-red-900/50 rounded-3xl p-6 sm:p-8 shadow-2xl text-white overflow-hidden"
      >
        {/* Top Glow Accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-600 via-pink-500 to-red-600" />

        {/* Close Button */}
        <button
          onClick={resetAndClose}
          className="absolute top-5 right-5 rtl:right-auto rtl:left-5 p-2 rounded-full bg-neutral-950/60 text-neutral-400 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
            >
              {/* Header */}
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-2xl bg-red-950/80 border border-red-700/50 text-red-400">
                  <Rocket className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-red-400">
                    {lang === 'ar' ? `الخطوة ${step} من 3` : `Step ${step} of 3`}
                  </span>
                  <h3 className="text-2xl font-extrabold">{t('modal.startNowTitle')}</h3>
                </div>
              </div>

              {/* Step 1: Service Selection */}
              {step === 1 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-5"
                >
                  <div>
                    <label className="block text-sm font-semibold text-neutral-200 mb-2">
                      {lang === 'ar' ? 'اختر الخدمات المطلوبة:' : 'Select Services Needed:'}
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {servicesList.map((srv) => {
                        const isSelected = selectedServices.includes(srv.id) || selectedServices.includes(srv.en);
                        return (
                          <button
                            key={srv.id}
                            type="button"
                            onClick={() => toggleService(srv.id)}
                            className={`p-3 rounded-xl border text-xs font-bold text-left rtl:text-right transition-all cursor-pointer flex items-center justify-between ${
                              isSelected
                                ? 'bg-red-950/80 border-red-500 text-white shadow-md shadow-red-900/30'
                                : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                            }`}
                          >
                            <span>{lang === 'ar' ? srv.ar : srv.en}</span>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-red-400 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-neutral-200 mb-2">
                      {lang === 'ar' ? 'الهدف الرئيسي للمشروع:' : 'Primary Business Goal:'}
                    </label>
                    <select
                      value={businessGoal}
                      onChange={(e) => setBusinessGoal(e.target.value)}
                      className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-neutral-200 text-sm focus:outline-none focus:border-red-500 cursor-pointer"
                    >
                      {goalsList.map((g) => (
                        <option key={g.id} value={g.id}>
                          {lang === 'ar' ? g.ar : g.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button
                      onClick={() => setStep(2)}
                      className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 font-bold text-sm text-white flex items-center gap-2 shadow-lg shadow-red-600/30 cursor-pointer"
                    >
                      <span>{lang === 'ar' ? 'التالي: تفاصيل المشروع' : 'Next: Project Details'}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Step 2: Timeline & Contact */}
              {step === 2 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-semibold text-neutral-200 mb-2">
                      {lang === 'ar' ? 'الجدول الزمني المتوقع:' : 'Expected Timeline:'}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {timelinesList.map((tItem) => (
                        <button
                          key={tItem.id}
                          type="button"
                          onClick={() => setTimeline(tItem.id)}
                          className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer text-center ${
                            timeline === tItem.id
                              ? 'bg-red-950/80 border-red-500 text-white'
                              : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                          }`}
                        >
                          {lang === 'ar' ? tItem.ar : tItem.en}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">
                      {lang === 'ar' ? 'الاسم الكامل *' : 'Your Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={lang === 'ar' ? 'محمد علي' : 'John Doe'}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-1">
                        {lang === 'ar' ? 'البريد الإلكتروني *' : 'Email Address *'}
                      </label>
                      <input
                        type="email"
                        required
                        placeholder={lang === 'ar' ? 'user@company.com' : 'john@example.com'}
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-red-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-1">
                        {lang === 'ar' ? 'رقم الهاتف / واتساب *' : 'Phone / WhatsApp *'}
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder={lang === 'ar' ? '+20 100 123 4567' : '+1 (555) 000-0000'}
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-red-500"
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-between">
                    <button
                      onClick={() => setStep(1)}
                      className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 font-medium text-xs text-neutral-300 flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                      <span>{lang === 'ar' ? 'السابق' : 'Back'}</span>
                    </button>
                    <button
                      onClick={() => setStep(3)}
                      disabled={!formData.name || !formData.email || !formData.phone}
                      className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 font-bold text-sm text-white flex items-center gap-2 shadow-lg cursor-pointer"
                    >
                      <span>{lang === 'ar' ? 'مراجعة وتأكيد الطلب' : 'Review & Submit'}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Review & Final Submit */}
              {step === 3 && (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2 text-xs text-neutral-300">
                    <div className="flex justify-between border-b border-neutral-800 pb-2">
                      <span className="font-semibold text-neutral-400">
                        {lang === 'ar' ? 'الخدمات المختارة:' : 'Selected Services:'}
                      </span>
                      <span className="font-bold text-red-400">
                        {selectedServices.map(getServiceDisplayName).join(', ')}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-neutral-800 pb-2">
                      <span className="font-semibold text-neutral-400">
                        {lang === 'ar' ? 'الهدف الأساسي:' : 'Primary Goal:'}
                      </span>
                      <span className="font-bold text-white">{getGoalDisplayName(businessGoal)}</span>
                    </div>
                    <div className="flex justify-between border-b border-neutral-800 pb-2">
                      <span className="font-semibold text-neutral-400">
                        {lang === 'ar' ? 'المدة المتوقعة:' : 'Timeline:'}
                      </span>
                      <span className="font-bold text-white">{getTimelineDisplayName(timeline)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold text-neutral-400">
                        {lang === 'ar' ? 'بيانات التواصل:' : 'Contact Person:'}
                      </span>
                      <span className="font-bold text-white">{formData.name} ({formData.phone})</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">
                      {lang === 'ar' ? 'ملاحظات إضافية أو رؤية خاصة (اختياري)' : 'Additional Notes (Optional)'}
                    </label>
                    <textarea
                      rows={3}
                      placeholder={lang === 'ar' ? 'أخبرنا بأي تفاصيل أو رؤية خاصة لمشروعك...' : 'Tell us any specific vision or requirements...'}
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-red-500 resize-none"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 font-medium text-xs text-neutral-300 flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                      <span>{lang === 'ar' ? 'السابق' : 'Back'}</span>
                    </button>
                    <button
                      type="submit"
                      className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 font-extrabold text-sm text-white uppercase tracking-wider shadow-xl shadow-red-600/40 cursor-pointer flex items-center gap-2"
                    >
                      <Rocket className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'إطلاق وبدء المشروع الآن' : 'LAUNCH PROJECT NOW'}</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          ) : (
            /* Animated Confirmation Screen */
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.92, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', damping: 22, stiffness: 280 }}
              className="text-center py-6 space-y-4"
            >
              {/* Subtle Checkmark Draw & Pulse Ring */}
              <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  className="w-20 h-20 rounded-full bg-gradient-to-br from-red-950/90 to-neutral-900 border-2 border-red-500/80 flex items-center justify-center text-red-400 shadow-2xl shadow-red-600/30"
                >
                  <motion.svg
                    className="w-10 h-10 text-red-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <motion.path
                      d="M5 13l4 4L19 7"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 0.5, delay: 0.25, ease: 'easeOut' }}
                    />
                  </motion.svg>
                </motion.div>

                {/* Subtle outer ping pulse */}
                <motion.div
                  initial={{ scale: 0.8, opacity: 0.8 }}
                  animate={{ scale: [1, 1.35, 1.4], opacity: [0.6, 0.15, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                  className="absolute inset-0 rounded-full border-2 border-red-500/50 pointer-events-none"
                />
              </div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.35 }}
                className="space-y-2"
              >
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950/60 border border-red-800/50 text-[11px] font-bold text-red-400 uppercase tracking-wider">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {lang === 'ar' ? 'تم استلام طلب المشروع بنجاح' : 'Request Received Successfully'}
                </span>
                <h3 className="text-2xl font-extrabold text-white">
                  {lang === 'ar' ? 'جاهزون للانطلاق بمشروعك!' : 'Project Request Received!'}
                </h3>
                <p className="text-sm text-neutral-300 max-w-md mx-auto font-light leading-relaxed">
                  {lang === 'ar' ? (
                    <>شكراً لك <span className="text-white font-semibold">{formData.name}</span>! فريق الحسابات لدينا يراجع متطلبات مشروعك وسنتواصل معك عبر الهاتف / واتساب (<span className="text-red-400 font-semibold">{formData.phone}</span>) في أقرب وقت.</>
                  ) : (
                    <>Thank you <span className="text-white font-semibold">{formData.name}</span>! Our account team is reviewing your project requirements and will reach out via phone/WhatsApp (<span className="text-red-400 font-semibold">{formData.phone}</span>) within 2 hours.</>
                  )}
                </p>
              </motion.div>

              {/* Summary Pill Badge */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.45 }}
                className="max-w-sm mx-auto p-3 rounded-2xl bg-neutral-950/80 border border-neutral-800/80 text-xs text-neutral-400 flex items-center justify-between"
              >
                <span className="text-neutral-500 font-medium">
                  {lang === 'ar' ? 'الهدف والمدة:' : 'Goal & Timeline:'}
                </span>
                <span className="font-semibold text-neutral-200">
                  {getGoalDisplayName(businessGoal)} • {getTimelineDisplayName(timeline)}
                </span>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.55 }}
                className="pt-3"
              >
                <button
                  onClick={resetAndClose}
                  className="px-8 py-3 rounded-xl bg-red-600 hover:bg-red-500 font-bold text-xs text-white uppercase tracking-wider cursor-pointer shadow-lg shadow-red-600/30 transition-all hover:scale-105"
                >
                  {lang === 'ar' ? 'إغلاق ومتابعة التصفح' : 'Close Window'}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
