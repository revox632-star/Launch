import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'ar' | 'en';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: string) => string;
  isRtl: boolean;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Nav
    'nav.services': 'Services',
    'nav.portfolio': 'Showcase',
    'nav.reviews': 'Testimonials',
    'nav.about': 'Why Us',
    'nav.contact': 'Contact Us',
    'nav.signIn': 'Sign In',
    'nav.adminDashboard': 'Dashboard',
    'nav.myAccount': 'My Account',
    'nav.signOut': 'Sign Out',
    'nav.admin': 'Admin Portal',
    'nav.startNow': 'START NOW',
    'nav.consultation': 'BOOK CONSULTATION',

    // Hero
    'hero.badge': 'ALL ONLINE BUSINESS SERVICES IN ONE PLACE',
    'hero.title': 'ALL ONLINE BUSINESS SERVICES',
    'hero.highlight': 'IN ONE PLACE',
    'hero.subtitle': 'We help you start your own company and achieve excellent results with custom strategy and dedicated execution.',
    'hero.ctaStart': 'START NOW',
    'hero.ctaConsult': 'BOOK CONSULTATION',
    'hero.whyTitle': 'Why Launch?',
    'hero.whyDesc': 'We create a customized plan for you using our available services and a dedicated team to help you achieve your goal.',
    'hero.stat1.val': '250+',
    'hero.stat1.label': 'Projects Completed',
    'hero.stat2.val': '120+',
    'hero.stat2.label': 'Happy Clients',
    'hero.stat3.val': '99%',
    'hero.stat3.label': 'Satisfaction Rate',

    // Services
    'services.badge': 'OUR CORE EXPERTISE',
    'services.title': 'Full-Service Digital Solutions',
    'services.subtitle': 'From brand identity & video creation to custom AI agents and full-stack software development.',
    'services.graphicDesign': 'Graphic Design',
    'services.videoEditing': 'Video Editing',
    'services.ai': 'Artificial Intelligence',
    'services.programming': 'Programming & Web',
    'services.mediaBuying': 'Media Buying & Ads',
    'services.futureServices': 'Future & Custom Solutions',
    'services.requestBtn': 'Request Service',

    // Portfolio
    'portfolio.badge': 'OUR WORK SHOWCASE',
    'portfolio.title': 'Featured Client Projects',
    'portfolio.subtitle': 'Explore our latest creative designs, high-converting video edits, AI integrations, and custom web applications.',
    'portfolio.all': 'All Works',
    'portfolio.viewWebsite': 'Visit Live Site',
    'portfolio.watchVideo': 'Watch Video Preview',

    // Reviews
    'reviews.badge': 'CLIENT TESTIMONIALS',
    'reviews.title': 'Trusted by 120+ Businesses',
    'reviews.subtitle': 'See how our design, media, and tech solutions drive growth for founders worldwide.',

    // Contact & Modal
    'modal.startNowTitle': 'Launch Your Next Project',
    'modal.startNowSubtitle': 'Fill out your requirements below to receive a custom proposal within 2 hours.',
    'modal.consultTitle': 'Book a Free Strategic Consultation',
    'modal.consultSubtitle': 'Schedule a 1-on-1 call with our agency leads to analyze your business needs.',
    'modal.fullName': 'Full Name',
    'modal.email': 'Email Address',
    'modal.phone': 'Phone / WhatsApp Number',
    'modal.company': 'Company / Brand Name',
    'modal.selectServices': 'Select Required Services',
    'modal.budget': 'Estimated Budget',
    'modal.timeline': 'Target Timeline',
    'modal.notes': 'Project Details & Goals',
    'modal.submit': 'Submit Project Request',
    'modal.submitting': 'Submitting Request...',
    'modal.successTitle': 'Request Received Successfully!',
    'modal.successDesc': 'Thank you! Our account manager will contact you on WhatsApp or Email shortly.',

    // Footer
    'footer.tagline': 'All Your Online Business Services, In One Place.',
    'footer.quickLinks': 'Quick Links',
    'footer.contactUs': 'Contact Information',
    'footer.social': 'Connect With Us',
    'footer.rights': 'All rights reserved.',
    'footer.adminLink': 'Admin Portal',

    // Admin Bar & Search
    'admin.portal': 'Admin Control Center',
    'admin.search': 'Search leads, clients, projects...',
  },
  ar: {
    // Nav
    'nav.services': 'خدماتنا',
    'nav.portfolio': 'أعمالنا',
    'nav.reviews': 'آراء العملاء',
    'nav.about': 'لماذا نحن',
    'nav.contact': 'اتصل بنا',
    'nav.signIn': 'تسجيل الدخول',
    'nav.adminDashboard': 'لوحة التحكم',
    'nav.myAccount': 'حسابي',
    'nav.signOut': 'تسجيل الخروج',
    'nav.admin': 'لوحة التحكم',
    'nav.startNow': 'ابدأ الآن',
    'nav.consultation': 'حجز استشارة',

    // Hero
    'hero.badge': 'جميع خدمات الأعمال عبر الإنترنت في مكان واحد',
    'hero.title': 'جميع خدمات الأعمال عبر الإنترنت',
    'hero.highlight': 'في مكان واحد',
    'hero.subtitle': 'نساعدك على تأسيس وتطوير شركتك الخاصة وتحقيق نتائج استثنائية من خلال خطط مخصصة وفريق احترافي.',
    'hero.ctaStart': 'ابدأ الآن',
    'hero.ctaConsult': 'حجز استشارة',
    'hero.whyTitle': 'لماذا تختار Launch؟',
    'hero.whyDesc': 'نبتكر لك خطة عمل مخصصة باستخدام تنوع خدماتنا وفريقنا المتخصص لمساعدتك في الوصول إلى هدفك بسرعة وكفاءة.',
    'hero.stat1.val': '+250',
    'hero.stat1.label': 'مشروع مكتمل',
    'hero.stat2.val': '+120',
    'hero.stat2.label': 'عميل سعيد',
    'hero.stat3.val': '99%',
    'hero.stat3.label': 'نسبة رضا العملاء',

    // Services
    'services.badge': 'خبراتنا المتخصصة',
    'services.title': 'حلول رقمية متكاملة لنمو أعمالك',
    'services.subtitle': 'من الهويات البصرية والمونتاج إلى الذكاء الاصطناعي والبرمجيات الخاصة وإدارة الحملات الإعلانية.',
    'services.graphicDesign': 'التصميم الجرافيكي',
    'services.videoEditing': 'المونتاج وصناعة الفيديو',
    'services.ai': 'الذكاء الاصطناعي',
    'services.programming': 'البرمجة وتطوير المواقع',
    'services.mediaBuying': 'الإعلانات والـ Media Buying',
    'services.futureServices': 'خدمات المستقبل والحلول المخصصة',
    'services.requestBtn': 'طلب الخدمة',

    // Portfolio
    'portfolio.badge': 'معرض أعمالنا',
    'portfolio.title': 'نماذج من مشاريع عملاءنا',
    'portfolio.subtitle': 'استعرض أحدث تصاميمنا البصرية، فيديوهات المونتاج الاحترافية، وتطبيقات المواقع والذكاء الاصطناعي.',
    'portfolio.all': 'جميع الأعمال',
    'portfolio.viewWebsite': 'زيارة الموقع المباشر',
    'portfolio.watchVideo': 'شاهد معاينة الفيديو',

    // Reviews
    'reviews.badge': 'شهادات العملاء',
    'reviews.title': 'محط ثقة أكثر من 120 شركة وعلامة تجارية',
    'reviews.subtitle': 'اكتشف كيف ساهمت خدماتنا في زيادة المبيعات ونمو أعمال شركائنا.',

    // Contact & Modal
    'modal.startNowTitle': 'ابدأ مشروعك القادم معنا',
    'modal.startNowSubtitle': 'أدخل تفاصيل مشروعك للحصول على عرض سعر مخصص خلال ساعتين.',
    'modal.consultTitle': 'احجز استشارة استراتيجية مجانية',
    'modal.consultSubtitle': 'تحدث مباشرة مع خبراء وكالتنا لمناقشة احتياجات أداء عملك.',
    'modal.fullName': 'الاسم بالكامل',
    'modal.email': 'البريد الإلكتروني',
    'modal.phone': 'رقم الهاتف / الواتساب',
    'modal.company': 'اسم الشركة أو العلامة التجارية',
    'modal.selectServices': 'حدد الخدمات المطلوبة',
    'modal.budget': 'الميزانية التقديرية',
    'modal.timeline': 'المدة الزمنية المتوقعة',
    'modal.notes': 'تفاصيل وأهداف المشروع',
    'modal.submit': 'إرسال طلب المشروع',
    'modal.submitting': 'جاري إرسال الطلب...',
    'modal.successTitle': 'تم استلام طلبك بنجاح!',
    'modal.successDesc': 'شكراً لك! سيتواصل معك مسؤول حسابك عبر الواتساب أو البريد الإلكتروني في أقرب وقت.',

    // Footer
    'footer.tagline': 'جميع خدمات الأعمال عبر الإنترنت، في مكان واحد.',
    'footer.quickLinks': 'روابط سريعة',
    'footer.contactUs': 'معلومات التواصل',
    'footer.social': 'تابعنا على منصات التواصل',
    'footer.rights': 'جميع الحقوق محفوظة.',
    'footer.adminLink': 'لوحة التحكم',

    // Admin Bar & Search
    'admin.portal': 'لوحة التحكم والإدارة',
    'admin.search': 'بحث في العملاء والمشاريع والطلبات...',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('launch_agency_lang');
    return (saved === 'ar' || saved === 'en') ? saved : 'ar'; // Default to Arabic as requested
  });

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('launch_agency_lang', newLang);
  };

  const toggleLang = () => {
    setLang(lang === 'ar' ? 'en' : 'ar');
  };

  const isRtl = lang === 'ar';

  useEffect(() => {
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang, isRtl]);

  const t = (key: string): string => {
    return translations[lang]?.[key] || translations['en']?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t, isRtl }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
