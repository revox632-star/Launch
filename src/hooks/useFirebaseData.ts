import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  db,
  auth,
  collection,
  onSnapshot,
  getDocs,
  setDoc,
  doc,
  deleteDoc,
  updateDoc,
  serverTimestamp,
} from '../lib/firebase';
import { ServiceCardData } from '../components/ServiceGrid';
import { PortfolioItem, ReviewItem, ClientItem, AgencyProject, AuditLogItem, PartnerItem, UserProfile, SEOConfig } from '../types';
import { sanitizeInput, isValidEmail, safeTruncate } from '../lib/security';
import { compressImage } from '../lib/imageUtils';

export type { PartnerItem, UserProfile, SEOConfig };

export interface LeadSubmission {
  id: string;
  type: 'project_request' | 'consultation_booking';
  name: string;
  email: string;
  phone: string;
  company?: string;
  services?: string[];
  businessGoal?: string;
  timeline?: string;
  budget?: string;
  topic?: string;
  date?: string;
  timeSlot?: string;
  notes?: string;
  internalNotes?: string;
  assignedTo?: string;
  status: 'new' | 'contacted' | 'proposal' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: any;
}

export interface TeamMember {
  id: string;
  name: string;
  emailOrUser: string;
  role: 'admin' | 'editor' | 'leads_manager' | 'viewer';
  permissions: string[];
  status: 'active' | 'inactive';
  createdAt?: any;
}

export interface SiteSettings {
  agencyName?: string;
  agencyTagline?: string;
  logoUrl?: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  heroBadgeText?: string;
  heroCtaText?: string;
  heroCtaSecondaryText?: string;
  whyUsHeadline: string;
  whyUsDescription: string;
  whyUsFeature1?: string;
  whyUsFeature2?: string;
  whyUsFeature3?: string;
  statProjects?: string;
  statClients?: string;
  statYears?: string;
  statSatisfaction?: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  youtubeUrl?: string;
  whatsappUrl?: string;
  telegramUrl?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  // Footer & Developer Customization
  developerName?: string;
  developerUrl?: string;
  developerText?: string;
  developerTextAr?: string;
  showDeveloperCredit?: boolean;
  footerAboutText?: string;
  footerCopyrightText?: string;
}

const defaultServices: ServiceCardData[] = [
  {
    id: 'graphic-design',
    title: 'Graphic Design',
    category: 'Design & Visual Identity',
    description:
      'Designing professional posters to boost your reach and connect with target customers, as well as creating a complete visual identity for your brand.',
    iconName: 'Palette',
  },
  {
    id: 'video-editing',
    title: 'Video Editing',
    category: 'Video & Animation',
    description:
      'Top-tier styles tailored to your brand and strategy, designed to help boost your sales and engage your digital audience.',
    iconName: 'Video',
  },
  {
    id: 'ai-solutions',
    title: 'Artificial Intelligence - Ai',
    category: 'AI Video & Tech',
    description:
      'Create AI-generated videos—eliminating the need for cameras, on-camera talent, or high production costs—as well as animated films and interior design concepts.',
    iconName: 'Cpu',
  },
  {
    id: 'programming',
    title: 'Programming',
    category: 'Web & Mobile Apps',
    description:
      'Developing high-performance websites and applications to help your brand present a professional digital presence.',
    iconName: 'Code2',
  },
  {
    id: 'media-buying',
    title: 'Media Buying',
    category: 'Ads & Growth',
    description:
      'The process of purchasing advertising space and airtime across various platforms to maximize reach and drive conversions efficiently.',
    iconName: 'Megaphone',
  },
  {
    id: 'future-services',
    title: 'Future Services',
    category: 'Custom Solutions',
    description:
      'Custom tailored solutions from offerings as new business needs arise, ensuring your brand stays ahead of digital trends.',
    iconName: 'Layers',
  },
];

const defaultShowcase: PortfolioItem[] = [
  {
    id: 'work-mada-taalom',
    title: 'مدى للتعلم | Mada Ll Taalom',
    category: 'Graphic Design',
    client: 'Mada Ll Taalom Education',
    image: '/showcase/mada_taalom_logo_1787245629396.jpg',
    metrics: 'Brand Identity',
    description:
      'تصميم هوية بصرية متكاملة وشعار لمنصة مدى للتعلم بالدمج بين العناصر الرقمية والخط العربي الراقي.',
    tags: ['شعار', 'هوية بصرية', 'Brand Identity', 'Logo Design'],
    deliverables: ['دليل الهوية الكامل', 'ملفات الفيكتور الأصلية', 'أدوات السوشيال ميديا'],
  },
  {
    id: 'work-atheera-abaya',
    title: 'أثيرة | Atheera Abaya',
    category: 'Graphic Design',
    client: 'Atheera Luxury Abayas',
    image: '/showcase/atheera_abaya_logo_1787245641872.jpg',
    metrics: 'Luxury Emblem',
    description:
      'شعار كاليجرافي وتصميم هوية تجارية فاخرة لعلامة أثيرة للعبايات والأزياء الراقية.',
    tags: ['كاليجرافي', 'أزياء فاخرة', 'Calligraphy', 'Luxury Brand'],
    deliverables: ['رمز الشعار الدائري', 'تصاميم التغليف والليبل', 'هوية المطبوعات'],
  },
  {
    id: 'work-arslan',
    title: 'أرسلان | Arslan Brand Typography',
    category: 'Graphic Design',
    client: 'Arslan Studio',
    image: '/showcase/arslan_typography_1787245654340.jpg',
    metrics: 'Custom Typography',
    description:
      'تصميم تايبوجرافي وهوية عربية أصيلة لعلامة أرسلان تمزج بين الأصالة والحداثة.',
    tags: ['تايبوجرافي', 'خط عربي', 'Typography', 'Minimalist'],
    deliverables: ['مخطوطة الشعار', 'خطوط الهوية', 'أوراق المراسلات الرسمية'],
  },
  {
    id: 'work-waqar',
    title: 'وقار | Waqar Luxury',
    category: 'Graphic Design',
    client: 'Waqar Perfumes & Fashion',
    image: '/showcase/waqar_luxury_logo_1787245667487.jpg',
    metrics: 'Premium Identity',
    description:
      'شعار كاليجرافي انسيابي وهوية ملكية على خلفية من الحرير الأسود لعلامة وقار.',
    tags: ['تصميم شعارات', 'كاليجرافي', 'Branding', 'Black Satin'],
    deliverables: ['شعار وقار الذهبي والفضي', 'تصميم علب المنتجات', 'موشن جرافيك للشعار'],
  },
  {
    id: 'work-buona-coffee',
    title: 'بونا كوفي | Buona Premium Coffee Roasters',
    category: 'Graphic Design',
    client: 'Buona Roastery',
    image: '/showcase/buona_coffee_logo_1787245687253.jpg',
    metrics: 'Specialty Coffee',
    description:
      'تصميم ختم وهوية محمصة بونا للقهوة المختصة مستوحى من حبات البن العضوية وأوراق الشجر.',
    tags: ['محامص قهوة', 'تغليف', 'Coffee Branding', 'Packaging'],
    deliverables: ['شعار المحمصة الدائري', 'تصميم أكياس البن', 'أكواب ومطبوعات الكافيه'],
  },
  {
    id: 'work-balance-protein',
    title: 'بالانس | Balance Protein Crackers',
    category: 'Graphic Design',
    client: 'Balance Egypt',
    image: '/showcase/balance_protein_ad_1787245699657.jpg',
    metrics: '+350% Reach',
    description:
      'تصميم إعلاني سوشيال ميديا وبوسترات تسويقية لعبوات مقرمشات بالانس البروتينية بنكهة الليمون.',
    tags: ['سوشيال ميديا', 'تصميم إعلاني', 'Social Media Ads', 'FMCG'],
    deliverables: ['بوسترات إعلانية للحملة', 'تعديل وتجسيد العبوات 3D', 'بانرات متاجر إلكترونية'],
  },
  {
    id: 'work-nivea',
    title: 'نيفيا | NIVEA Body Lotion Campaign',
    category: 'Graphic Design',
    client: 'NIVEA Skin Care',
    image: '/showcase/nivea_lotion_ad_1787245713109.jpg',
    metrics: 'Campaign Visual',
    description:
      'حملة إعلانية بصرية لوشن نيفيا المرطب مع تايبوجرافي ثلاثي الأبعاد مستوحى من قوام الكريم الناعم.',
    tags: ['حملات إعلانية', 'فوتومانيبوليشن', 'Photo Manipulation', 'Beauty Ad'],
    deliverables: ['بوستر الحملة الرئيسي', 'سلسلة تصاميم ستوري وريلز', 'تصاميم نقاط البيع'],
  },
  {
    id: 'work-vitrac',
    title: 'فيتراك | Vitrac Creamy Jam',
    category: 'Graphic Design',
    client: 'Vitrac Egypt',
    image: '/showcase/vitrac_jam_ad_1787245726507.jpg',
    metrics: 'Creative Ad Design',
    description:
      'تصميم إعلاني دافئ لمربى فيتراك الفراولة يبرز المشهد الصباحي وأهمية المنتج على مائدة الإفطار.',
    tags: ['سوشيال ميديا', 'إعلانات طعام', 'Food Ads', 'Commercial'],
    deliverables: ['تصاميم الحملة الرقمية', 'ماتيريال مطبوعات السوبرماركت', 'أصول النشر الإعلاني'],
  },
  {
    id: 'work-cetaphil-baby',
    title: 'سيتافيل بيبي | Cetaphil Baby Daily Lotion',
    category: 'Graphic Design',
    client: 'Cetaphil Skincare',
    image: '/showcase/cetaphil_baby_ad_1787245742953.jpg',
    metrics: 'Creative Composition',
    description:
      'تصميم إعلاني لطيف ومنعش لحملة نعومة دائمة وأمان دائم لوشن سيتافيل للأطفال.',
    tags: ['تصميم منتجات', 'فوتومانيبوليشن', 'Baby Skincare', 'Visual Manipulation'],
    deliverables: ['بوستر الإعلان الرقمي', 'تصاميم منصات التجارة الإلكترونية', 'لافتات الصيدليات'],
  },
  {
    id: 'work-juhayna-ramadan',
    title: 'جهينة | Juhayna Ramadan Campaign',
    category: 'Graphic Design',
    client: 'Juhayna Egypt',
    image: '/showcase/juhayna_ramadan_ad_1787245756229.jpg',
    metrics: 'Viral Ramadan Hit',
    description:
      'حملة سحورك يكمل بزبادي جهينة بأسلوب كرتوني فلكلوري يجسد عبوات الزبادي كمسحراتي في ليالي رمضان.',
    tags: ['حملات رمضان', 'تصميم شخصيات', 'Ramadan Campaign', 'Character Art'],
    deliverables: ['البوستر الإعلاني الشامل', 'تصاميم لوحات الشوارع', 'سلسلة منشورات السوشيال ميديا'],
  },
  {
    id: 'work-corona-chocolate',
    title: 'كورونا | Corona Chocolate Story',
    category: 'Graphic Design',
    client: 'Corona Confectionery',
    image: '/showcase/corona_chocolate_ad_1787245769891.jpg',
    metrics: 'Emotional Storytelling',
    description:
      'تصميم إعلاني عاطفي لشوكولاتة كورونا طعم اتولد جوانا يوثق لحظات الطفولة والدفء العائلي.',
    tags: ['تصميم إعلاني', 'شوكولاتة', 'FMCG Poster', 'Creative Direction'],
    deliverables: ['بوستر الحملة الإعلانية', 'تصاميم إعلانات الطرق', 'قوالب السوشيال ميديا'],
  },
  {
    id: 'work-jetour-t2',
    title: 'جيتور | Jetour T2 Glacial Towing',
    category: 'Graphic Design',
    client: 'Jetour Automotive',
    image: '/showcase/jetour_iceberg_ad_1787245782392.jpg',
    metrics: 'Automotive Visual FX',
    description:
      'دمج وتصميم فوتومانيبوليشن فائق الدقة لسيارة جيتور T2 تسحب سفينة كاسحة جليد ضخمة في القطب الشمالي.',
    tags: ['فوتومانيبوليشن', 'إعلانات سيارات', 'Automotive Ads', 'Photo Manipulation'],
    deliverables: ['بوستر بجودة 8K', 'إعلانات بيلبورد الشوارع', 'أصول الحملة الإعلانية الرقمية'],
  },
  {
    id: 'work-super-soda',
    title: 'سوبر صودا | Super Soda Arctic Refreshment',
    category: 'Graphic Design',
    client: 'Super Soda Beverages',
    image: '/showcase/supersoda_penguin_ad_1787245798889.jpg',
    metrics: '3D Character & Ad',
    description:
      'تصميم إعلاني مرح لمشروب سوبر صودا كولا في قمة جليدية مع شخصية البطريق الذكي يلتقط سيلفي.',
    tags: ['تصميم ثلاثي الأبعاد', 'إعلانات مشروبات', 'Beverage Ad', 'Character Design'],
    deliverables: ['بوستر المنتج الرئيسي', 'تصميم شخصية البطريق', 'بانرات رقمية تفاعلية'],
  },
  {
    id: 'work-bateel-dates',
    title: 'بتيل | Bateel Luxury Dates Heritage',
    category: 'Graphic Design',
    client: 'Bateel International',
    image: '/showcase/bateel_dates_ad_1787245809338.jpg',
    metrics: 'Heritage Luxury',
    description:
      'تصميم بصري أسطوري لتمور بتيل الفاخرة يجسد حبة التمر كصرح أثري شامخ في قلب صحراء الأصالة.',
    tags: ['تصميم سينمائي', 'هوية فاخرة', 'Luxury Heritage', 'Cinematic Visual'],
    deliverables: ['بوستر الحملة السينمائي', 'كتالوج المنتجات الفاخرة', 'تصاميم أجنحة المعارض'],
  },
  {
    id: 'work-kelloggs-noodles',
    title: 'كيلوجز | Kellogg\'s Instant Noodles',
    category: 'Graphic Design',
    client: 'Kellogg\'s Egypt',
    image: '/showcase/kelloggs_noodles_ad_1787245820521.jpg',
    metrics: 'Creative FMCG',
    description:
      'تصميم إعلاني فانتازي كوميدي نودلز ملهاش كتالوج يجمع بين إنسان العصر الحجري والشباب المعاصر.',
    tags: ['سوشيال ميديا', 'فوتومانيبوليشن', 'Fun FMCG', 'Concept Art'],
    deliverables: ['بوستر الحملة الإعلاني', 'بانرات تيك توك وإنستجرام', 'تصاميم العروض الترويجية'],
  },
  {
    id: 'work-healthy-tasty',
    title: 'هيلثي آند تيستي | Healthy & Tasty Spread',
    category: 'Graphic Design',
    client: 'Healthy & Tasty Foods',
    image: '/showcase/healthy_tasty_spread_1787245833446.jpg',
    metrics: '+400% Engagement',
    description:
      'تصميم إعلاني مبهر لشوكولاتة هيلثي آند تيستي القابلة للدهن يبرز انسيابية الشوكولاتة وسعادة العائلة.',
    tags: ['إعلانات طعام', 'سوشيال ميديا', 'Chocolate Spread', 'Commercial Art'],
    deliverables: ['بوستر السوشيال ميديا الرئيسي', 'تصميم قوالب الحملة', 'إعلانات فيسبوك وإنستجرام'],
  },
  {
    id: 'work-fresh-ac',
    title: 'فريش | Fresh AC Polar Chill',
    category: 'Graphic Design',
    client: 'Fresh Electric Appliances',
    image: '/showcase/fresh_ac_ad_1787245852046.jpg',
    metrics: 'Surreal Concept Ad',
    description:
      'تصميم إعلاني سريالي لتكييفات فريش برودة بلا حدود يجمع بين الشاطئ الحار والدب القطبي المستمتع بالبرودة.',
    tags: ['سريالي', 'فوتومانيبوليشن', 'Home Appliances', 'Surreal Ads'],
    deliverables: ['بوستر الحملة الصيفية', 'إعلانات الشوارع والكباري', 'تصاميم مواقع التواصل'],
  },
  {
    id: 'work-tiger-chips',
    title: 'تايجر | Tiger Chips Winter Snowboard',
    category: 'Graphic Design',
    client: 'Egypt Foods Group',
    image: '/showcase/tiger_chips_ad_1787245864563.jpg',
    metrics: 'High Energy Action',
    description:
      'تصميم إعلاني حماسي لشيبسي تايجر ولعها في كل مكان مع التزلج على حبة بطاطس عملاقة فوق الجليد.',
    tags: ['إعلانات شبابية', 'فوتومانيبوليشن', 'Action Ads', 'Snack Branding'],
    deliverables: ['بوسترات الحملة الترويجية', 'تصاميم مسابقات السوشيال ميديا', 'إعلانات المتاجر'],
  },
  {
    id: 'work-vpina-colada',
    title: 'في بينا كولادا | V! Pina Colada Summer',
    category: 'Graphic Design',
    client: 'V! Sparkling Drinks',
    image: '/showcase/vpina_colada_ad_1787245877230.jpg',
    metrics: 'Summer Vibe Design',
    description:
      'تصميم إعلاني علوي منعش لمشروب V! بينا كولادا على رمال الشاطئ الذهبية وأجواء الصيف الاستوائية.',
    tags: ['تصوير إعلاني', 'مشروبات صيفية', 'Summer Campaign', 'Flat Lay Design'],
    deliverables: ['بوستر الحملة الشاطئية', 'ماتيريال كافيهات الساحل', 'ستوريات وبوستات الحملة'],
  },
  {
    id: 'work-afia-oil',
    title: 'عافية | Afia Cooking Oil Superhero',
    category: 'Graphic Design',
    client: 'Savola Foods / Afia',
    image: '/showcase/afia_oil_ad_1787245890579.jpg',
    metrics: 'Hero Product Concept',
    description:
      'حملة إعلانية بطلة كل أكلة لزيت عافية بتجسيد عبوة الزيت كبطل خارق ينقذ المطبخ بلمسة سحرية.',
    tags: ['حملات إعلانية', 'فوتومانيبوليشن', 'FMCG Hero', 'Creative Concept'],
    deliverables: ['بوستر الحملة التلفزيونية والرقمية', 'تصاميم إعلانات السوشيال', 'أغلفة مجلات الطبخ'],
  },
  {
    id: 'work-spiro-spathis',
    title: 'سبيرو سباتس | Spiro Spathis Summer Splash',
    category: 'Graphic Design',
    client: 'Spiro Spathis Egypt',
    image: '/showcase/spiro_spathis_ad_1787245908749.jpg',
    metrics: 'Viral National Campaign',
    description:
      'تصميم إعلاني صيفي مبهر لعبوة سبيرو سباتس العنب الأيقونية وسط أمواج البحر وتناثر المشروب الفوار.',
    tags: ['سبيرو سباتس', 'إعلانات صيفية', 'Liquid Splash', 'Iconic Egyptian Brand'],
    deliverables: ['بوستر الإعلان الرسمي', 'لوحات الطرق الإعلانية بيلبورد', 'حملة السوشيال ميديا التفاعلية'],
  },
  {
    id: 'work-elmaleka',
    title: 'الملكة | El Maleka Royal Pasta',
    category: 'Graphic Design',
    client: 'El Maleka Foods',
    image: '/showcase/elmaleka_pasta_ad_1787245920976.jpg',
    metrics: 'Royal Brand Heritage',
    description:
      'تصميم إعلاني ملكي مكرونة الملكة دائماً للملكة يجسد ست البيت كملكة متوجة في مملكتها الخاصة.',
    tags: ['إعلانات أغذية', 'تصميم ملكي', 'Royal Heritage', 'Food Advertising'],
    deliverables: ['بوستر الحملة الإعلانية', 'تصاميم إعلانات السوبرماركت', 'حملة فيسبوك وإنستجرام'],
  },
];

const currentShowcaseIds = new Set(defaultShowcase.map((item) => item.id));

const defaultReviews: ReviewItem[] = [
  {
    id: 'rev-1',
    name: 'Sarah Jenkins',
    role: 'Marketing Director',
    company: 'Veloce Digital',
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    comment:
      'Launch transformed our entire brand identity in 2 weeks. The graphic posters and AI video concept were beyond anything we expected. Exceptional speed and precision!',
    serviceUsed: 'Graphic Design & AI Video',
  },
  {
    id: 'rev-2',
    name: 'Marcus Vance',
    role: 'CEO & Founder',
    company: 'HyperScale AI',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    comment:
      'The video editing team created high-converting ad reels that doubled our click-through rate in under 7 days. They understand modern visual hooks better than anyone.',
    serviceUsed: 'Video Editing & Media Buying',
  },
  {
    id: 'rev-3',
    name: 'Elena Rostova',
    role: 'Head of Product',
    company: 'FinFlow Inc',
    avatar:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    comment:
      'Our custom React web app was delivered ahead of schedule with flawless code quality and ultra-responsive layout. Truly an all-in-one execution powerhouse.',
    serviceUsed: 'Programming & Web Dev',
  },
  {
    id: 'rev-4',
    name: 'David Chen',
    role: 'E-Commerce Manager',
    company: 'Aura Lifestyle',
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    comment:
      'Media buying with Launch achieved a 6.5x ROAS for our holiday catalog release. The transparency and daily reports kept us confident throughout the campaign.',
    serviceUsed: 'Media Buying & Ads',
  },
  {
    id: 'rev-5',
    name: 'Chloe Bennett',
    role: 'Creative Lead',
    company: 'Nova Media',
    avatar:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    comment:
      'Booking a consultation with Launch was the best decision for our rebranding journey. Their team listened closely and built a comprehensive growth roadmap.',
    serviceUsed: 'Consultation & AI Solutions',
  },
];

const defaultPartners: PartnerItem[] = [
  {
    id: 'part-1',
    name: 'Apex Global',
    tier: 'Enterprise Partner',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg',
    websiteUrl: 'https://apexmedia.io',
  },
  {
    id: 'part-2',
    name: 'Synthetix AI',
    tier: 'AI Innovation',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg',
    websiteUrl: 'https://synthetix.ai',
  },
  {
    id: 'part-3',
    name: 'Veloce Digital',
    tier: 'Growth Brand',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/slack/slack-original.svg',
    websiteUrl: 'https://velocedigital.com',
  },
  {
    id: 'part-4',
    name: 'Aetheria Creative',
    tier: 'Creative Suite',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/apple/apple-original.svg',
    websiteUrl: 'https://aetheriastudio.co',
  },
  {
    id: 'part-5',
    name: 'PayPulse FinTech',
    tier: 'FinTech Solution',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg',
    websiteUrl: 'https://paypulse.global',
  },
  {
    id: 'part-6',
    name: 'Quantum Cloud',
    tier: 'Cloud & Tech',
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original-wordmark.svg',
    websiteUrl: 'https://quantumnexus.io',
  },
];

const defaultTeamMembers: TeamMember[] = [
  {
    id: 'primary-admin',
    name: 'Primary Administrator',
    emailOrUser: 'pixelblaze77@gmail.com',
    role: 'admin',
    permissions: ['all_access', 'manage_team', 'manage_services', 'manage_leads', 'manage_settings'],
    status: 'active',
  },
];

const defaultSettings: SiteSettings = {
  agencyName: 'LAUNCH',
  agencyTagline: 'ALL ONLINE BUSINESS SERVICES',
  logoUrl: '',
  heroTitle: 'ALL ONLINE BUSINESS SERVICES',
  heroHighlight: 'IN ONE PLACE',
  heroSubtitle: 'We help you start your own company and achieve excellent results.',
  heroBadgeText: '2026 OFFICIAL LAUNCH • ALL SERVICES READY',
  heroCtaText: 'START NOW',
  heroCtaSecondaryText: 'BOOK CONSULTATION',
  whyUsHeadline: 'Why Launch?',
  whyUsDescription:
    'We create a customized plan for you using our available services and a dedicated team to help you achieve your goal.',
  whyUsFeature1: 'Fast Turnaround',
  whyUsFeature2: 'Dedicated Experts',
  whyUsFeature3: 'All-In-One Execution',
  statProjects: '250+',
  statClients: '120+',
  statYears: '8+',
  statSatisfaction: '99%',
  contactEmail: 'contact@launch.com',
  contactPhone: '+1 (800) 555-LAUNCH',
  contactAddress: 'Global Digital Agency • Cairo / Dubai / Worldwide',
  facebookUrl: 'https://facebook.com',
  instagramUrl: 'https://instagram.com',
  tiktokUrl: 'https://tiktok.com',
  youtubeUrl: 'https://youtube.com',
  whatsappUrl: 'https://wa.me/18005555286',
  telegramUrl: 'https://t.me/launch_agency',
  linkedinUrl: 'https://linkedin.com',
  twitterUrl: 'https://x.com',
  developerName: 'revox',
  developerUrl: 'https://revox.dev',
  developerText: 'Designed & Developed by',
  developerTextAr: 'تم التصميم والتطوير بواسطة',
  showDeveloperCredit: true,
  footerAboutText: 'All Online Business Services in one integrated digital ecosystem.',
  footerCopyrightText: 'LAUNCH Agency. All Rights Reserved.',
};

export function useFirebaseData() {
  const [services, setServices] = useState<ServiceCardData[]>(defaultServices);
  const [showcase, setShowcase] = useState<PortfolioItem[]>(defaultShowcase);
  const [reviews, setReviews] = useState<ReviewItem[]>(defaultReviews);
  const [partners, setPartners] = useState<PartnerItem[]>(defaultPartners);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(defaultTeamMembers);
  const [leads, setLeads] = useState<LeadSubmission[]>([]);
  const [clients, setClients] = useState<ClientItem[]>([]);
  const [projects, setProjects] = useState<AgencyProject[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [seoConfig, setSeoConfig] = useState<SEOConfig>({
    siteTitle: 'LAUNCH | All Online Business Services in One Place',
    metaDescription: 'LAUNCH provides end-to-end business solutions: media buying, web development, branding, automation, AI solutions, video production, and business setup.',
    keywords: ['business setup', 'media buying', 'marketing', 'web development', 'saas', 'agency', 'egypt', 'launch'],
    ogImage: '',
    canonicalUrl: 'https://launch-agency.com',
    twitterHandle: '@launch_agency',
    enableIndexing: true,
  });
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(defaultSettings);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let unsubscribeServices: (() => void) | undefined;
    let unsubscribeShowcase: (() => void) | undefined;
    let unsubscribeReviews: (() => void) | undefined;
    let unsubscribePartners: (() => void) | undefined;
    let unsubscribeTeam: (() => void) | undefined;
    let unsubscribeLeads: (() => void) | undefined;
    let unsubscribeClients: (() => void) | undefined;
    let unsubscribeProjects: (() => void) | undefined;
    let unsubscribeAuditLogs: (() => void) | undefined;
    let unsubscribeSettings: (() => void) | undefined;
    let unsubscribeSeo: (() => void) | undefined;
    let unsubscribeUsers: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      // Clean up previous listeners
      if (unsubscribeServices) unsubscribeServices();
      if (unsubscribeShowcase) unsubscribeShowcase();
      if (unsubscribeReviews) unsubscribeReviews();
      if (unsubscribePartners) unsubscribePartners();
      if (unsubscribeTeam) unsubscribeTeam();
      if (unsubscribeLeads) unsubscribeLeads();
      if (unsubscribeClients) unsubscribeClients();
      if (unsubscribeProjects) unsubscribeProjects();
      if (unsubscribeAuditLogs) unsubscribeAuditLogs();
      if (unsubscribeSettings) unsubscribeSettings();

      try {
        // Replace any previous showcase records with the current Graphic Design portfolio once.
        const hasInitializedGraphicV4 = localStorage.getItem('launch_seeded_v4_graphic');
        if (!hasInitializedGraphicV4 && user) {
          try {
            const existingShowcase = await getDocs(collection(db, 'showcase'));
            const deletePromises = existingShowcase.docs
              .filter((showcaseDoc) => !currentShowcaseIds.has(showcaseDoc.id))
              .map((showcaseDoc) => deleteDoc(showcaseDoc.ref));

            const seedPromises: Promise<any>[] = [
              ...deletePromises,
              ...defaultServices.map((s) => setDoc(doc(db, 'services', s.id), s, { merge: true })),
              ...defaultShowcase.map((sc) => setDoc(doc(db, 'showcase', sc.id), sc, { merge: true })),
              ...defaultReviews.map((r) => setDoc(doc(db, 'reviews', r.id), r, { merge: true })),
              ...defaultPartners.map((p) => setDoc(doc(db, 'partners', p.id), p, { merge: true })),
              ...defaultTeamMembers.map((tm) => setDoc(doc(db, 'team_members', tm.id), tm, { merge: true })),
              setDoc(doc(db, 'settings', 'general'), defaultSettings, { merge: true }),
            ];
            await Promise.all(seedPromises);
            localStorage.setItem('launch_seeded_v4_graphic', 'true');
          } catch (seedErr) {
            console.warn('Initial seeding note:', seedErr);
          }
        }

        // 1. Services Listener
        const servicesCol = collection(db, 'services');
        unsubscribeServices = onSnapshot(
          servicesCol,
          (snapshot) => {
            if (!snapshot.empty) {
              const list: ServiceCardData[] = snapshot.docs.map(
                (d) => ({ id: d.id, ...d.data() } as ServiceCardData)
              );
              setServices(list);
            } else {
              setServices([]);
            }
          },
          (err) => console.warn('Services snapshot listener error:', err.message)
        );

        // 2. Showcase Listener
        const showcaseCol = collection(db, 'showcase');
        unsubscribeShowcase = onSnapshot(
          showcaseCol,
          (snapshot) => {
            if (!snapshot.empty) {
              const list: PortfolioItem[] = snapshot.docs
                .map((d) => {
                  const item = { id: d.id, ...d.data() } as PortfolioItem;
                  const currentItem = defaultShowcase.find((defaultItem) => defaultItem.id === item.id);
                  return currentItem
                    ? { ...item, category: 'Graphic Design', image: currentItem.image }
                    : item;
                })
                .filter(
                  (d) =>
                    !['work-1', 'work-2', 'work-3', 'work-4', 'work-5', 'work-6'].includes(d.id)
                );
              setShowcase(list.length > 0 ? list : defaultShowcase);
            } else {
              setShowcase(defaultShowcase);
            }
          },
          (err) => {
            console.warn('Showcase snapshot listener error:', err.message);
            setShowcase(defaultShowcase);
          }
        );

        // 3. Reviews Listener
        const reviewsCol = collection(db, 'reviews');
        unsubscribeReviews = onSnapshot(
          reviewsCol,
          (snapshot) => {
            if (!snapshot.empty) {
              const list: ReviewItem[] = snapshot.docs.map(
                (d) => ({ id: d.id, ...d.data() } as ReviewItem)
              );
              setReviews(list);
            } else {
              setReviews([]);
            }
          },
          (err) => console.warn('Reviews snapshot listener error:', err.message)
        );

        // 4. Partners Listener
        const partnersCol = collection(db, 'partners');
        unsubscribePartners = onSnapshot(
          partnersCol,
          (snapshot) => {
            if (!snapshot.empty) {
              const list: PartnerItem[] = snapshot.docs.map(
                (d) => ({ id: d.id, ...d.data() } as PartnerItem)
              );
              setPartners(list);
            } else {
              setPartners([]);
            }
          },
          (err) => console.warn('Partners snapshot listener error:', err.message)
        );

        // 5. Site Settings Listener
        const settingsDocRef = doc(db, 'settings', 'general');
        unsubscribeSettings = onSnapshot(
          settingsDocRef,
          (docSnap) => {
            if (docSnap.exists()) {
              setSiteSettings(docSnap.data() as SiteSettings);
            } else {
              setSiteSettings(defaultSettings);
            }
          },
          (err) => console.warn('Settings snapshot listener error:', err.message)
        );

        // 6. SEO Config Listener
        const seoDocRef = doc(db, 'settings', 'seo');
        unsubscribeSeo = onSnapshot(
          seoDocRef,
          (docSnap) => {
            if (docSnap.exists()) {
              setSeoConfig(docSnap.data() as SEOConfig);
            }
          },
          (err) => console.warn('SEO snapshot listener error:', err.message)
        );

        // Protected Admin Collections (only listen if user is signed in)
        if (user) {
          const isAdminUser =
            user.email &&
            ['pixelblaze77@gmail.com', 'abdallhhussein91@gmail.com'].includes(user.email.toLowerCase());

          if (isAdminUser) {
            // Ensure live admin document exists for rules
            setDoc(
              doc(db, 'team_members', user.uid),
              {
                id: user.uid,
                name: user.displayName || user.email || 'Admin',
                emailOrUser: user.email,
                role: 'admin',
                permissions: ['all_access', 'manage_team', 'manage_services', 'manage_leads', 'manage_settings'],
                status: 'active',
                updatedAt: serverTimestamp(),
              },
              { merge: true }
            ).catch(() => {});
          }

          // Users Listener
          const usersCol = collection(db, 'users');
          unsubscribeUsers = onSnapshot(
            usersCol,
            (snapshot) => {
              const list: UserProfile[] = snapshot.docs.map(
                (d) => ({ uid: d.id, ...d.data() } as UserProfile)
              );
              setUsers(list);
            },
            (err) => console.warn('Users snapshot listener error:', err.message)
          );
          // Team Members Listener
          const teamCol = collection(db, 'team_members');
          unsubscribeTeam = onSnapshot(
            teamCol,
            (snapshot) => {
              if (!snapshot.empty) {
                const list: TeamMember[] = snapshot.docs.map(
                  (d) => ({ id: d.id, ...d.data() } as TeamMember)
                );
                setTeamMembers(list);
              } else {
                setTeamMembers([]);
              }
            },
            (err) => console.warn('Team snapshot listener error:', err.message)
          );

          // Leads Listener
          const leadsCol = collection(db, 'leads');
          unsubscribeLeads = onSnapshot(
            leadsCol,
            (snapshot) => {
              const list: LeadSubmission[] = snapshot.docs.map(
                (d) => ({ id: d.id, ...d.data() } as LeadSubmission)
              );
              list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
              setLeads(list);
            },
            (err) => console.warn('Leads snapshot listener error:', err.message)
          );

          // Clients Listener
          const clientsCol = collection(db, 'clients');
          unsubscribeClients = onSnapshot(
            clientsCol,
            (snapshot) => {
              const list: ClientItem[] = snapshot.docs.map(
                (d) => ({ id: d.id, ...d.data() } as ClientItem)
              );
              setClients(list);
            },
            (err) => console.warn('Clients snapshot listener error:', err.message)
          );

          // Projects Listener
          const projectsCol = collection(db, 'projects');
          unsubscribeProjects = onSnapshot(
            projectsCol,
            (snapshot) => {
              const list: AgencyProject[] = snapshot.docs.map(
                (d) => ({ id: d.id, ...d.data() } as AgencyProject)
              );
              setProjects(list);
            },
            (err) => console.warn('Projects snapshot listener error:', err.message)
          );

          // Audit Logs Listener
          const logsCol = collection(db, 'audit_logs');
          unsubscribeAuditLogs = onSnapshot(
            logsCol,
            (snapshot) => {
              const list: AuditLogItem[] = snapshot.docs.map(
                (d) => ({ id: d.id, ...d.data() } as AuditLogItem)
              );
              list.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
              setAuditLogs(list);
            },
            (err) => console.warn('Audit logs snapshot listener error:', err.message)
          );
        } else {
          setTeamMembers(defaultTeamMembers);
          setUsers([]);
          setLeads([]);
          setClients([]);
          setProjects([]);
          setAuditLogs([]);
        }

        setLoading(false);
      } catch (err) {
        console.error('Firestore connection error:', err);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeServices) unsubscribeServices();
      if (unsubscribeShowcase) unsubscribeShowcase();
      if (unsubscribeReviews) unsubscribeReviews();
      if (unsubscribePartners) unsubscribePartners();
      if (unsubscribeUsers) unsubscribeUsers();
      if (unsubscribeTeam) unsubscribeTeam();
      if (unsubscribeLeads) unsubscribeLeads();
      if (unsubscribeClients) unsubscribeClients();
      if (unsubscribeProjects) unsubscribeProjects();
      if (unsubscribeAuditLogs) unsubscribeAuditLogs();
      if (unsubscribeSettings) unsubscribeSettings();
      if (unsubscribeSeo) unsubscribeSeo();
    };
  }, []);

  // Helper for audit logging
  const logAuditAction = async (
    category: AuditLogItem['category'],
    action: string,
    details: string
  ) => {
    try {
      const id = `log-${Date.now()}`;
      const logItem: AuditLogItem = {
        id,
        userEmail: auth.currentUser?.email || 'admin@launch.com',
        action,
        details,
        category,
        timestamp: serverTimestamp(),
      };
      await setDoc(doc(db, 'audit_logs', id), logItem);
    } catch (e) {
      console.warn('Audit log write error:', e);
    }
  };

  // Actions for Admin Dashboard
  const saveService = async (item: ServiceCardData) => {
    await setDoc(doc(db, 'services', item.id), item, { merge: true });
    await logAuditAction('service', 'Update Service', `Updated service: ${item.title}`);
  };

  const deleteServiceItem = async (id: string) => {
    setServices((prev) => prev.filter((s) => s.id !== id));
    try {
      await deleteDoc(doc(db, 'services', id));
      await logAuditAction('service', 'Delete Service', `Deleted service ID: ${id}`);
    } catch (err) {
      console.error('Delete service error:', err);
    }
  };

  const saveShowcaseItem = async (item: PortfolioItem) => {
    let finalItem = { ...item };
    if (finalItem.image && finalItem.image.startsWith('data:image/') && finalItem.image.length > 300000) {
      try {
        finalItem.image = await compressImage(finalItem.image, { maxDimension: 1200, quality: 0.8, maxSizeBytes: 400 * 1024 });
      } catch (e) {
        console.warn('Fallback showcase image compression error:', e);
      }
    }
    await setDoc(doc(db, 'showcase', finalItem.id), finalItem, { merge: true });
    await logAuditAction('showcase', 'Update Showcase', `Saved showcase project: ${finalItem.title}`);
  };

  const deleteShowcaseItem = async (id: string) => {
    setShowcase((prev) => prev.filter((sc) => sc.id !== id));
    try {
      await deleteDoc(doc(db, 'showcase', id));
      await logAuditAction('showcase', 'Delete Showcase', `Deleted showcase item ID: ${id}`);
    } catch (err) {
      console.error('Delete showcase error:', err);
    }
  };

  const saveReviewItem = async (item: ReviewItem) => {
    let finalItem = { ...item };
    if (finalItem.avatar && finalItem.avatar.startsWith('data:image/') && finalItem.avatar.length > 200000) {
      try {
        finalItem.avatar = await compressImage(finalItem.avatar, { maxDimension: 600, quality: 0.8, maxSizeBytes: 200 * 1024 });
      } catch (e) {
        console.warn('Fallback review avatar compression error:', e);
      }
    }
    await setDoc(doc(db, 'reviews', finalItem.id), finalItem, { merge: true });
    await logAuditAction('service', 'Update Review', `Saved review from ${finalItem.name}`);
  };

  const deleteReviewItem = async (id: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
    try {
      await deleteDoc(doc(db, 'reviews', id));
      await logAuditAction('service', 'Delete Review', `Deleted review ID: ${id}`);
    } catch (err) {
      console.error('Delete review error:', err);
    }
  };

  const savePartnerItem = async (item: PartnerItem) => {
    let finalItem = { ...item };
    if (finalItem.logoUrl && finalItem.logoUrl.startsWith('data:image/') && finalItem.logoUrl.length > 200000) {
      try {
        finalItem.logoUrl = await compressImage(finalItem.logoUrl, { maxDimension: 600, quality: 0.8, maxSizeBytes: 200 * 1024 });
      } catch (e) {
        console.warn('Fallback partner logo compression error:', e);
      }
    }
    await setDoc(doc(db, 'partners', finalItem.id), finalItem, { merge: true });
    await logAuditAction('service', 'Update Partner', `Saved partner: ${finalItem.name}`);
  };

  const deletePartnerItem = async (id: string) => {
    setPartners((prev) => prev.filter((p) => p.id !== id));
    try {
      await deleteDoc(doc(db, 'partners', id));
      await logAuditAction('service', 'Delete Partner', `Deleted partner ID: ${id}`);
    } catch (err) {
      console.error('Delete partner error:', err);
    }
  };

  const saveTeamMember = async (item: TeamMember) => {
    await setDoc(doc(db, 'team_members', item.id), item, { merge: true });
    await logAuditAction('team', 'Update Team Member', `Saved team member: ${item.name} (${item.role})`);
  };

  const deleteTeamMember = async (id: string) => {
    setTeamMembers((prev) => prev.filter((tm) => tm.id !== id));
    try {
      await deleteDoc(doc(db, 'team_members', id));
      await logAuditAction('team', 'Delete Team Member', `Deleted team member ID: ${id}`);
    } catch (err) {
      console.error('Delete team member error:', err);
    }
  };

  const saveClient = async (item: ClientItem) => {
    await setDoc(doc(db, 'clients', item.id), item, { merge: true });
    await logAuditAction('client', 'Save Client', `Saved client: ${item.name}`);
  };

  const batchImportClients = async (
    records: Partial<ClientItem>[],
    duplicateStrategy: 'skip' | 'update' | 'import_new',
    stats: { total: number; imported: number; skipped: number; invalid: number }
  ) => {
    for (const record of records) {
      if (!record.id) continue;
      const clientDoc: ClientItem = {
        id: record.id,
        name: record.name || 'Unnamed Client',
        email: record.email || '',
        phone: record.phone || '',
        company: record.company || '',
        services: record.services || ['Graphic Design'],
        status: record.status || 'active',
        notes: record.notes || '',
        createdAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'clients', record.id), clientDoc, { merge: true });
    }

    await logAuditAction(
      'client',
      'excel_import',
      `Excel Import: ${records.length} imported (${stats.skipped} skipped, ${stats.invalid} invalid, strategy: ${duplicateStrategy})`
    );
  };

  const deleteClient = async (id: string) => {
    const clientToDelete = clients.find((c) => c.id === id);
    setClients((prev) => prev.filter((c) => c.id !== id));
    try {
      // 1. Delete document from Firestore 'clients' collection
      await deleteDoc(doc(db, 'clients', id));

      // 2. Also delete from 'users' collection if there is a linked user profile (by email or UID)
      if (clientToDelete?.email) {
        const matchingUser = users.find(
          (u) => u.email?.toLowerCase() === clientToDelete.email?.toLowerCase() || u.uid === id
        );
        if (matchingUser) {
          try {
            await deleteDoc(doc(db, 'users', matchingUser.uid));
            setUsers((prev) => prev.filter((u) => u.uid !== matchingUser.uid));
          } catch (userErr) {
            console.warn('Note: Could not delete linked user profile:', userErr);
          }
        }
      }

      await logAuditAction(
        'client',
        'Delete Client',
        `Deleted client ${clientToDelete?.name || id} (${clientToDelete?.email || 'N/A'}) from Firebase`
      );
    } catch (err) {
      console.error('Delete client error in Firebase:', err);
      // Revert if needed by letting real-time snapshot sync back
      throw err;
    }
  };

  const saveProject = async (item: AgencyProject) => {
    await setDoc(doc(db, 'projects', item.id), item, { merge: true });
    await logAuditAction('project', 'Save Project', `Saved project: ${item.projectName} (${item.status})`);
  };

  const deleteProject = async (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    try {
      await deleteDoc(doc(db, 'projects', id));
      await logAuditAction('project', 'Delete Project', `Deleted project ID: ${id}`);
    } catch (err) {
      console.error('Delete project error:', err);
    }
  };

  const convertLeadToClient = async (lead: LeadSubmission) => {
    const clientId = `client-${Date.now()}`;
    const newClient: ClientItem = {
      id: clientId,
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      company: lead.company || '',
      status: 'lead_converted',
      services: lead.services || [],
      notes: `Converted from lead #${lead.id}`,
      createdAt: serverTimestamp(),
    };
    await saveClient(newClient);
    await updateLeadStatus(lead.id, 'completed');
    await logAuditAction('lead', 'Convert Lead', `Converted lead ${lead.name} to client`);
  };

  const submitLead = async (leadData: Omit<LeadSubmission, 'id' | 'createdAt' | 'status'>) => {
    const newId = `lead-${Date.now()}`;
    const cleanName = sanitizeInput(leadData.name);
    const cleanEmail = leadData.email.trim();
    const cleanPhone = sanitizeInput(leadData.phone);
    const cleanNotes = leadData.notes ? safeTruncate(leadData.notes, 1000) : '';

    if (!cleanName || cleanName.length > 100) {
      throw new Error('Name is required and must be under 100 characters');
    }
    if (!isValidEmail(cleanEmail) || cleanEmail.length > 150) {
      throw new Error('Valid email address is required');
    }
    if (!cleanPhone || cleanPhone.length > 50) {
      throw new Error('Valid phone number is required');
    }

    const payload: LeadSubmission = {
      ...leadData,
      id: newId,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      notes: cleanNotes,
      status: 'new',
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'leads', newId), payload);
  };

  const updateLeadStatus = async (id: string, status: LeadSubmission['status']) => {
    await updateDoc(doc(db, 'leads', id), { status });
    await logAuditAction('lead', 'Update Lead Status', `Lead ${id} status changed to ${status}`);
  };

  const updateLeadDetails = async (id: string, data: Partial<LeadSubmission>) => {
    await updateDoc(doc(db, 'leads', id), data);
    await logAuditAction('lead', 'Update Lead Details', `Updated details for lead ${id}`);
  };

  const deleteLead = async (id: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== id));
    try {
      await deleteDoc(doc(db, 'leads', id));
      await logAuditAction('lead', 'Delete Lead', `Deleted lead ID: ${id}`);
    } catch (err) {
      console.error('Delete lead error:', err);
    }
  };

  const updateSettings = async (newSettings: SiteSettings) => {
    await setDoc(doc(db, 'settings', 'general'), newSettings, { merge: true });
    await logAuditAction('settings', 'Update Settings', 'Updated site configuration settings');
  };

  const updateSeoConfig = async (newSeo: SEOConfig) => {
    await setDoc(doc(db, 'settings', 'seo'), newSeo, { merge: true });
    await logAuditAction('settings', 'Update SEO', 'Updated SEO metadata configuration');
  };

  const saveUser = async (userProfile: UserProfile) => {
    await setDoc(doc(db, 'users', userProfile.uid), {
      ...userProfile,
      updatedAt: serverTimestamp(),
    }, { merge: true });
    await logAuditAction('team', 'Update User Profile', `Updated user: ${userProfile.email} (${userProfile.role})`);
  };

  const deleteUser = async (uid: string) => {
    const userToDelete = users.find((u) => u.uid === uid);
    setUsers((prev) => prev.filter((u) => u.uid !== uid));
    try {
      // 1. Delete user from Firestore 'users' collection
      await deleteDoc(doc(db, 'users', uid));

      // 2. Also delete from 'clients' collection if matching email or id exists
      if (userToDelete?.email) {
        const matchingClient = clients.find(
          (c) => c.email?.toLowerCase() === userToDelete.email?.toLowerCase() || c.id === uid
        );
        if (matchingClient) {
          try {
            await deleteDoc(doc(db, 'clients', matchingClient.id));
            setClients((prev) => prev.filter((c) => c.id !== matchingClient.id));
          } catch (clientErr) {
            console.warn('Note: Could not delete linked client doc:', clientErr);
          }
        }
      }

      await logAuditAction(
        'team',
        'Delete User Profile',
        `Deleted user UID: ${uid} (${userToDelete?.email || 'N/A'}) from Firebase`
      );
    } catch (err) {
      console.error('Delete user error in Firebase:', err);
      throw err;
    }
  };

  const resetAllToDefaults = async () => {
    try {
      const promises: Promise<any>[] = [
        ...defaultServices.map((s) => setDoc(doc(db, 'services', s.id), s, { merge: true })),
        ...defaultShowcase.map((sc) => setDoc(doc(db, 'showcase', sc.id), sc, { merge: true })),
        ...defaultReviews.map((r) => setDoc(doc(db, 'reviews', r.id), r, { merge: true })),
        ...defaultPartners.map((p) => setDoc(doc(db, 'partners', p.id), p, { merge: true })),
        ...defaultTeamMembers.map((tm) => setDoc(doc(db, 'team_members', tm.id), tm, { merge: true })),
        setDoc(doc(db, 'settings', 'general'), defaultSettings, { merge: true }),
      ];

      // If current user is logged in, also record them as admin in team_members in Firestore
      if (auth.currentUser) {
        promises.push(
          setDoc(
            doc(db, 'team_members', auth.currentUser.uid),
            {
              id: auth.currentUser.uid,
              name: auth.currentUser.displayName || auth.currentUser.email || 'Admin',
              emailOrUser: auth.currentUser.email || auth.currentUser.uid,
              role: 'admin',
              permissions: ['all_access', 'manage_team', 'manage_services', 'manage_leads', 'manage_settings'],
              status: 'active',
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          )
        );
      }

      await Promise.all(promises);
      await logAuditAction('settings', 'Reset Defaults', 'Reset application data to defaults in Firestore');
    } catch (err) {
      console.error('Reset defaults error:', err);
      throw err;
    }
  };

  return {
    services,
    showcase,
    reviews,
    partners,
    teamMembers,
    users,
    leads,
    clients,
    projects,
    auditLogs,
    siteSettings,
    seoConfig,
    loading,
    saveService,
    deleteServiceItem,
    saveShowcaseItem,
    deleteShowcaseItem,
    saveReviewItem,
    deleteReviewItem,
    savePartnerItem,
    deletePartnerItem,
    saveTeamMember,
    deleteTeamMember,
    saveUser,
    deleteUser,
    saveClient,
    batchImportClients,
    deleteClient,
    saveProject,
    deleteProject,
    convertLeadToClient,
    submitLead,
    updateLeadStatus,
    updateLeadDetails,
    deleteLead,
    updateSettings,
    updateSeoConfig,
    resetAllToDefaults,
    logAuditAction,
  };
}
