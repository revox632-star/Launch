import React from 'react';
import { motion } from 'motion/react';
import {
  Palette,
  Video,
  Cpu,
  Code2,
  Megaphone,
  Layers,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useFirebaseData } from '../hooks/useFirebaseData';
import { useLanguage } from '../context/LanguageContext';

export interface ServiceCardData {
  id: string;
  title: string;
  category: string;
  description: string;
  iconName?: string;
  features?: string[];
  technologies?: string[];
  active?: boolean;
  displayOrder?: number;
  gradient?: string;
  requestCount?: number;
}

export const ServiceGrid: React.FC = () => {
  const { services, loading } = useFirebaseData();
  const { t, lang } = useLanguage();

  // Filter only active services (default to true if undefined) and sort by displayOrder
  const activeServices = (services || [])
    .filter((s) => s.active !== false)
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  const getTranslatedTitle = (service: ServiceCardData) => {
    if (!service.title) return '';
    if (lang !== 'ar') return service.title;
    if (service.title === 'Graphic Design') return 'التصميم الجرافيكي والهوية البصرية';
    if (service.title === 'Video Editing') return 'المونتاج وصناعة الفيديو';
    if (service.title === 'Artificial Intelligence & Future Tech' || service.title === 'AI Solutions') return 'الذكاء الاصطناعي والتكنولوجيا';
    if (service.title === 'Programming & Development' || service.title === 'Programming') return 'البرمجة وتطوير المواقع والتطبيقات';
    if (service.title === 'Media Buying & Ads') return 'إدارة الإعلانات والـ Media Buying';
    if (service.title === 'Future Custom Solutions') return 'حلول مخصصة وخدمات المستقبل';
    return service.title;
  };

  const getTranslatedCategory = (category: string) => {
    if (!category) return '';
    if (lang !== 'ar') return category;
    if (category === 'Visual Identity' || category.includes('Design')) return 'التصميم والهوية';
    if (category === 'Video Production' || category.includes('Video')) return 'الفيديو والمونتاج';
    if (category === 'AI Engineering' || category.includes('AI')) return 'الذكاء الاصطناعي';
    if (category === 'Software Dev' || category.includes('Web') || category.includes('Apps')) return 'المواقع والتطبيقات';
    if (category === 'Paid Ads & Growth' || category.includes('Ads') || category.includes('Growth')) return 'الإعلانات والنمو';
    if (category === 'Custom Solutions' || category.includes('Custom')) return 'حلول مخصصة';
    return category;
  };

  const getTranslatedDescription = (service: ServiceCardData) => {
    if (!service.description) return '';
    if (lang !== 'ar') return service.description;
    // Default English fallbacks if not yet edited in Arabic
    if (service.description.startsWith('High-impact poster design') || service.description.startsWith('High-impact')) {
      return 'تصميم بوسترات احترافية لزيادة انتشار علامتك التجارية، وبناء هوية بصرية كاملة ومميزة لشركتك.';
    }
    if (service.description.startsWith('Commercial video editing') || service.description.startsWith('Commercial video')) {
      return 'صناعة مونتاج إعلاني سينمائي متوافق مع كافة المنصات لرفع نسبة المبيعات وتفاعل الجمهور.';
    }
    if (service.description.startsWith('Create AI videos without cameras') || service.description.startsWith('Create AI videos')) {
      return 'إنشاء فيديوهات بالذكاء الاصطناعي دون الحاجة لكاميرات أو ممثلين، بالإضافة إلى الأفلام المفهومية والتصاميم ثلاثية الأبعاد.';
    }
    if (service.description.startsWith('Develop high-performance software') || service.description.startsWith('Develop high-performance')) {
      return 'تطوير برمجيات ومواقع وتطبيقات عالية الأداء لتعزيز تواجد شركتك الرقمي أمام عملائك.';
    }
    if (service.description.startsWith('Media buying across platforms') || service.description.startsWith('Media buying')) {
      return 'شراء المساحات الإعلانية وإدارة الحملات الممولة على مختلف المنصات لتحقيق أعلى عائد على الاستثمار.';
    }
    if (service.description.startsWith('Innovative custom solutions') || service.description.startsWith('Innovative custom')) {
      return 'حلول برمجية وتسويقية مبتكرة مصممة خصيصاً للتكيف مع احتياجات مشروعك وتطورات السوق.';
    }
    return service.description;
  };

  const getDefaultFeatures = (service: ServiceCardData): string[] => {
    if (service.features && service.features.length > 0) return service.features;
    if (service.id === 'graphic-design' || service.title === 'Graphic Design') {
      return lang === 'ar'
        ? ['هويات بصرية وشعارات متكاملة', 'تصاميم سوشيال ميديا وبوسترات', 'أدلة العلامة التجارية الكاملة']
        : ['Full Visual Brand Identities', 'High-Converting Social Media Ads', 'Comprehensive Brand Guidelines'];
    }
    if (service.id === 'video-editing' || service.title === 'Video Editing') {
      return lang === 'ar'
        ? ['فيديوهات إعلانية وسينمائية', 'موشن جرافيك وريلز احترافي', 'مكساج صوتي وتلوين احترافي']
        : ['Commercial & Cinematic Video', 'Viral Reels & Motion Graphics', 'Pro Sound Design & Color Grading'];
    }
    if (service.id === 'ai-solutions' || service.title.includes('Artificial Intelligence')) {
      return lang === 'ar'
        ? ['توليد فيديو وصور سينمائية', 'أفاتار افتراضي ومحتوى رقمي', 'أتمتة الأعمال ودمج النماذج الذكية']
        : ['Generative Video & Visual AI', 'Virtual Avatars & Scripting', 'Workflow & LLM Integration'];
    }
    if (service.id === 'programming' || service.title === 'Programming') {
      return lang === 'ar'
        ? ['مواقع ومنصات ويب تفاعلية', 'تطبيقات جوال سريعة ومتجاوبة', 'أنظمة تحكم ولوحات إدارة مخصصة']
        : ['High-Speed Web Platforms', 'Cross-Platform Mobile Apps', 'Custom Admin Portals & APIs'];
    }
    if (service.id === 'media-buying' || service.title === 'Media Buying') {
      return lang === 'ar'
        ? ['إدارة حملات Meta وGoogle وTikTok', 'تحسين معدلات التحويل (CRO)', 'تقارير أداء وتحليلات مستمرة']
        : ['Meta, Google & TikTok Paid Ads', 'Conversion Rate Optimization (CRO)', 'Real-Time ROI Performance Tracking'];
    }
    return lang === 'ar'
      ? ['استشارات رقمية متخصصة', 'حلول قابلة للتطوير', 'دعم فني وتنفيذي مستمر']
      : ['Specialized Digital Consulting', 'Scalable Tailored Architecture', 'Ongoing Execution Support'];
  };

  const getDefaultTech = (service: ServiceCardData): string[] => {
    if (service.technologies && service.technologies.length > 0) return service.technologies;
    if (service.id === 'graphic-design' || service.title === 'Graphic Design') {
      return ['Photoshop', 'Illustrator', 'Figma'];
    }
    if (service.id === 'video-editing' || service.title === 'Video Editing') {
      return ['Premiere Pro', 'After Effects', 'DaVinci'];
    }
    if (service.id === 'ai-solutions' || service.title.includes('Artificial Intelligence')) {
      return ['Midjourney', 'Runway', 'Gemini AI'];
    }
    if (service.id === 'programming' || service.title === 'Programming') {
      return ['React', 'TypeScript', 'Node.js', 'Next.js'];
    }
    if (service.id === 'media-buying' || service.title === 'Media Buying') {
      return ['Meta Ads', 'Google Ads', 'TikTok Ads'];
    }
    return ['Tailored Tools', 'Custom Stack'];
  };

  const getServiceIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Video':
        return <Video className="w-6 h-6 text-red-400" />;
      case 'Cpu':
        return <Cpu className="w-6 h-6 text-red-400" />;
      case 'Code2':
        return <Code2 className="w-6 h-6 text-red-400" />;
      case 'Megaphone':
        return <Megaphone className="w-6 h-6 text-red-400" />;
      case 'Layers':
        return <Layers className="w-6 h-6 text-red-400" />;
      case 'Palette':
      default:
        return <Palette className="w-6 h-6 text-red-400" />;
    }
  };

  return (
    <section id="services" className="relative py-24 overflow-hidden bg-neutral-950/40">
      {/* Background Section Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-red-950/15 rounded-full blur-[170px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16 space-y-4">
         

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight"
          >
            {t('services.title')}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg text-neutral-400 max-w-2xl mx-auto font-light leading-relaxed"
          >
            {t('services.subtitle')}
          </motion.p>
        </div>

        {/* Loading State */}
        {loading && activeServices.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-80 rounded-2xl bg-neutral-900/60 border border-neutral-800 animate-pulse p-8 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-neutral-800" />
                  <div className="w-3/4 h-6 bg-neutral-800 rounded" />
                  <div className="w-full h-16 bg-neutral-800/50 rounded" />
                </div>
                <div className="w-full h-8 bg-neutral-800/30 rounded" />
              </div>
            ))}
          </div>
        ) : activeServices.length === 0 ? (
          /* Empty State */
          <div className="text-center py-16 bg-neutral-900/40 rounded-3xl border border-neutral-800 max-w-xl mx-auto p-8">
            <Layers className="w-12 h-12 text-neutral-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">
              {lang === 'ar' ? 'لا توجد خدمات معروضة حالياً' : 'No active services available'}
            </h3>
            <p className="text-sm text-neutral-400">
              {lang === 'ar'
                ? 'يمكن لمدير النظام تفعيل وإضافة خدمات جديدة من لوحة التحكم'
                : 'Services can be enabled and configured from the Admin Dashboard.'}
            </p>
          </div>
        ) : (
          /* Services Presentation Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {activeServices.map((service, index) => {
              const features = getDefaultFeatures(service);
              const tech = getDefaultTech(service);

              return (
                <motion.div
                  key={service.id}
                  id={`service-card-${service.id}`}
                  initial={{ opacity: 0, y: 35 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.08,
                  }}
                  whileHover={{
                    y: -6,
                    transition: { duration: 0.25, ease: 'easeOut' },
                  }}
                  className="group relative flex flex-col"
                >
                  {/* Subtle Red Backlight on Hover */}
                  <div className="absolute -inset-0.5 rounded-3xl bg-gradient-to-br from-red-600/30 via-red-900/10 to-transparent opacity-40 group-hover:opacity-100 blur-md transition duration-500 pointer-events-none" />

                  {/* Card Container */}
                  <div className="relative flex-1 flex flex-col justify-between p-7 sm:p-8 rounded-2xl bg-neutral-950/90 border border-neutral-800/80 group-hover:border-red-600/50 backdrop-blur-xl shadow-2xl transition-all duration-300">
                    <div>
                      {/* Top Header: Icon & Category */}
                      <div className="flex items-center justify-between gap-4 mb-6">
                        <div className="p-3.5 rounded-2xl bg-red-950/50 border border-red-800/40 group-hover:bg-red-900/40 group-hover:border-red-500/70 transition-all duration-300 shadow-inner">
                          {getServiceIcon(service.iconName)}
                        </div>
                        <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 group-hover:text-red-400 group-hover:border-red-950 transition-colors">
                          {getTranslatedCategory(service.category)}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="text-xl font-bold text-white mb-3 group-hover:text-red-400 transition-colors tracking-tight">
                        {getTranslatedTitle(service)}
                      </h3>

                      {/* Description */}
                      <p className="text-neutral-300 text-sm leading-relaxed font-light mb-6">
                        {getTranslatedDescription(service)}
                      </p>

                      {/* Key Capabilities / Features */}
                      {features.length > 0 && (
                        <div className="space-y-2 mb-6 pt-4 border-t border-neutral-900/80">
                          {features.map((feature, fIdx) => (
                            <div key={fIdx} className="flex items-start gap-2 text-xs text-neutral-300">
                              <CheckCircle2 className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                              <span>{feature}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Tools / Tech Stack Pills */}
                    {tech.length > 0 && (
                      <div className="pt-4 border-t border-neutral-900 flex flex-wrap gap-1.5 items-center">
                        {tech.map((tool, tIdx) => (
                          <span
                            key={tIdx}
                            className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-neutral-900 text-neutral-400 border border-neutral-800 group-hover:border-red-950 group-hover:text-neutral-300 transition-colors"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
