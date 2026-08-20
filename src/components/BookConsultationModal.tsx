import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Clock, CheckCircle2, User, Mail, Phone, Building } from 'lucide-react';
import { useFirebaseData } from '../hooks/useFirebaseData';
import { useLanguage } from '../context/LanguageContext';
import { auth } from '../lib/firebase';

interface BookConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BookConsultationModal: React.FC<BookConsultationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { submitLead } = useFirebaseData();
  const { t, lang } = useLanguage();
  const [topic, setTopic] = useState('Full Digital Growth Audit');
  const [day, setDay] = useState('05');
  const [month, setMonth] = useState('08');
  const [year, setYear] = useState('2026');
  const [timeSlot, setTimeSlot] = useState('02:00 PM');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    notes: '',
  });
  const [submitted, setSubmitted] = useState(false);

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

  const daysList = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));

  const monthsList = [
    { num: '01', en: '01 - January (Jan)', ar: '01 - يناير (Jan)' },
    { num: '02', en: '02 - February (Feb)', ar: '02 - فبراير (Feb)' },
    { num: '03', en: '03 - March (Mar)', ar: '03 - مارس (Mar)' },
    { num: '04', en: '04 - April (Apr)', ar: '04 - أبريل (Apr)' },
    { num: '05', en: '05 - May (May)', ar: '05 - مايو (May)' },
    { num: '06', en: '06 - June (Jun)', ar: '06 - يونيو (Jun)' },
    { num: '07', en: '07 - July (Jul)', ar: '07 - يوليو (Jul)' },
    { num: '08', en: '08 - August (Aug)', ar: '08 - أغسطس (Aug)' },
    { num: '09', en: '09 - September (Sep)', ar: '09 - سبتمبر (Sep)' },
    { num: '10', en: '10 - October (Oct)', ar: '10 - أكتوبر (Oct)' },
    { num: '11', en: '11 - November (Nov)', ar: '11 - نوفمبر (Nov)' },
    { num: '12', en: '12 - December (Dec)', ar: '12 - ديسمبر (Dec)' },
  ];

  const yearsList = ['2026', '2027', '2028', '2029', '2030'];

  const topicsList = [
    { id: 'Full Digital Growth Audit', en: 'Full Digital Growth Audit', ar: 'تدقيق شامل للنمو الرقمي والتسويق' },
    { id: 'Graphic & Visual Identity', en: 'Graphic & Visual Identity', ar: 'الهوية البصرية والتصميم الجرافيكي' },
    { id: 'Video & Animation Strategy', en: 'Video & Animation Strategy', ar: 'استراتيجية الفيديو والمونتاج والأنيميشن' },
    { id: 'AI Integration & Production', en: 'AI Integration & Production', ar: 'دمج أدوات الذكاء الاصطناعي في الأعمال' },
    { id: 'Web & Software Engineering', en: 'Web & Software Engineering', ar: 'تطوير المواقع والبرمجيات المخصصة' },
    { id: 'Media Buying & Ad Funnels', en: 'Media Buying & Ad Funnels', ar: 'الإعلانات الممولة وقنوات التحويل' },
  ];

  const timeSlotsList = [
    { id: '10:00 AM', en: '10:00 AM (Cairo Time)', ar: '10:00 صباحاً (بتوقيت القاهرة)' },
    { id: '11:30 AM', en: '11:30 AM (Cairo Time)', ar: '11:30 صباحاً (بتوقيت القاهرة)' },
    { id: '02:00 PM', en: '02:00 PM (Cairo Time)', ar: '02:00 ظهراً (بتوقيت القاهرة)' },
    { id: '03:30 PM', en: '03:30 PM (Cairo Time)', ar: '03:30 عصراً (بتوقيت القاهرة)' },
    { id: '05:00 PM', en: '05:00 PM (Cairo Time)', ar: '05:00 مساءً (بتوقيت القاهرة)' },
    { id: '07:00 PM', en: '07:00 PM (Cairo Time)', ar: '07:00 مساءً (بتوقيت القاهرة)' },
    { id: '09:00 PM', en: '09:00 PM (Cairo Time)', ar: '09:00 مساءً (بتوقيت القاهرة)' },
  ];

  const getTopicDisplayName = (topicId: string) => {
    const found = topicsList.find((t) => t.id === topicId || t.en === topicId || t.ar === topicId);
    if (!found) return topicId;
    return lang === 'ar' ? found.ar : found.en;
  };

  const getTimeSlotDisplayName = (slotId: string) => {
    const found = timeSlotsList.find((ts) => ts.id === slotId || ts.en === slotId || ts.ar === slotId);
    if (!found) return slotId;
    return lang === 'ar' ? found.ar : found.en;
  };

  const executeSubmission = async () => {
    try {
      await submitLead({
        type: 'consultation_booking',
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        company: formData.company,
        topic: getTopicDisplayName(topic),
        date: `${day}/${month}/${year}`,
        timeSlot: getTimeSlotDisplayName(timeSlot),
        notes: formData.notes,
      });
    } catch (err) {
      console.error('Submit consultation error:', err);
    }
    setSubmitted(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeSubmission();
  };

  const handleClose = () => {
    setSubmitted(false);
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
          onClick={handleClose}
          className="absolute top-5 right-5 rtl:right-auto rtl:left-5 p-2 rounded-full bg-neutral-950/60 text-neutral-400 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.div
              key="booking-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
            >
              {/* Header */}
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-2xl bg-red-950/80 border border-red-700/50 text-red-400">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-red-400">
                    {lang === 'ar' ? 'جلسة استشارية مخصصة' : '1-on-1 Strategy Meeting'}
                  </span>
                  <h3 className="text-2xl font-extrabold">{t('modal.consultTitle')}</h3>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Topic */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    {lang === 'ar' ? 'موضوع الاستشارة:' : 'Consultation Topic'}
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-neutral-200 text-sm focus:outline-none focus:border-red-500 cursor-pointer"
                  >
                    {topicsList.map((tItem) => (
                      <option key={tItem.id} value={tItem.id}>
                        {lang === 'ar' ? tItem.ar : tItem.en}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date & Time */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-red-400" />
                      <span>{lang === 'ar' ? 'تاريخ الموعد المفضل (اليوم / الشهر / السنة)' : 'Preferred Date (Day / Month / Year)'}</span>
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {/* Day Select */}
                      <div>
                        <span className="block text-[10px] text-neutral-400 mb-0.5">
                          {lang === 'ar' ? 'اليوم' : 'Day'}
                        </span>
                        <select
                          value={day}
                          onChange={(e) => setDay(e.target.value)}
                          className="w-full p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs font-bold focus:outline-none focus:border-red-500 cursor-pointer"
                        >
                          {daysList.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Month Select */}
                      <div>
                        <span className="block text-[10px] text-neutral-400 mb-0.5">
                          {lang === 'ar' ? 'الشهر' : 'Month'}
                        </span>
                        <select
                          value={month}
                          onChange={(e) => setMonth(e.target.value)}
                          className="w-full p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs font-bold focus:outline-none focus:border-red-500 cursor-pointer"
                        >
                          {monthsList.map((m) => (
                            <option key={m.num} value={m.num}>
                              {lang === 'ar' ? m.ar : m.en}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Year Select */}
                      <div>
                        <span className="block text-[10px] text-neutral-400 mb-0.5">
                          {lang === 'ar' ? 'السنة' : 'Year'}
                        </span>
                        <select
                          value={year}
                          onChange={(e) => setYear(e.target.value)}
                          className="w-full p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs font-bold focus:outline-none focus:border-red-500 cursor-pointer"
                        >
                          {yearsList.map((y) => (
                            <option key={y} value={y}>
                              {y}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-red-400" />
                      <span>{lang === 'ar' ? 'الوقت المفضل للاجتماع (بتوقيت القاهرة)' : 'Preferred Time Slot (Cairo Time)'}</span>
                    </label>
                    <select
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-neutral-200 text-sm focus:outline-none focus:border-red-500 cursor-pointer"
                    >
                      {timeSlotsList.map((ts) => (
                        <option key={ts.id} value={ts.id}>
                          {lang === 'ar' ? ts.ar : ts.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Contact Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{lang === 'ar' ? 'الاسم بالكامل *' : 'Full Name *'}</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={lang === 'ar' ? 'محمد إبراهيم' : 'Jane Smith'}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{lang === 'ar' ? 'البريد الإلكتروني *' : 'Email *'}</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder={lang === 'ar' ? 'user@company.com' : 'jane@company.com'}
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{lang === 'ar' ? 'رقم الهاتف / واتساب *' : 'Phone / WhatsApp *'}</span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder={lang === 'ar' ? '+20 100 123 4567' : '+1 (555) 123-4567'}
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                      <Building className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{lang === 'ar' ? 'اسم الشركة أو المشروع' : 'Company / Project Name'}</span>
                    </label>
                    <input
                      type="text"
                      placeholder={lang === 'ar' ? 'اسم شركتك أو علامتك' : 'Acme Corp'}
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    {lang === 'ar' ? 'ما الذي تود مناقشته في الجلسة؟' : 'What would you like to discuss?'}
                  </label>
                  <textarea
                    rows={2}
                    placeholder={lang === 'ar' ? 'اكتب ملخصاً موجزاً عن أهداف عملك وتطلعاتك...' : 'Tell us a brief summary of your business goals...'}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-red-500 resize-none"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 font-extrabold text-sm text-white uppercase tracking-wider shadow-xl shadow-red-600/40 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'تأكيد حجز موعد الاستشارة' : 'CONFIRM CONSULTATION BOOKING'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          ) : (
            /* Animated Confirmation Screen */
            <motion.div
              key="booking-success"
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
                  {lang === 'ar' ? 'تم تأكيد حجز الجلسة بنجاح' : 'Consultation Confirmed'}
                </span>
                <h3 className="text-2xl font-extrabold text-white">
                  {lang === 'ar' ? 'تم حجز موعد الاستشارة بنجاح!' : 'Consultation Reserved!'}
                </h3>
                <p className="text-sm text-neutral-300 max-w-md mx-auto font-light leading-relaxed">
                  {lang === 'ar' ? (
                    <>تم حجز جلستك الاستراتيجية بنجاح بتاريخ <span className="text-white font-semibold">{`${day}/${month}/${year}`}</span> في تمام الساعة <span className="text-red-400 font-semibold">{getTimeSlotDisplayName(timeSlot)}</span>. تم إرسال رابط الاجتماع وتفاصيل التقويم إلى <span className="text-white font-semibold">{formData.email}</span>.</>
                  ) : (
                    <>We have booked your strategy session on <span className="text-white font-semibold">{`${day}/${month}/${year}`}</span> at <span className="text-red-400 font-semibold">{getTimeSlotDisplayName(timeSlot)}</span>. A calendar invitation & meeting link have been sent to <span className="text-white font-semibold">{formData.email}</span>.</>
                  )}
                </p>
              </motion.div>

              {/* Consultation Details Pill */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.45 }}
                className="max-w-sm mx-auto p-3 rounded-2xl bg-neutral-950/80 border border-neutral-800/80 text-xs text-neutral-400 flex items-center justify-between"
              >
                <span className="text-neutral-500 font-medium">
                  {lang === 'ar' ? 'الموضوع:' : 'Topic:'}
                </span>
                <span className="font-semibold text-neutral-200">{getTopicDisplayName(topic)}</span>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.55 }}
                className="pt-3"
              >
                <button
                  onClick={handleClose}
                  className="px-8 py-3 rounded-xl bg-red-600 hover:bg-red-500 font-bold text-xs text-white uppercase tracking-wider cursor-pointer shadow-lg shadow-red-600/30 transition-all hover:scale-105"
                >
                  {lang === 'ar' ? 'تم' : 'Done'}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
