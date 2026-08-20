import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PortfolioItem } from '../types';
import { useFirebaseData } from '../hooks/useFirebaseData';
import { useLanguage } from '../context/LanguageContext';
import {
  ExternalLink,
  Sparkles,
  X,
  Palette,
  Video,
  Cpu,
  Code,
  Megaphone,
  Play,
  Globe,
  Maximize2,
  ArrowUpRight,
  CheckCircle2,
  Briefcase,
  Layers,
  ArrowRight,
  TrendingUp,
  Tag,
  Share2,
} from 'lucide-react';

interface WorkShowcaseReelProps {
  onOpenStartModal?: (serviceTitle?: string) => void;
  onOpenConsultationModal?: () => void;
}

export const WorkShowcaseReel: React.FC<WorkShowcaseReelProps> = ({
  onOpenStartModal,
  onOpenConsultationModal,
}) => {
  const { showcase, loading } = useFirebaseData();
  const { t, lang } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeModalItem, setActiveModalItem] = useState<PortfolioItem | null>(null);
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Close modal on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (fullScreenImage) {
          setFullScreenImage(null);
        } else if (activeModalItem) {
          setActiveModalItem(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModalItem, fullScreenImage]);

  const categories = [
    'All',
    'Programming',
    'Video Editing',
    'Graphic Design',
    'Artificial Intelligence',
    'Media Buying',
  ];

  const getCategoryLabel = (cat: string) => {
    if (cat === 'All') return t('portfolio.all');
    if (cat === 'Programming') return t('services.programming');
    if (cat === 'Video Editing') return t('services.videoEditing');
    if (cat === 'Graphic Design') return t('services.graphicDesign');
    if (cat === 'Artificial Intelligence') return t('services.ai');
    if (cat === 'Media Buying') return t('services.mediaBuying');
    return cat;
  };

  const publishedItems = (showcase || [])
    .filter((item) => item.published !== false)
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  const filteredItems =
    selectedCategory === 'All'
      ? publishedItems
      : publishedItems.filter((item) => item.category === selectedCategory);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Graphic Design':
        return <Palette className="w-3.5 h-3.5" />;
      case 'Video Editing':
        return <Video className="w-3.5 h-3.5" />;
      case 'Artificial Intelligence':
        return <Cpu className="w-3.5 h-3.5" />;
      case 'Programming':
        return <Code className="w-3.5 h-3.5" />;
      case 'Media Buying':
        return <Megaphone className="w-3.5 h-3.5" />;
      default:
        return <Sparkles className="w-3.5 h-3.5" />;
    }
  };

  const parseVideoUrl = (url?: string) => {
    if (!url) return null;
    const ytMatch = url.match(
      /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
    );
    if (ytMatch && ytMatch[1]) {
      return {
        type: 'iframe',
        src: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
      };
    }
    const vimeoMatch = url.match(
      /vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^\/]*)\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)/
    );
    if (vimeoMatch && vimeoMatch[1]) {
      return {
        type: 'iframe',
        src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
      };
    }
    return { type: 'video', src: url };
  };

  const handleShare = (item: PortfolioItem) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.origin + '#showcase');
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <section id="showcase" className="relative py-24 sm:py-32 bg-neutral-950 overflow-hidden">
      {/* Dynamic Background Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-red-950/15 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-neutral-900/30 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
              {t('portfolio.title')}
            </h2>

            <p className="mt-4 text-neutral-400 text-sm sm:text-base font-normal max-w-2xl mx-auto leading-relaxed">
              {t('portfolio.subtitle')}
            </p>
          </motion.div>
        </div>

        {/* Category Filter Navigation Bar */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4 }}
          className="flex items-center justify-center gap-2 overflow-x-auto pb-4 mb-12 no-scrollbar px-2"
        >
          {categories.map((cat) => {
            const count =
              cat === 'All'
                ? showcase.length
                : showcase.filter((i) => i.category === cat).length;
            const isSelected = selectedCategory === cat;

            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all duration-300 cursor-pointer flex items-center gap-2 border ${
                  isSelected
                    ? 'bg-red-600 text-white border-red-500 shadow-lg shadow-red-600/30 scale-105'
                    : 'bg-neutral-900/80 text-neutral-400 hover:text-white border-neutral-800/90 hover:border-neutral-700 hover:bg-neutral-800/80'
                }`}
              >
                {getCategoryIcon(cat)}
                <span>{getCategoryLabel(cat)}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono transition-colors ${
                    isSelected ? 'bg-black/30 text-white' : 'bg-neutral-800 text-neutral-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </motion.div>

        {/* Empty State */}
        {filteredItems.length === 0 ? (
          <div className="w-full py-20 text-center bg-neutral-900/40 rounded-3xl border border-neutral-800/80 p-8 my-4 max-w-md mx-auto backdrop-blur-md">
            <Sparkles className="w-12 h-12 text-neutral-600 mx-auto mb-3 animate-pulse" />
            <h3 className="text-base font-bold text-neutral-200">
              {lang === 'ar' ? 'معرض الأعمال قيد التحديث' : 'Portfolio Coming Soon'}
            </h3>
            <p className="text-xs text-neutral-400 mt-1.5">
              {lang === 'ar'
                ? 'نقوم بنشر أحدث المشاريع المنفذة لعملائنا في هذا القسم قريباً.'
                : 'We are curating our newest completed client case studies.'}
            </p>
          </div>
        ) : (
          /* ========================================================================= */
          /* ULTRA-PREMIUM GRID SHOWCASE                                              */
          /* ========================================================================= */
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          >
            <AnimatePresence>
              {filteredItems.map((item, idx) => {
                const hasDeliverables = item.deliverables && item.deliverables.length > 0;
                const hasTags = item.tags && item.tags.length > 0;

                return (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.4, delay: idx * 0.04 }}
                    onClick={() => setActiveModalItem(item)}
                    className="group relative rounded-3xl bg-neutral-900/70 border border-neutral-800/90 hover:border-red-500/70 transition-all duration-500 shadow-xl hover:shadow-2xl hover:shadow-red-950/30 cursor-pointer flex flex-col justify-between overflow-hidden backdrop-blur-sm"
                  >
                    {/* Media Container with 16:10 Aspect Ratio */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-950">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-700 filter brightness-95 group-hover:brightness-105"
                      />

                      {/* Smooth Dark Gradient Overlays */}
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/25 to-transparent opacity-85 group-hover:opacity-60 transition-opacity duration-300" />

                      {/* Top Badges Bar */}
                      {item.metrics && item.metrics.trim() !== '' && (
                        <div className="absolute top-3.5 right-3.5 rtl:right-auto rtl:left-3.5 z-10 pointer-events-none">
                          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-950/90 border border-red-500/50 text-[10px] font-extrabold text-red-300 backdrop-blur-md shadow-md">
                            <TrendingUp className="w-3 h-3 text-red-400" />
                            <span>{item.metrics}</span>
                          </div>
                        </div>
                      )}

                      {/* Center Play Icon for Video Items */}
                      {(item.category === 'Video Editing' || item.videoUrl) && (
                        <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                          <div className="w-13 h-13 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-2xl group-hover:scale-115 transition-transform duration-300 border border-white/20">
                            <Play className="w-5 h-5 fill-current ml-0.5" />
                          </div>
                        </div>
                      )}

                      {/* Hover Action Floating Pill */}
                      <div className="absolute bottom-3.5 right-3.5 rtl:right-auto rtl:left-3.5 z-10 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                        <div className="px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-bold shadow-lg flex items-center gap-1.5">
                          <span>{lang === 'ar' ? 'معاينة المشروع' : 'View Project'}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    </div>

                    {/* Card Content Information */}
                    <div className="p-6 flex flex-col justify-between flex-1 space-y-4">
                      <div>
                        {item.client && (
                          <div className="flex items-center gap-1.5 text-xs text-neutral-400 font-medium mb-1.5">
                            <Briefcase className="w-3 h-3 text-red-400 shrink-0" />
                            <span>{lang === 'ar' ? 'العميل:' : 'Client:'}</span>
                            <span className="text-neutral-200 font-semibold">{item.client}</span>
                          </div>
                        )}

                        <h3 className="text-lg sm:text-xl font-extrabold text-white group-hover:text-red-400 transition-colors line-clamp-1 leading-snug">
                          {item.title}
                        </h3>

                        {item.description && item.description.trim() !== '' && (
                          <p className="text-xs text-neutral-400 font-normal mt-2 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>

                      {/* Tags / Deliverables Preview */}
                      {(hasDeliverables || hasTags) && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {(item.tags || item.deliverables || [])
                            .slice(0, 3)
                            .map((tag, tIdx) => (
                              <span
                                key={tIdx}
                                className="px-2 py-0.5 rounded-md bg-neutral-950/80 border border-neutral-800 text-[10px] font-medium text-neutral-400"
                              >
                                #{tag}
                              </span>
                            ))}
                        </div>
                      )}

                      {/* Card Footer Bar */}
                      <div className="pt-3 border-t border-neutral-800/80 flex items-center justify-between text-xs">
                        <span className="font-bold text-red-500 group-hover:text-red-400 transition-colors flex items-center gap-1.5">
                          <span>{lang === 'ar' ? 'استعراض التفاصيل' : 'Explore Case Study'}</span>
                          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
                        </span>

                        {item.websiteUrl && (
                          <span className="flex items-center gap-1 text-emerald-400 text-[11px] font-medium">
                            <Globe className="w-3 h-3" />
                            <span>{lang === 'ar' ? 'موقع حي' : 'Live Demo'}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* ULTRA-PROFESSIONAL CINEMATIC PROJECT MODAL                                */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {activeModalItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 md:p-6 bg-black/90 backdrop-blur-xl overflow-hidden">
            {/* Backdrop click to dismiss */}
            <div
              className="absolute inset-0"
              onClick={() => setActiveModalItem(null)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="relative w-full max-w-4xl bg-neutral-950 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col z-10 my-auto"
            >
              {/* Modal Top Header Bar */}
              <div className="px-5 sm:px-7 py-3.5 bg-neutral-900/95 border-b border-neutral-800 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2.5 flex-wrap min-w-0">
                  <span className="px-3 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold tracking-wide flex items-center gap-1.5 shrink-0">
                    {getCategoryIcon(activeModalItem.category)}
                    <span>{getCategoryLabel(activeModalItem.category)}</span>
                  </span>

                  {activeModalItem.client && (
                    <span className="text-xs text-neutral-400 flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-neutral-950 border border-neutral-800 truncate">
                      <Briefcase className="w-3 h-3 text-neutral-500 shrink-0" />
                      <span className="text-neutral-400">{lang === 'ar' ? 'العميل:' : 'Client:'}</span>
                      <strong className="text-white font-medium truncate">{activeModalItem.client}</strong>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleShare(activeModalItem)}
                    className="h-9 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors cursor-pointer text-xs font-medium flex items-center gap-1.5 border border-neutral-700/60"
                    title={lang === 'ar' ? 'مشاركة المشروع' : 'Share Project'}
                  >
                    <Share2 className="w-3.5 h-3.5 text-neutral-400" />
                    <span>{copiedLink ? (lang === 'ar' ? 'تم النسخ!' : 'Copied!') : (lang === 'ar' ? 'مشاركة' : 'Share')}</span>
                  </button>

                  <button
                    onClick={() => setActiveModalItem(null)}
                    className="h-9 w-9 rounded-xl bg-neutral-800 hover:bg-red-600 text-neutral-300 hover:text-white transition-colors flex items-center justify-center cursor-pointer border border-neutral-700/60"
                    aria-label="Close modal"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Content Area */}
              <div className="overflow-y-auto custom-scrollbar flex-1 flex flex-col">
                {/* 1. MEDIA SHOWCASE CONTAINER */}
                {activeModalItem.category === 'Programming' && activeModalItem.websiteUrl ? (
                  /* Interactive Browser Showcase for Web Projects */
                  <div className="p-4 sm:p-6 bg-neutral-950 border-b border-neutral-800/80">
                    <div className="rounded-2xl border border-neutral-800 overflow-hidden bg-neutral-900 shadow-2xl">
                      {/* Browser Window Chrome */}
                      <div className="bg-neutral-950 px-4 py-2.5 flex items-center justify-between border-b border-neutral-800">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-red-500/80" />
                          <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                          <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                          <span className="text-[11px] text-neutral-400 font-mono ml-2 rtl:ml-0 rtl:mr-2 hidden sm:inline">
                            Live Interactive Preview
                          </span>
                        </div>
                        <a
                          href={activeModalItem.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                        >
                          <span>{lang === 'ar' ? 'زيارة الموقع الحي' : 'Visit Live Site'}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>

                      {/* Live Iframe Display */}
                      <div className="relative h-72 sm:h-[400px] w-full bg-neutral-950 overflow-hidden">
                        <iframe
                          src={activeModalItem.websiteUrl}
                          title={activeModalItem.title}
                          className="w-full h-full border-none"
                          sandbox="allow-scripts allow-same-origin"
                        />
                      </div>
                    </div>
                  </div>
                ) : activeModalItem.videoUrl ? (
                  /* Cinematic Video Player Showcase */
                  <div className="p-4 sm:p-6 bg-neutral-950 border-b border-neutral-800/80">
                    <div className="rounded-2xl border border-neutral-800 overflow-hidden bg-neutral-900 shadow-2xl relative aspect-video w-full bg-black max-h-[420px] mx-auto">
                      {parseVideoUrl(activeModalItem.videoUrl)?.type === 'iframe' ? (
                        <iframe
                          src={parseVideoUrl(activeModalItem.videoUrl)?.src}
                          title={activeModalItem.title}
                          className="w-full h-full border-none"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video
                          src={parseVideoUrl(activeModalItem.videoUrl)?.src}
                          controls
                          autoPlay
                          poster={activeModalItem.image}
                          className="w-full h-full object-contain"
                        />
                      )}
                    </div>
                  </div>
                ) : (
                  /* Pristine Studio Showcase for Graphic Design / Visual Assets */
                  <div className="relative w-full bg-neutral-900/50 border-b border-neutral-800/80 flex items-center justify-center p-4 sm:p-6 min-h-[260px] max-h-[380px] overflow-hidden group">
                    {/* High-res Image (Clean, perfectly contained, never cut off) */}
                    <img
                      src={activeModalItem.image}
                      alt={activeModalItem.title}
                      className="relative z-10 max-h-[340px] w-auto max-w-full object-contain rounded-xl shadow-xl transition-transform duration-300 group-hover:scale-[1.01]"
                    />

                    {/* Clean Floating Zoom Action */}
                    <button
                      onClick={() => setFullScreenImage(activeModalItem.image)}
                      className="absolute top-3 left-3 rtl:left-auto rtl:right-3 z-20 px-3 py-1.5 rounded-xl bg-neutral-950/90 hover:bg-neutral-800 border border-neutral-700/80 text-white text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md shadow-lg transition-all cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5 text-red-400" />
                      <span>{lang === 'ar' ? 'عرض بدقة كاملة' : 'Fullscreen HD'}</span>
                    </button>
                  </div>
                )}

                {/* 2. CASE STUDY DETAILS */}
                <div className="p-5 sm:p-7 space-y-5 flex-1">
                  {/* Title & Key Highlights */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-5 border-b border-neutral-800/80">
                    <div className="space-y-1">
                      <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                        {activeModalItem.title}
                      </h3>
                      {activeModalItem.client && (
                        <p className="text-xs text-neutral-400 flex items-center gap-1.5">
                          <span>{lang === 'ar' ? 'مشروع مخصص لصالح:' : 'Crafted for:'}</span>
                          <span className="text-neutral-200 font-semibold">{activeModalItem.client}</span>
                        </p>
                      )}
                    </div>

                    {/* Metric Highlight Box (if present) */}
                    {activeModalItem.metrics && activeModalItem.metrics.trim() !== '' && (
                      <div className="shrink-0 bg-red-950/40 border border-red-800/50 rounded-xl px-4 py-2 text-center sm:text-right rtl:sm:text-left">
                        <span className="block text-[10px] font-bold text-red-400 uppercase tracking-widest">
                          {lang === 'ar' ? 'النتيجة المحققة' : 'Key Result'}
                        </span>
                        <span className="text-base sm:text-lg font-extrabold text-white">
                          {activeModalItem.metrics}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Project Overview */}
                  {activeModalItem.description && activeModalItem.description.trim() !== '' && (
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{lang === 'ar' ? 'عن هذا المشروع' : 'Project Overview'}</span>
                      </h4>
                      <p className="text-neutral-300 text-xs sm:text-sm leading-relaxed font-light">
                        {activeModalItem.description}
                      </p>
                    </div>
                  )}

                  {/* Challenge & Solution Grid */}
                  {(activeModalItem.challenge || activeModalItem.solution) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {activeModalItem.challenge && (
                        <div className="p-3.5 rounded-xl bg-neutral-900/80 border border-neutral-800/80">
                          <h5 className="text-xs font-bold text-red-400 mb-1">
                            {lang === 'ar' ? 'التحدي والمتطلبات' : 'Challenge'}
                          </h5>
                          <p className="text-xs text-neutral-300 leading-relaxed font-light">
                            {activeModalItem.challenge}
                          </p>
                        </div>
                      )}
                      {activeModalItem.solution && (
                        <div className="p-3.5 rounded-xl bg-neutral-900/80 border border-neutral-800/80">
                          <h5 className="text-xs font-bold text-emerald-400 mb-1">
                            {lang === 'ar' ? 'الحل الإبداعي والهندسي' : 'Solution'}
                          </h5>
                          <p className="text-xs text-neutral-300 leading-relaxed font-light">
                            {activeModalItem.solution}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Deliverables & Tags Row */}
                  {((activeModalItem.deliverables && activeModalItem.deliverables.length > 0) ||
                    (activeModalItem.tags && activeModalItem.tags.length > 0)) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 border-t border-neutral-800/80">
                      {activeModalItem.deliverables && activeModalItem.deliverables.length > 0 && (
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-red-400 mb-2 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-red-400" />
                            <span>{lang === 'ar' ? 'المخرجات المنجزة' : 'Deliverables'}</span>
                          </h4>
                          <ul className="space-y-1.5 text-xs text-neutral-300">
                            {activeModalItem.deliverables.map((deliv, idx) => (
                              <li key={idx} className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                                <span>{deliv}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {activeModalItem.tags && activeModalItem.tags.length > 0 && (
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2 flex items-center gap-1.5">
                            <Tag className="w-3.5 h-3.5 text-red-400" />
                            <span>{lang === 'ar' ? 'الوسوم والتقنيات' : 'Tags & Tech'}</span>
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {activeModalItem.tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2.5 py-0.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 text-xs font-mono"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* 3. CLEAN PROFESSIONAL FOOTER */}
              <div className="px-5 sm:px-7 py-3 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between gap-4 shrink-0">
                <div className="text-xs text-neutral-400 hidden sm:block font-medium">
                  {lang === 'ar'
                    ? 'Launch All Online • وكالة متكاملة للحلول الرقمية والإبداعية'
                    : 'Launch All Online • Integrated Digital & Creative Agency'}
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                  {activeModalItem.websiteUrl && (
                    <a
                      href={activeModalItem.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors border border-neutral-800 cursor-pointer"
                    >
                      <span>{lang === 'ar' ? 'زيارة الموقع' : 'Live Website'}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-neutral-400" />
                    </a>
                  )}

                  <button
                    onClick={() => setActiveModalItem(null)}
                    className="px-4 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white font-semibold text-xs transition-colors border border-neutral-800 cursor-pointer"
                  >
                    {lang === 'ar' ? 'إغلاق' : 'Close'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Full Screen Image Lightbox */}
      <AnimatePresence>
        {fullScreenImage && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/95 backdrop-blur-2xl">
            <button
              onClick={() => setFullScreenImage(null)}
              className="absolute top-6 right-6 p-3 rounded-full bg-neutral-900 text-white hover:bg-red-600 transition-colors cursor-pointer border border-neutral-800 z-50"
              aria-label="Close Fullscreen"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={fullScreenImage}
              alt="High resolution preview"
              className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl"
            />
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
