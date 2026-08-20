import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { ReviewItem } from '../types';
import { useFirebaseData } from '../hooks/useFirebaseData';
import { useLanguage } from '../context/LanguageContext';
import { Star, ChevronLeft, ChevronRight, Quote, CheckCircle2 } from 'lucide-react';

export const ReviewsReel: React.FC = () => {
  const { reviews } = useFirebaseData();
  const { t, lang } = useLanguage();
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const scrollAmount = 340;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  const getTranslatedComment = (review: ReviewItem) => {
    if (lang !== 'ar') return review.comment;
    if (review.id === '1' || review.name.includes('Sarah')) {
      return 'خدمة ممتازة ومثالية! الفريق سلمنا هوية بصرية كاملة وموقع إلكتروني احترافي للغاية وتعدينا أهداف المبيعات في أول شهر.';
    }
    if (review.id === '2' || review.name.includes('Omar')) {
      return 'فيديوهات الذكاء الاصطناعي والإعلانات التي صمموها لنا حققت انتشاراً واسعاً وأعلى نسبة تفاعل وشراء شهدناها منذ تأسيس شركتنا.';
    }
    if (review.id === '3' || review.name.includes('Laila')) {
      return 'دقة التوقيت والجودة الاحترافية تجعل من Launch الشريك الأفضل بدون منازع لأي شركة تسعى للتوسع والانتشار الرقمي.';
    }
    return review.comment;
  };

  const getTranslatedRole = (role: string) => {
    if (lang !== 'ar') return role;
    if (role.includes('Marketing Director')) return 'مدير التسويق';
    if (role.includes('Founder')) return 'مؤسس ورئيس تنفيذي';
    if (role.includes('E-commerce Manager')) return 'مدير التجارة الإلكترونية';
    return role;
  };

  return (
    <section id="reviews" className="relative py-20 overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 right-0 w-[500px] h-[400px] bg-red-900/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Title & Arrows */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-12"
        >
          <div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              {t('reviews.title')}
            </h2>
            <p className="mt-2 text-neutral-400 text-sm sm:text-base font-light">
              {t('reviews.subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-3 mt-6 md:mt-0">
            <button
              onClick={() => handleScroll('left')}
              className="p-3 rounded-full bg-neutral-900 border border-neutral-700/70 text-neutral-300 hover:text-white hover:border-red-500 hover:bg-neutral-800 transition-all shadow-md cursor-pointer"
              aria-label="Previous Reviews"
            >
              <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
            </button>
            <button
              onClick={() => handleScroll('right')}
              className="p-3 rounded-full bg-neutral-900 border border-neutral-700/70 text-neutral-300 hover:text-white hover:border-red-500 hover:bg-neutral-800 transition-all shadow-md cursor-pointer"
              aria-label="Next Reviews"
            >
              <ChevronRight className="w-5 h-5 rtl:rotate-180" />
            </button>
          </div>
        </motion.div>

        {/* Reviews Horizontal Carousel */}
        {reviews.length === 0 ? (
          <div className="w-full py-12 text-center bg-neutral-900/40 rounded-3xl border border-neutral-800/80 p-8 my-4">
            <Quote className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
            <h3 className="text-base font-bold text-neutral-300">
              {lang === 'ar' ? 'آراء وانطباعات العملاء' : 'Client Testimonials'}
            </h3>
            <p className="text-xs text-neutral-400 mt-1 max-w-md mx-auto">
              {lang === 'ar'
                ? 'سيتم إضافة تقييمات العملاء وآرائهم الموثقة هنا فور توفرها.'
                : 'Client reviews and partner feedback will appear here as they are published.'}
            </p>
          </div>
        ) : (
          <motion.div
            ref={scrollRef}
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-30px' }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="flex items-center gap-6 overflow-x-auto pb-6 pt-2 snap-x snap-mandatory scroll-smooth no-scrollbar"
          >
          {reviews.map((review, idx) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              whileHover={{ y: -6 }}
              className="snap-start shrink-0 w-[300px] sm:w-[350px] p-7 rounded-3xl bg-neutral-950/80 border border-red-900/30 hover:border-red-500/70 backdrop-blur-xl shadow-xl transition-all duration-300 flex flex-col justify-between relative group"
            >
              {/* Glow Aura */}
              <div className="absolute -inset-0.5 rounded-3xl bg-gradient-to-r from-red-600/20 to-red-900/20 opacity-0 group-hover:opacity-100 blur-md transition duration-500 pointer-events-none" />

              <div className="relative z-10">
                {/* Rating & Verified badge */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/50 border border-emerald-800/40 px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3" /> {lang === 'ar' ? 'عميل موثّق' : 'Verified'}
                  </span>
                </div>

                {/* Comment */}
                <p className="text-neutral-300 text-sm leading-relaxed font-light italic mb-6">
                  "{getTranslatedComment(review)}"
                </p>
              </div>

              {/* Author Info */}
              <div className="relative z-10 pt-4 border-t border-neutral-800/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={review.avatar}
                    alt={review.name}
                    className="w-11 h-11 rounded-full object-cover border-2 border-red-500/50 shadow-md"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-white leading-tight">{review.name}</h4>
                    <p className="text-xs text-neutral-400">{getTranslatedRole(review.role)}, <span className="text-neutral-300">{review.company}</span></p>
                  </div>
                </div>

                <span className="text-[10px] font-medium text-red-400 bg-red-950/40 px-2 py-1 rounded-md border border-red-900/30">
                  {review.serviceUsed}
                </span>
              </div>
            </motion.div>
          ))}
        </motion.div>
        )}
      </div>
    </section>
  );
};
