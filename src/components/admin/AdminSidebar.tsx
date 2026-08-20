import React from 'react';
import { motion } from 'motion/react';
import {
  LayoutDashboard,
  Inbox,
  Users,
  Briefcase,
  Layers,
  Image as ImageIcon,
  Star,
  Building2,
  Users2,
  BarChart3,
  History,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
  Sparkles,
  UserCheck,
  SearchCheck,
} from 'lucide-react';
import { LaunchLogo } from '../LaunchLogo';
import { useLanguage } from '../../context/LanguageContext';

export type AdminTab =
  | 'dashboard'
  | 'leads'
  | 'clients'
  | 'projects'
  | 'users'
  | 'services'
  | 'showcase'
  | 'reviews'
  | 'partners'
  | 'team'
  | 'analytics'
  | 'seo'
  | 'activity'
  | 'settings';

interface AdminSidebarProps {
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
  newLeadsCount: number;
  activeProjectsCount: number;
  totalClientsCount: number;
  totalUsersCount?: number;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  adminName: string;
  adminRole: string;
  onLogout: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  setActiveTab,
  newLeadsCount,
  activeProjectsCount,
  totalClientsCount,
  totalUsersCount,
  isMobileOpen,
  setIsMobileOpen,
  isCollapsed,
  setIsCollapsed,
  adminName,
  adminRole,
  onLogout,
}) => {
  const { lang } = useLanguage();

  const menuItems: {
    id: AdminTab;
    label: string;
    icon: React.ElementType;
    badge?: number;
    badgeColor?: string;
  }[] = [
    { id: 'dashboard', label: lang === 'ar' ? 'لوحة التحكم الرئيسية' : 'Dashboard Overview', icon: LayoutDashboard },
    {
      id: 'leads',
      label: lang === 'ar' ? 'الطلبات والاستفسارات' : 'Leads & Inquiries',
      icon: Inbox,
      badge: newLeadsCount,
      badgeColor: 'bg-red-500 text-white',
    },
    {
      id: 'users',
      label: lang === 'ar' ? 'المستخدمين والحسابات' : 'Users & Accounts',
      icon: UserCheck,
      badge: totalUsersCount && totalUsersCount > 0 ? totalUsersCount : undefined,
      badgeColor: 'bg-red-600/20 text-red-300 border border-red-500/20',
    },
    {
      id: 'clients',
      label: lang === 'ar' ? 'دليل العملاء' : 'Clients Directory',
      icon: Users,
      badge: totalClientsCount > 0 ? totalClientsCount : undefined,
      badgeColor: 'bg-neutral-800 text-neutral-300',
    },
    {
      id: 'projects',
      label: lang === 'ar' ? 'مشاريع الوكالة' : 'Agency Projects',
      icon: Briefcase,
      badge: activeProjectsCount > 0 ? activeProjectsCount : undefined,
      badgeColor: 'bg-red-600/30 text-red-400 border border-red-500/30',
    },
    { id: 'services', label: lang === 'ar' ? 'إدارة الخدمات' : 'Services Manager', icon: Layers },
    { id: 'showcase', label: lang === 'ar' ? 'معرض الأعمال' : 'Portfolio Showcase', icon: ImageIcon },
    { id: 'reviews', label: lang === 'ar' ? 'تقييمات العملاء' : 'Client Reviews', icon: Star },
    { id: 'partners', label: lang === 'ar' ? 'شركاء النجاح' : 'Agency Partners', icon: Building2 },
    { id: 'team', label: lang === 'ar' ? 'الفريق والصلاحيات' : 'Team & RBAC', icon: Users2 },
    { id: 'analytics', label: lang === 'ar' ? 'التحليلات المتقدمة' : 'Real Analytics', icon: BarChart3 },
    { id: 'seo', label: lang === 'ar' ? 'إدارة محركات البحث' : 'SEO & Metadata', icon: SearchCheck },
    { id: 'activity', label: lang === 'ar' ? 'سجل العمليات الأمني' : 'Audit Activity Log', icon: History },
    { id: 'settings', label: lang === 'ar' ? 'إعدادات النظام' : 'System Settings', icon: Settings },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-neutral-950 text-neutral-200 border-r rtl:border-r-0 rtl:border-l border-neutral-800/80">
      {/* Top Header & Logo */}
      <div className="p-4 flex items-center justify-between border-b border-neutral-800/80">
        <div className="flex items-center gap-3 overflow-hidden">
          <LaunchLogo className="h-7 w-auto text-red-500 shrink-0" />
          {!isCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-sm tracking-wider text-white uppercase flex items-center gap-1">
                LAUNCH <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-600/20 text-red-400 font-bold border border-red-500/30">HQ</span>
              </span>
              <span className="text-[10px] text-neutral-400 truncate">
                {lang === 'ar' ? 'منظومة إدارة الوكالة' : 'Agency Control Suite'}
              </span>
            </div>
          )}
        </div>

        {/* Mobile close or Desktop collapse toggle */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors border border-neutral-800"
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4 rtl:rotate-180" /> : <ChevronLeft className="w-4 h-4 rtl:rotate-180" />}
          </button>
          <button
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsMobileOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition-all relative group ${
                isActive
                  ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-lg shadow-red-600/25 font-bold'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-900/80'
              }`}
              title={isCollapsed ? item.label : undefined}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-neutral-400 group-hover:text-red-400'}`} />
              {!isCollapsed && <span className="truncate flex-1 text-left rtl:text-right">{item.label}</span>}
              {!isCollapsed && item.badge !== undefined && item.badge > 0 && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${item.badgeColor || 'bg-red-600 text-white'}`}>
                  {item.badge}
                </span>
              )}
              {isCollapsed && item.badge !== undefined && item.badge > 0 && (
                <span className="absolute top-1.5 right-1.5 rtl:right-auto rtl:left-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-neutral-950" />
              )}
            </button>
          );
        })}
      </div>

      {/* Footer User Info Card */}
      <div className="p-3 border-t border-neutral-800/80 bg-neutral-950/60">
        <div className={`flex items-center gap-3 p-2 rounded-xl bg-neutral-900/90 border border-neutral-800 ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-red-600 to-neutral-800 flex items-center justify-center font-black text-xs text-white shrink-0 shadow-inner">
            {adminName ? adminName.charAt(0).toUpperCase() : 'A'}
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">{adminName || 'Admin'}</p>
              <span className="inline-flex items-center gap-1 text-[10px] text-red-400 font-semibold uppercase tracking-wider">
                <Sparkles className="w-2.5 h-2.5 text-red-500" />
                {adminRole.replace('_', ' ')}
              </span>
            </div>
          )}
          {!isCollapsed && (
            <button
              onClick={onLogout}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-neutral-800 transition-colors"
              title={lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}
            >
              <LogOut className="w-4 h-4 rtl:rotate-180" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:block h-screen sticky top-0 transition-all duration-300 z-30 ${isCollapsed ? 'w-20' : 'w-64'}`}>
        {sidebarContent}
      </aside>

      {/* Mobile Overlay Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsMobileOpen(false)} />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-72 max-w-[80vw] h-full z-10"
          >
            {sidebarContent}
          </motion.div>
        </div>
      )}
    </>
  );
};
