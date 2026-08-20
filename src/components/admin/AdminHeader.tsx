import React, { useState } from 'react';
import {
  Menu,
  Search,
  Plus,
  Bell,
  X,
  User,
  LogOut,
  ChevronDown,
  Sparkles,
  Inbox,
  Briefcase,
  ExternalLink,
  Users,
  Layers,
  Image as ImageIcon,
  Globe,
} from 'lucide-react';
import { AdminTab } from './AdminSidebar';
import { LeadSubmission } from '../../hooks/useFirebaseData';
import { AgencyProject } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface AdminHeaderProps {
  activeTab: AdminTab;
  onOpenMobileSidebar: () => void;
  onOpenSearch: () => void;
  onQuickAction: (actionType: 'lead' | 'project' | 'client' | 'service' | 'showcase') => void;
  newLeads: LeadSubmission[];
  urgentProjects: AgencyProject[];
  adminName: string;
  adminRole: string;
  onLogout: () => void;
  onCloseAdmin: () => void;
  onNavigateToLead?: (leadId: string) => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  activeTab,
  onOpenMobileSidebar,
  onOpenSearch,
  onQuickAction,
  newLeads,
  urgentProjects,
  adminName,
  adminRole,
  onLogout,
  onCloseAdmin,
  onNavigateToLead,
}) => {
  const [isQuickOpen, setIsQuickOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const { lang, toggleLang } = useLanguage();

  const tabTitles: Record<AdminTab, { title: string; subtitle: string }> = {
    dashboard: {
      title: lang === 'ar' ? 'نظرة عامة على لوحة التحكم' : 'Dashboard Overview',
      subtitle: lang === 'ar' ? 'مؤشرات الأداء اللحظية والتحليلات الرئيسية للوكالة' : 'Real-time performance metrics and agency KPIs',
    },
    leads: {
      title: lang === 'ar' ? 'إدارة الطلبات والاستفسارات' : 'Leads & Inquiries',
      subtitle: lang === 'ar' ? 'متابعة طلبات العملاء وحجوزات الاستشارات المباشرة' : 'Manage client requests, consultation bookings, and status',
    },
    clients: {
      title: lang === 'ar' ? 'دليل وسجل العملاء' : 'Clients Directory',
      subtitle: lang === 'ar' ? 'قاعدة بيانات العملاء الموثوقين وتاريخ المشاريع' : 'Centralized client contacts and active relationship history',
    },
    projects: {
      title: lang === 'ar' ? 'مشاريع الوكالة النشطة' : 'Agency Projects',
      subtitle: lang === 'ar' ? 'متابعة مراحل التنفيذ، الأولويات، ونسب الإنجاز' : 'Track deliverable timelines, priorities, and team progress',
    },
    services: {
      title: lang === 'ar' ? 'مدير الخدمات الرقمية' : 'Services Manager',
      subtitle: lang === 'ar' ? 'التحكم بالخدمات الرئيسية وتعديل بياناتها' : 'Maintain core agency digital service offerings',
    },
    showcase: {
      title: lang === 'ar' ? 'معرض الأعمال والحالات' : 'Portfolio Showcase',
      subtitle: lang === 'ar' ? 'إدارة نماذج الأعمال وقصص نجاح المشاريع' : 'Curate public client case studies and project reels',
    },
    reviews: {
      title: lang === 'ar' ? 'آراء وتقييمات العملاء' : 'Client Reviews',
      subtitle: lang === 'ar' ? 'إدارة واعتماد توصيات العملاء الظاهرة بالموقع' : 'Moderate client testimonials and ratings',
    },
    partners: {
      title: lang === 'ar' ? 'شركاء النجاح والمنظومة' : 'Agency Partners',
      subtitle: lang === 'ar' ? 'إدارة الشراكات الاستراتيجية وشعارات العلامات' : 'Manage strategic vendor and partner relationships',
    },
    team: {
      title: lang === 'ar' ? 'فريق العمل والصلاحيات' : 'Team & RBAC',
      subtitle: lang === 'ar' ? 'إدارة المستخدمين والأدوار وصلاحيات الوصول' : 'Admin user roles, staff permissions, and access governance',
    },
    users: {
      title: lang === 'ar' ? 'إدارة المستخدمين والحسابات' : 'Users & Accounts',
      subtitle: lang === 'ar' ? 'متابعة سجلات الحسابات المسجلة، أرقام الهواتف، والصلاحيات' : 'Manage registered accounts, verified phone numbers, and profile status',
    },
    analytics: {
      title: lang === 'ar' ? 'التحليلات والإحصائيات الحية' : 'Real Analytics',
      subtitle: lang === 'ar' ? 'تحليل معدلات التحويل والطلب على الخدمات' : 'In-depth Firestore conversion rates and volume metrics',
    },
    seo: {
      title: lang === 'ar' ? 'إدارة محركات البحث والأرشفة' : 'SEO & Metadata',
      subtitle: lang === 'ar' ? 'تخصيص عناوين الصفحات، وسوم Open Graph، والكلمات المفتاحية' : 'Configure search engine titles, Open Graph tags, and indexing rules',
    },
    activity: {
      title: lang === 'ar' ? 'سجل الأمان والعمليات' : 'Audit Activity Log',
      subtitle: lang === 'ar' ? 'سجل زمني دقيق لجميع التعديلات والإجراءات' : 'Security trail of system changes and administrative actions',
    },
    settings: {
      title: lang === 'ar' ? 'إعدادات الموقع العامة' : 'System Settings',
      subtitle: lang === 'ar' ? 'التحكم ببيانات التواصل، الروابط، ونصوص الموقع' : 'Global agency configuration, social links, and contact info',
    },
  };

  const totalNotifs = newLeads.length + urgentProjects.length;

  return (
    <header className="sticky top-0 z-20 bg-neutral-950/90 backdrop-blur-md border-b border-neutral-800/80 px-4 py-3 flex items-center justify-between gap-4">
      {/* Left: Mobile Toggle & Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-xl bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
            {tabTitles[activeTab]?.title || 'Admin Panel'}
          </h1>
          <p className="text-[11px] text-neutral-400 hidden sm:block">
            {tabTitles[activeTab]?.subtitle || 'Agency Management'}
          </p>
        </div>
      </div>

      {/* Right: Search, Language Switcher, Quick Actions, Notifications, Profile, Close */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Language Switcher */}
        <button
          onClick={toggleLang}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 text-xs font-bold transition-colors cursor-pointer"
          title={lang === 'ar' ? 'Switch to English' : 'التحويل للغة العربية'}
        >
          <Globe className="w-3.5 h-3.5 text-red-400" />
          <span className="hidden sm:inline">{lang === 'ar' ? 'English' : 'العربية'}</span>
        </button>

        {/* Search Trigger Button */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-800 text-xs transition-colors"
        >
          <Search className="w-3.5 h-3.5 text-neutral-400" />
          <span className="hidden md:inline">{lang === 'ar' ? 'بحث عام...' : 'Global Search...'}</span>
          <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[9px] bg-neutral-800 text-neutral-400 rounded border border-neutral-700">
            ⌘K
          </kbd>
        </button>

        {/* Quick Action Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsQuickOpen(!isQuickOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md shadow-red-600/20 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{lang === 'ar' ? 'إضافة...' : 'New...'}</span>
            <ChevronDown className="w-3 h-3 opacity-80" />
          </button>

          {isQuickOpen && (
            <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-48 bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl p-1.5 z-50">
              <button
                onClick={() => {
                  onQuickAction('lead');
                  setIsQuickOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-800 rounded-xl transition-colors"
              >
                <Inbox className="w-3.5 h-3.5 text-red-500" />
                {lang === 'ar' ? 'طلب / عميل محتمل' : 'Add Lead'}
              </button>
              <button
                onClick={() => {
                  onQuickAction('project');
                  setIsQuickOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-800 rounded-xl transition-colors"
              >
                <Briefcase className="w-3.5 h-3.5 text-blue-500" />
                {lang === 'ar' ? 'مشروع جديد' : 'New Project'}
              </button>
              <button
                onClick={() => {
                  onQuickAction('client');
                  setIsQuickOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-800 rounded-xl transition-colors"
              >
                <Users className="w-3.5 h-3.5 text-emerald-500" />
                {lang === 'ar' ? 'عميل جديد' : 'New Client'}
              </button>
              <button
                onClick={() => {
                  onQuickAction('service');
                  setIsQuickOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-800 rounded-xl transition-colors"
              >
                <Layers className="w-3.5 h-3.5 text-amber-500" />
                {lang === 'ar' ? 'خدمة جديدة' : 'New Service'}
              </button>
              <button
                onClick={() => {
                  onQuickAction('showcase');
                  setIsQuickOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-800 rounded-xl transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5 text-purple-500" />
                {lang === 'ar' ? 'عمل بالمعرض' : 'New Showcase'}
              </button>
            </div>
          )}
        </div>

        {/* Notifications Popover Bell */}
        <div className="relative">
          <button
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 transition-colors cursor-pointer"
            title={lang === 'ar' ? 'الإشعارات والتنبيهات' : 'Notifications'}
          >
            <Bell className="w-4 h-4" />
            {totalNotifs > 0 && (
              <span className="absolute -top-1 -right-1 rtl:-right-auto rtl:-left-1 w-4 h-4 bg-red-600 text-white rounded-full text-[9px] font-black flex items-center justify-center ring-2 ring-neutral-950">
                {totalNotifs}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-80 bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl p-4 z-50">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-red-500" />
                  {lang === 'ar' ? 'الإشعارات والتنبيهات' : 'Notifications'} ({totalNotifs})
                </span>
                <button
                  onClick={() => setIsNotifOpen(false)}
                  className="text-neutral-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-64 overflow-y-auto py-2 space-y-2 custom-scrollbar">
                {newLeads.length === 0 && urgentProjects.length === 0 ? (
                  <p className="text-center text-xs text-neutral-500 py-4">
                    {lang === 'ar' ? 'لا يوجد إشعارات غير مقروءة' : 'No unread notifications.'}
                  </p>
                ) : (
                  <>
                    {newLeads.map((lead) => (
                      <div
                        key={lead.id}
                        onClick={() => {
                          if (onNavigateToLead) onNavigateToLead(lead.id);
                          setIsNotifOpen(false);
                        }}
                        className="p-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800/80 border border-neutral-800 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider">
                            {lang === 'ar' ? 'طلب جديد' : 'New Lead'}
                          </span>
                          <span className="text-[9px] text-neutral-500">{lang === 'ar' ? 'الآن' : 'Just Now'}</span>
                        </div>
                        <p className="text-xs font-semibold text-white truncate mt-0.5">{lead.name}</p>
                        <p className="text-[11px] text-neutral-400 truncate">{lead.email}</p>
                      </div>
                    ))}
                    {urgentProjects.map((p) => (
                      <div
                        key={p.id}
                        className="p-2.5 rounded-xl bg-neutral-950 border border-amber-900/40"
                      >
                        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                          {lang === 'ar' ? 'مشروع عاجل' : 'Urgent Project'}
                        </span>
                        <p className="text-xs font-semibold text-white truncate">{p.projectName}</p>
                        <p className="text-[11px] text-neutral-400">
                          {lang === 'ar' ? 'الموعد:' : 'Deadline:'} {p.deadline || 'Pending'}
                        </p>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* View Public Site Button */}
        <button
          onClick={onCloseAdmin}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 text-xs transition-colors cursor-pointer"
          title={lang === 'ar' ? 'العودة للموقع الرئيسي' : 'Return to Public Agency Website'}
        >
          <ExternalLink className="w-3.5 h-3.5 text-neutral-400" />
          <span>{lang === 'ar' ? 'معاينة الموقع' : 'View Site'}</span>
        </button>
      </div>
    </header>
  );
};
