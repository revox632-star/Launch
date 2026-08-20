import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Plus,
  Trash2,
  Edit,
  Save,
  RotateCcw,
  Palette,
  Video,
  Cpu,
  Code2,
  Megaphone,
  Layers,
  Star,
  CheckCircle2,
  User,
  LogOut,
  Mail,
  Phone,
  Building,
  Calendar,
  Sparkles,
  Inbox,
  Settings,
  Briefcase,
  Sliders,
  Check,
  Users,
  Shield,
  Share2,
  Globe,
  Lock,
  MessageCircle,
  Upload,
  Image as ImageIcon,
  Link as LinkIcon,
  Search,
  Filter,
  ArrowUpRight,
  ChevronRight,
  FileSpreadsheet,
  Building2,
  Users2,
  History,
  TrendingUp,
  Clock,
  Award,
  BarChart3,
  CheckSquare,
  AlertTriangle,
  UserPlus,
  ExternalLink,
} from 'lucide-react';
import { useFirebaseData, PartnerItem, LeadSubmission, SiteSettings, TeamMember } from '../hooks/useFirebaseData';
import { useLanguage } from '../context/LanguageContext';
import { ServiceCardData } from './ServiceGrid';
import { PortfolioItem, ReviewItem, ClientItem, AgencyProject, AuditLogItem } from '../types';
import { LeadAnalyticsCharts } from './LeadAnalyticsCharts';
import { AdminSidebar, AdminTab } from './admin/AdminSidebar';
import { AdminHeader } from './admin/AdminHeader';
import { GlobalSearchModal } from './admin/GlobalSearchModal';
import { LeadDetailModal } from './admin/LeadDetailModal';
import { ImageUploader } from './admin/ImageUploader';
import { UsersManager } from './admin/UsersManager';
import { SeoManager } from './admin/SeoManager';
import { ConfirmDeleteModal } from './admin/ConfirmDeleteModal';
import {
  ClientModal,
  ProjectModal,
  ServiceModal,
  ShowcaseModal,
  ReviewModal,
  PartnerModal,
  TeamModal,
  ManualLeadModal,
} from './admin/AdminModals';
import { WhatsAppButton } from './WhatsAppButton';
import { ExcelImportModal } from './admin/ExcelImportModal';
import { exportDatasetToExcel } from '../lib/excelUtils';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  adminName: string;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  isOpen,
  onClose,
  adminName,
  onLogout,
}) => {
  const {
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
    batchImportClients,
    logAuditAction,
  } = useFirebaseData();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const { lang, setLang } = useLanguage();

  React.useEffect(() => {
    if (isOpen && lang !== 'ar') {
      setLang('ar');
    }
  }, [isOpen]);

  // Selected lead for detail modal
  const [selectedLead, setSelectedLead] = useState<LeadSubmission | null>(null);
  const [isAddingLead, setIsAddingLead] = useState(false);

  // Leads View Mode (Table vs Kanban)
  const [leadsViewMode, setLeadsViewMode] = useState<'table' | 'kanban'>('kanban');
  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState<string>('all');
  const [leadServiceFilter, setLeadServiceFilter] = useState<string>('all');

  // Client Directory State
  const [editingClient, setEditingClient] = useState<ClientItem | null>(null);
  const [isAddingClient, setIsAddingClient] = useState(false);
  const [isExcelImportOpen, setIsExcelImportOpen] = useState(false);
  const [clientSearch, setClientSearch] = useState('');
  const [clientStatusFilter, setClientStatusFilter] = useState<string>('all');
  const [clientViewMode, setClientViewMode] = useState<'grid' | 'table'>('grid');

  // Project Modals
  const [editingProject, setEditingProject] = useState<AgencyProject | null>(null);
  const [isAddingProject, setIsAddingProject] = useState(false);

  // Service Edit Form State
  const [editingService, setEditingService] = useState<ServiceCardData | null>(null);
  const [isAddingService, setIsAddingService] = useState(false);

  // Showcase Edit Form State
  const [editingShowcase, setEditingShowcase] = useState<PortfolioItem | null>(null);
  const [isAddingShowcase, setIsAddingShowcase] = useState(false);

  // Review Edit Form State
  const [editingReview, setEditingReview] = useState<ReviewItem | null>(null);
  const [isAddingReview, setIsAddingReview] = useState(false);

  // Partner Edit Form State
  const [editingPartner, setEditingPartner] = useState<PartnerItem | null>(null);
  const [isAddingPartner, setIsAddingPartner] = useState(false);

  // Team Member Form State
  const [editingTeam, setEditingTeam] = useState<TeamMember | null>(null);
  const [isAddingTeam, setIsAddingTeam] = useState(false);

  // Settings State
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(siteSettings);
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  // Global Delete Confirmation Modal State
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    itemLabel?: string;
    onConfirm: () => Promise<void> | void;
    confirmText?: string;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });
  const [isDeletingModalItem, setIsDeletingModalItem] = useState(false);

  const handleExecuteDelete = async () => {
    setIsDeletingModalItem(true);
    try {
      await deleteModalState.onConfirm();
      setDeleteModalState((prev) => ({ ...prev, isOpen: false }));
    } catch (err) {
      console.error('Delete execution error:', err);
    } finally {
      setIsDeletingModalItem(false);
    }
  };

  // Sync settings form on load
  React.useEffect(() => {
    setSettingsForm(siteSettings);
  }, [siteSettings]);

  if (!isOpen) return null;

  // Determine current user role
  const currentUserObj = teamMembers.find(
    (tm) => tm.emailOrUser.toLowerCase() === (adminName || '').toLowerCase()
  );
  const adminRole = currentUserObj?.role || 'admin';

  // Metrics
  const newLeads = leads.filter((l) => l.status === 'new');
  const activeProjects = projects.filter((p) => p.status === 'in_progress' || p.status === 'planning');
  const urgentProjects = projects.filter((p) => p.priority === 'urgent');

  // Export Leads to Excel (.xlsx)
  const handleExportLeadsExcel = async (type: 'all' | 'filtered') => {
    const dataset = type === 'all' ? leads : filteredLeadsList;
    if (dataset.length === 0) return;
    try {
      await exportDatasetToExcel({
        filename: `launch_agency_leads_${type}_${Date.now()}`,
        sheetName: 'Leads',
        columns: [
          { key: 'id', header: 'Inquiry ID' },
          { key: 'name', header: 'Customer Name' },
          { key: 'email', header: 'Email' },
          { key: 'phone', header: 'Phone Number' },
          { key: 'company', header: 'Company' },
          { key: 'status', header: 'Status' },
          { key: 'services', header: 'Requested Services' },
          { key: 'budget', header: 'Budget' },
          { key: 'notes', header: 'Notes / Details' },
          { key: 'date', header: 'Date Submitted' },
        ],
        data: dataset.map((l) => ({
          id: l.id,
          name: l.name,
          email: l.email,
          phone: l.phone,
          company: l.company || '',
          status: l.status,
          services: (l.services || []).join(', ') || l.topic || '',
          budget: l.budget || '',
          notes: l.notes || '',
          date: l.date || '',
        })),
      });
      await logAuditAction(
        'lead',
        `Exported Leads (${type === 'all' ? 'All' : 'Filtered'})`,
        `Admin exported ${dataset.length} lead inquiries to Excel spreadsheet.`
      );
    } catch (err) {
      console.error('Lead export error:', err);
    }
  };

  // Export Clients to Excel (.xlsx)
  const handleExportClientsExcel = async (type: 'all' | 'filtered') => {
    const dataset = type === 'all' ? clients : filteredClientsList;
    if (dataset.length === 0) return;
    try {
      await exportDatasetToExcel({
        filename: `launch_agency_clients_${type}_${Date.now()}`,
        sheetName: 'Clients',
        columns: [
          { key: 'id', header: 'Client ID' },
          { key: 'name', header: 'Full Name' },
          { key: 'email', header: 'Email Address' },
          { key: 'phone', header: 'Phone Number' },
          { key: 'company', header: 'Company / Organization' },
          { key: 'status', header: 'Client Status' },
          { key: 'services', header: 'Services' },
          { key: 'notes', header: 'Notes' },
        ],
        data: dataset.map((c) => ({
          id: c.id,
          name: c.name,
          email: c.email,
          phone: c.phone,
          company: c.company || '',
          status: c.status,
          services: (c.services || []).join(', '),
          notes: c.notes || '',
        })),
      });
      await logAuditAction(
        'client',
        `Exported Clients (${type === 'all' ? 'All' : 'Filtered'})`,
        `Admin exported ${dataset.length} client profiles to Excel spreadsheet.`
      );
    } catch (err) {
      console.error('Client export error:', err);
    }
  };

  // Service Request Count Calculation from Real Leads
  const getServiceRequestCount = (serviceTitle: string) => {
    return (leads || []).filter((l) =>
      l.services?.some((s) => (s || '').toLowerCase().includes((serviceTitle || '').toLowerCase()))
    ).length;
  };

  // Filtered Leads
  const filteredLeadsList = (leads || []).filter((l) => {
    if (!l) return false;
    const name = (l.name || '').toLowerCase();
    const email = (l.email || '').toLowerCase();
    const phone = (l.phone || '').toLowerCase();
    const company = (l.company || '').toLowerCase();
    const search = (leadSearch || '').toLowerCase().trim();

    const matchesSearch =
      !search ||
      name.includes(search) ||
      email.includes(search) ||
      phone.includes(search) ||
      company.includes(search);

    const matchesStatus = leadStatusFilter === 'all' || l.status === leadStatusFilter;
    const matchesService =
      leadServiceFilter === 'all' ||
      l.services?.some((s) => (s || '').toLowerCase().includes((leadServiceFilter || '').toLowerCase()));
    return matchesSearch && matchesStatus && matchesService;
  });

  // Filtered Clients
  const filteredClientsList = (clients || []).filter((c) => {
    if (!c) return false;
    const name = (c.name || '').toLowerCase();
    const email = (c.email || '').toLowerCase();
    const phone = (c.phone || '').toLowerCase();
    const company = (c.company || '').toLowerCase();
    const search = (clientSearch || '').toLowerCase().trim();

    const matchesSearch =
      !search ||
      name.includes(search) ||
      email.includes(search) ||
      phone.includes(search) ||
      company.includes(search);

    const matchesStatus = clientStatusFilter === 'all' || c.status === clientStatusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="fixed inset-0 z-[100] bg-neutral-950 text-white flex overflow-hidden font-sans">
      {/* Left Collapsible Sidebar */}
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        newLeadsCount={newLeads.length}
        activeProjectsCount={activeProjects.length}
        totalClientsCount={clients.length}
        totalUsersCount={users.length}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        adminName={adminName}
        adminRole={adminRole}
        onLogout={onLogout}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <AdminHeader
          activeTab={activeTab}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onQuickAction={(type) => {
            if (type === 'lead') {
              setActiveTab('leads');
            } else if (type === 'project') {
              setActiveTab('projects');
              setIsAddingProject(true);
            } else if (type === 'client') {
              setActiveTab('clients');
              setIsAddingClient(true);
            } else if (type === 'service') {
              setActiveTab('services');
              setIsAddingService(true);
            } else if (type === 'showcase') {
              setActiveTab('showcase');
              setIsAddingShowcase(true);
            }
          }}
          newLeads={newLeads}
          urgentProjects={urgentProjects}
          adminName={adminName}
          adminRole={adminRole}
          onLogout={onLogout}
          onCloseAdmin={onClose}
          onNavigateToLead={(leadId) => {
            const l = leads.find((item) => item.id === leadId);
            if (l) {
              setActiveTab('leads');
              setSelectedLead(l);
            }
          }}
        />

        {/* Scrollable View Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar">
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              {/* Metric Cards Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-neutral-900/90 border border-neutral-800 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">
                      {lang === 'ar' ? 'إجمالي الطلبات' : 'Total Inquiries'}
                    </p>
                    <p className="text-2xl font-black text-white mt-1">{leads.length}</p>
                    <p className="text-[10px] text-red-400 font-bold mt-1">
                      {lang === 'ar' ? 'محدث لحظياً في Firestore' : 'Real-time Firestore'}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-red-950/80 border border-red-800/80 flex items-center justify-center text-red-400">
                    <Inbox className="w-6 h-6" />
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-neutral-900/90 border border-neutral-800 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">
                      {lang === 'ar' ? 'طلبات جديدة' : 'New Leads'}
                    </p>
                    <p className="text-2xl font-black text-amber-400 mt-1">{newLeads.length}</p>
                    <p className="text-[10px] text-amber-500 font-bold mt-1">
                      {lang === 'ar' ? 'تتطلب المتابعة والرد' : 'Requires Follow-up'}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-amber-950/80 border border-amber-800/80 flex items-center justify-center text-amber-400">
                    <Clock className="w-6 h-6" />
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-neutral-900/90 border border-neutral-800 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">
                      {lang === 'ar' ? 'مشاريع قيد التنفيذ' : 'Active Projects'}
                    </p>
                    <p className="text-2xl font-black text-blue-400 mt-1">{activeProjects.length}</p>
                    <p className="text-[10px] text-blue-400 font-bold mt-1">
                      {lang === 'ar' ? 'مرحلة الإنتاج والتنفيذ' : 'In Production'}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-blue-950/80 border border-blue-800/80 flex items-center justify-center text-blue-400">
                    <Briefcase className="w-6 h-6" />
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-neutral-900/90 border border-neutral-800 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">
                      {lang === 'ar' ? 'إجمالي العملاء' : 'Total Clients'}
                    </p>
                    <p className="text-2xl font-black text-emerald-400 mt-1">{clients.length}</p>
                    <p className="text-[10px] text-emerald-400 font-bold mt-1">
                      {lang === 'ar' ? 'دليل العملاء النشط' : 'Directory Active'}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 border border-emerald-800/80 flex items-center justify-center text-emerald-400">
                    <Users className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* Real Charts Overview */}
              <LeadAnalyticsCharts leads={leads} />

              {/* Quick Recent Leads & Active Projects Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Unprocessed Leads Table */}
                <div className="p-5 rounded-2xl bg-neutral-900/90 border border-neutral-800 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <Inbox className="w-4 h-4 text-red-500" />
                      {lang === 'ar' ? 'أحدث الطلبات والاستفسارات' : 'Recent Inquiries'}
                    </h3>
                    <button
                      onClick={() => setActiveTab('leads')}
                      className="text-xs font-bold text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer"
                    >
                      <span>{lang === 'ar' ? 'عرض كل الطلبات' : 'View All Leads'}</span>
                      <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    {leads.length === 0 ? (
                      <p className="text-xs text-neutral-500 py-6 text-center">
                        {lang === 'ar' ? 'لا توجد طلبات واردة حتى الآن.' : 'No inquiries submitted yet.'}
                      </p>
                    ) : (
                      <table className="w-full text-left rtl:text-right text-xs">
                        <thead>
                          <tr className="border-b border-neutral-800 text-neutral-400 uppercase text-[10px]">
                            <th className="py-2 font-bold">{lang === 'ar' ? 'اسم العميل' : 'Client Name'}</th>
                            <th className="py-2 font-bold">{lang === 'ar' ? 'الخدمة' : 'Service'}</th>
                            <th className="py-2 font-bold">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                            <th className="py-2 text-right rtl:text-left font-bold">{lang === 'ar' ? 'الإجراء' : 'Action'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-800/60">
                          {leads.slice(0, 5).map((lead) => (
                            <tr key={lead.id} className="hover:bg-neutral-800/50 transition-colors">
                              <td className="py-2.5 font-semibold text-white truncate max-w-[120px]">
                                {lead.name}
                              </td>
                              <td className="py-2.5 text-neutral-300 truncate max-w-[100px]">
                                {lead.services?.[0] || lead.topic || (lang === 'ar' ? 'عام' : 'General')}
                              </td>
                              <td className="py-2.5">
                                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-neutral-800 text-neutral-300 border border-neutral-700">
                                  {lead.status}
                                </span>
                              </td>
                              <td className="py-2.5 text-right rtl:text-left">
                                <button
                                  onClick={() => setSelectedLead(lead)}
                                  className="text-red-400 hover:text-white font-bold cursor-pointer"
                                >
                                  {lang === 'ar' ? 'التفاصيل' : 'Details'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

                {/* Active Projects Widget */}
                <div className="p-5 rounded-2xl bg-neutral-900/90 border border-neutral-800 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-blue-500" />
                      {lang === 'ar' ? 'مشاريع قيد الإنتاج' : 'Production Projects'}
                    </h3>
                    <button
                      onClick={() => setActiveTab('projects')}
                      className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
                    >
                      <span>{lang === 'ar' ? 'إدارة المشاريع' : 'Manage Projects'}</span>
                      <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    {projects.length === 0 ? (
                      <p className="text-xs text-neutral-500 py-6 text-center">
                        {lang === 'ar' ? 'لا توجد مشاريع نشطة حالياً.' : 'No active projects created yet.'}
                      </p>
                    ) : (
                      projects.slice(0, 4).map((p) => (
                        <div key={p.id} className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-white">{p.projectName}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-blue-950 text-blue-400 border border-blue-800/50">
                              {p.status}
                            </span>
                          </div>
                          <div className="w-full bg-neutral-800 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-red-600 to-blue-500 h-full rounded-full"
                              style={{ width: `${p.progress}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-neutral-400">
                            <span>{lang === 'ar' ? 'العميل:' : 'Client:'} {p.clientName}</span>
                            <span>{lang === 'ar' ? 'الإنجاز:' : 'Progress:'} {p.progress}%</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LEADS & INQUIRIES */}
          {activeTab === 'leads' && (
            <div className="space-y-6">
              {/* Controls Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-neutral-900 border border-neutral-800">
                <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
                  {/* Search */}
                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5 rtl:left-auto rtl:right-3" />
                    <input
                      type="text"
                      value={leadSearch}
                      onChange={(e) => setLeadSearch(e.target.value)}
                      placeholder={lang === 'ar' ? 'بحث بالاسم، الإيميل، الهاتف، أو الشركة...' : 'Search lead name, email, phone...'}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-3 rtl:pl-3 rtl:pr-9 py-1.5 text-xs text-white placeholder-neutral-500 outline-none focus:border-red-500"
                    />
                  </div>

                  {/* Status Filter */}
                  <select
                    value={leadStatusFilter}
                    onChange={(e) => setLeadStatusFilter(e.target.value)}
                    className="bg-neutral-950 border border-neutral-800 text-white rounded-xl px-3 py-1.5 text-xs outline-none focus:border-red-500 font-semibold cursor-pointer"
                  >
                    <option value="all">{lang === 'ar' ? 'جميع الحالات' : 'All Statuses'}</option>
                    <option value="new">📥 {lang === 'ar' ? 'طلب جديد' : 'New'}</option>
                    <option value="contacted">📞 {lang === 'ar' ? 'تم التواصل' : 'Contacted'}</option>
                    <option value="proposal">📝 {lang === 'ar' ? 'أرسل عرض سعر' : 'Proposal Sent'}</option>
                    <option value="in_progress">⚡ {lang === 'ar' ? 'قيد التنفيذ' : 'In Progress'}</option>
                    <option value="completed">✅ {lang === 'ar' ? 'مكتمل' : 'Completed'}</option>
                    <option value="cancelled">❌ {lang === 'ar' ? 'ملغي' : 'Cancelled'}</option>
                  </select>

                  {/* Service Filter */}
                  <select
                    value={leadServiceFilter}
                    onChange={(e) => setLeadServiceFilter(e.target.value)}
                    className="bg-neutral-950 border border-neutral-800 text-white rounded-xl px-3 py-1.5 text-xs outline-none focus:border-red-500 font-semibold cursor-pointer"
                  >
                    <option value="all">{lang === 'ar' ? 'جميع الخدمات' : 'All Services'}</option>
                    <option value="Artificial Intelligence">{lang === 'ar' ? 'الذكاء الاصطناعي' : 'Artificial Intelligence'}</option>
                    <option value="Programming">{lang === 'ar' ? 'البرمجة والمواقع' : 'Programming & Web'}</option>
                    <option value="Graphic Design">{lang === 'ar' ? 'التصميم الجرافيكي' : 'Graphic Design'}</option>
                    <option value="Video Editing">{lang === 'ar' ? 'المونتاج وصناعة الفيديو' : 'Video Editing'}</option>
                    <option value="Media Buying">{lang === 'ar' ? 'الإعلانات والـ Media Buying' : 'Media Buying & Ads'}</option>
                    <option value="Future Services">{lang === 'ar' ? 'خدمات المستقبل' : 'Future Services'}</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  {/* View Mode Switcher */}
                  <div className="flex items-center bg-neutral-950 p-1 rounded-xl border border-neutral-800">
                    <button
                      onClick={() => setLeadsViewMode('kanban')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        leadsViewMode === 'kanban'
                          ? 'bg-red-600 text-white'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {lang === 'ar' ? 'لوحة كانبان' : 'Kanban Board'}
                    </button>
                    <button
                      onClick={() => setLeadsViewMode('table')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        leadsViewMode === 'table'
                          ? 'bg-red-600 text-white'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {lang === 'ar' ? 'جدول الطلبات' : 'Table View'}
                    </button>
                  </div>

                  {/* Export Excel (.xlsx) Dropdown */}
                  <div className="flex items-center gap-1 bg-neutral-950 p-0.5 rounded-xl border border-neutral-800">
                    <button
                      onClick={() => handleExportLeadsExcel('filtered')}
                      title={lang === 'ar' ? 'تصدير النتائج الحالية إلى إكسيل' : 'Export current filtered leads to Excel'}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-neutral-800 text-neutral-300 font-bold text-xs transition-colors cursor-pointer"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{lang === 'ar' ? 'تصدير المصفى' : 'Export Filtered'}</span>
                    </button>
                    <button
                      onClick={() => handleExportLeadsExcel('all')}
                      title={lang === 'ar' ? 'تصدير كامل الطلبات إلى إكسيل' : 'Export all leads to Excel'}
                      className="px-2 py-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white font-bold text-xs transition-colors cursor-pointer border-l rtl:border-l-0 rtl:border-r border-neutral-800"
                    >
                      <span>{lang === 'ar' ? 'الكل' : 'All'}</span>
                    </button>
                  </div>

                  {/* Add New Lead */}
                  <button
                    onClick={() => setIsAddingLead(true)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs shadow-md shadow-red-600/30 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'إضافة طلب' : 'Add Lead'}</span>
                  </button>
                </div>
              </div>

              {/* KANBAN PIPELINE VIEW */}
              {leadsViewMode === 'kanban' && (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 overflow-x-auto pb-4 custom-scrollbar">
                  {[
                    { id: 'new', label: lang === 'ar' ? '📥 طلب جديد' : '📥 New Inquiry', color: 'border-red-500/50 bg-red-950/20' },
                    { id: 'contacted', label: lang === 'ar' ? '📞 تم التواصل' : '📞 Contacted', color: 'border-amber-500/50 bg-amber-950/20' },
                    { id: 'proposal', label: lang === 'ar' ? '📝 تم إرسال العرض' : '📝 Proposal Sent', color: 'border-blue-500/50 bg-blue-950/20' },
                    { id: 'in_progress', label: lang === 'ar' ? '⚡ قيد التنفيذ' : '⚡ In Progress', color: 'border-purple-500/50 bg-purple-950/20' },
                    { id: 'completed', label: lang === 'ar' ? '✅ تم التعاقد / منتهي' : '✅ Completed', color: 'border-emerald-500/50 bg-emerald-950/20' },
                    { id: 'cancelled', label: lang === 'ar' ? '❌ ملغي / غير مهتم' : '❌ Cancelled', color: 'border-neutral-700 bg-neutral-900/50' },
                  ].map((col) => {
                    const colLeads = filteredLeadsList.filter((l) => l.status === col.id);
                    return (
                      <div
                        key={col.id}
                        className={`p-3 rounded-2xl border ${col.color} min-w-[220px] flex flex-col h-[600px] bg-neutral-900/40`}
                      >
                        <div className="flex items-center justify-between pb-2 mb-3 border-b border-neutral-800">
                          <span className="text-xs font-bold text-white">{col.label}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-300 font-bold">
                            {colLeads.length}
                          </span>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-2.5 custom-scrollbar pr-1 rtl:pr-0 rtl:pl-1">
                          {colLeads.length === 0 ? (
                            <div className="text-center text-[11px] text-neutral-600 py-8 italic">
                              {lang === 'ar' ? 'لا توجد طلبات في هذه المرحلة' : 'No items in stage'}
                            </div>
                          ) : (
                            colLeads.map((item) => (
                              <div
                                key={item.id}
                                className="p-3 rounded-xl bg-neutral-950 hover:bg-neutral-800/90 border border-neutral-800 shadow-md transition-all group"
                              >
                                <div className="flex items-center justify-between mb-1" onClick={() => setSelectedLead(item)}>
                                  <span className="text-[10px] text-neutral-400 font-semibold cursor-pointer">#{item.id}</span>
                                  {item.budget && (
                                    <span className="text-[10px] font-bold text-emerald-400">${item.budget}</span>
                                  )}
                                </div>
                                <h4
                                  onClick={() => setSelectedLead(item)}
                                  className="text-xs font-extrabold text-white group-hover:text-red-400 transition-colors truncate cursor-pointer"
                                >
                                  {item.name}
                                </h4>
                                <p onClick={() => setSelectedLead(item)} className="text-[11px] text-neutral-400 truncate cursor-pointer">{item.email}</p>

                                {item.phone && (
                                  <div className="mt-2 flex items-center justify-between">
                                    <span className="text-[10px] text-neutral-500 font-mono truncate">{item.phone}</span>
                                    <WhatsAppButton phone={item.phone} name={item.name} size="sm" />
                                  </div>
                                )}

                                {item.services && item.services.length > 0 && (
                                  <div onClick={() => setSelectedLead(item)} className="mt-2 flex flex-wrap gap-1 cursor-pointer">
                                    {item.services.slice(0, 2).map((s, idx) => (
                                      <span
                                        key={idx}
                                        className="text-[9px] px-1.5 py-0.5 rounded bg-neutral-900 text-neutral-300 font-bold border border-neutral-800 truncate"
                                      >
                                        {s}
                                      </span>
                                    ))}
                                  </div>
                                )}

                                {/* Quick Stage Change Dropdown */}
                                <div className="mt-2.5 pt-2 border-t border-neutral-800/80 flex items-center justify-between text-[10px]">
                                  <select
                                    value={item.status}
                                    onChange={(e) => updateLeadStatus(item.id, e.target.value as any)}
                                    className="bg-neutral-900 text-neutral-300 border border-neutral-800 rounded px-1.5 py-0.5 text-[10px] outline-none focus:border-red-500 font-semibold cursor-pointer"
                                  >
                                    <option value="new">📥 {lang === 'ar' ? 'جديد' : 'New'}</option>
                                    <option value="contacted">📞 {lang === 'ar' ? 'تم التواصل' : 'Contacted'}</option>
                                    <option value="proposal">📝 {lang === 'ar' ? 'عرض سعر' : 'Proposal'}</option>
                                    <option value="in_progress">⚡ {lang === 'ar' ? 'جاري' : 'Progress'}</option>
                                    <option value="completed">✅ {lang === 'ar' ? 'مكتمل' : 'Done'}</option>
                                    <option value="cancelled">❌ {lang === 'ar' ? 'ملغي' : 'Cancel'}</option>
                                  </select>

                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedLead(item);
                                    }}
                                    className="text-red-400 hover:text-white font-bold cursor-pointer"
                                  >
                                    {lang === 'ar' ? 'التفاصيل' : 'Details'}
                                  </button>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TABLE VIEW */}
              {leadsViewMode === 'table' && (
                <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 overflow-x-auto shadow-xl">
                  <table className="w-full text-left rtl:text-right text-xs">
                    <thead>
                      <tr className="border-b border-neutral-800 text-neutral-400 uppercase text-[10px]">
                        <th className="py-3 px-2 font-bold">{lang === 'ar' ? 'اسم العميل' : 'Client Name'}</th>
                        <th className="py-3 px-2 font-bold">{lang === 'ar' ? 'بيانات التواصل' : 'Contact'}</th>
                        <th className="py-3 px-2 font-bold">{lang === 'ar' ? 'الخدمات المطلوبة' : 'Services'}</th>
                        <th className="py-3 px-2 font-bold">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                        <th className="py-3 px-2 font-bold">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                        <th className="py-3 px-2 text-right rtl:text-left font-bold">{lang === 'ar' ? 'الإجراءات' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-800/60">
                      {filteredLeadsList.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-8 text-neutral-500">
                            {lang === 'ar' ? 'لا توجد طلبات مطابقة لبحثك.' : 'No matching leads found.'}
                          </td>
                        </tr>
                      ) : (
                        filteredLeadsList.map((lead) => (
                          <tr key={lead.id} className="hover:bg-neutral-800/50 transition-colors">
                            <td className="py-3 px-2 font-bold text-white">{lead.name}</td>
                            <td className="py-3 px-2 text-neutral-300">
                              <div>{lead.email}</div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-[10px] text-neutral-500 font-mono">{lead.phone}</span>
                                {lead.phone && <WhatsAppButton phone={lead.phone} name={lead.name} size="sm" />}
                              </div>
                            </td>
                            <td className="py-3 px-2 text-neutral-300">
                              {(lead.services || []).join(', ') || lead.topic || (lang === 'ar' ? 'عام' : 'N/A')}
                            </td>
                            <td className="py-3 px-2">
                              <select
                                value={lead.status}
                                onChange={(e) => updateLeadStatus(lead.id, e.target.value as any)}
                                className="bg-neutral-950 border border-neutral-800 text-white rounded-lg px-2 py-1 text-[11px] font-semibold outline-none focus:border-red-500 cursor-pointer"
                              >
                                <option value="new">📥 {lang === 'ar' ? 'جديد' : 'New'}</option>
                                <option value="contacted">📞 {lang === 'ar' ? 'تم التواصل' : 'Contacted'}</option>
                                <option value="proposal">📝 {lang === 'ar' ? 'عرض سعر' : 'Proposal'}</option>
                                <option value="in_progress">⚡ {lang === 'ar' ? 'جاري التنفيذ' : 'In Progress'}</option>
                                <option value="completed">✅ {lang === 'ar' ? 'مكتمل' : 'Completed'}</option>
                                <option value="cancelled">❌ {lang === 'ar' ? 'ملغي' : 'Cancelled'}</option>
                              </select>
                            </td>
                            <td className="py-3 px-2 text-neutral-400">{lead.date || (lang === 'ar' ? 'حديث' : 'Recent')}</td>
                            <td className="py-3 px-2 text-right rtl:text-left">
                              <button
                                onClick={() => setSelectedLead(lead)}
                                className="px-3 py-1 rounded-lg bg-red-600 text-white font-bold text-[11px] hover:bg-red-700 transition-colors cursor-pointer"
                              >
                                {lang === 'ar' ? 'عرض ومراجعة' : 'Review'}
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CLIENTS DIRECTORY */}
          {activeTab === 'clients' && (
            <div className="space-y-6">
              {/* Header with Title & Action Buttons */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-emerald-400" />
                    {lang === 'ar' ? 'دليل وسجل عملاء الوكالة (CRM)' : 'Agency Clients & CRM Directory'}
                  </h2>
                  <p className="text-xs text-neutral-400">
                    {lang === 'ar'
                      ? 'قاعدة بيانات شاملة للعملاء مع دعم الاستيراد والتصدير عبر الإكسيل والتواصل السريع عبر واتساب'
                      : 'Comprehensive CRM client directory with Excel import/export and instant WhatsApp outreach'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Excel Import Button */}
                  <button
                    onClick={() => setIsExcelImportOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600/90 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'استيراد إكسيل' : 'Import Excel'}</span>
                  </button>

                  {/* Excel Export Buttons */}
                  <div className="flex items-center gap-1 bg-neutral-900 p-0.5 rounded-xl border border-neutral-800">
                    <button
                      onClick={() => handleExportClientsExcel('filtered')}
                      title={lang === 'ar' ? 'تصدير العملاء المصفين إلى إكسيل' : 'Export filtered clients to Excel'}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-neutral-800 text-neutral-300 font-bold text-xs transition-colors cursor-pointer"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{lang === 'ar' ? 'تصدير المصفى' : 'Export Filtered'}</span>
                    </button>
                    <button
                      onClick={() => handleExportClientsExcel('all')}
                      title={lang === 'ar' ? 'تصدير جميع العملاء إلى إكسيل' : 'Export all clients to Excel'}
                      className="px-2 py-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white font-bold text-xs transition-colors cursor-pointer border-l rtl:border-l-0 rtl:border-r border-neutral-800"
                    >
                      <span>{lang === 'ar' ? 'الكل' : 'All'}</span>
                    </button>
                  </div>

                  {/* Add Client Button */}
                  <button
                    onClick={() => {
                      setEditingClient(null);
                      setIsAddingClient(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-lg shadow-red-600/20 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'إضافة عميل' : 'Add Client'}</span>
                  </button>
                </div>
              </div>

              {/* Filters & Search Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-neutral-900 border border-neutral-800">
                <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
                  {/* Search */}
                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5 rtl:left-auto rtl:right-3" />
                    <input
                      type="text"
                      value={clientSearch}
                      onChange={(e) => setClientSearch(e.target.value)}
                      placeholder={lang === 'ar' ? 'بحث بالاسم، البريد، الهاتف، أو اسم الشركة...' : 'Search clients by name, email, phone, company...'}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-3 rtl:pl-3 rtl:pr-9 py-1.5 text-xs text-white placeholder-neutral-500 outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Status Filter */}
                  <select
                    value={clientStatusFilter}
                    onChange={(e) => setClientStatusFilter(e.target.value)}
                    className="bg-neutral-950 border border-neutral-800 text-white rounded-xl px-3 py-1.5 text-xs outline-none focus:border-emerald-500 font-semibold cursor-pointer"
                  >
                    <option value="all">{lang === 'ar' ? 'جميع الحالات' : 'All Statuses'}</option>
                    <option value="active">🟢 {lang === 'ar' ? 'عميل نشط (Active)' : 'Active Client'}</option>
                    <option value="vip">⭐ {lang === 'ar' ? 'عميل VIP (VIP)' : 'VIP Client'}</option>
                    <option value="lead_converted">🔄 {lang === 'ar' ? 'محول من طلب (Converted)' : 'Lead Converted'}</option>
                    <option value="inactive">⚪ {lang === 'ar' ? 'غير نشط (Inactive)' : 'Inactive'}</option>
                  </select>
                </div>

                {/* View Mode Switcher */}
                <div className="flex items-center bg-neutral-950 p-1 rounded-xl border border-neutral-800">
                  <button
                    onClick={() => setClientViewMode('grid')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      clientViewMode === 'grid' ? 'bg-emerald-600 text-white' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {lang === 'ar' ? 'شبكة بطاقات' : 'Grid'}
                  </button>
                  <button
                    onClick={() => setClientViewMode('table')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      clientViewMode === 'table' ? 'bg-emerald-600 text-white' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {lang === 'ar' ? 'جدول بيانات' : 'Table'}
                  </button>
                </div>
              </div>

              {/* GRID VIEW */}
              {clientViewMode === 'grid' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredClientsList.length === 0 ? (
                    <div className="col-span-full text-center py-12 text-neutral-500 bg-neutral-900 rounded-2xl border border-neutral-800">
                      <Users className="w-8 h-8 mx-auto text-neutral-700 mb-2" />
                      <p className="text-xs font-bold text-neutral-400">
                        {lang === 'ar' ? 'لا يوجد عملاء مطابقين للبحث' : 'No matching clients found'}
                      </p>
                      <p className="text-[11px] text-neutral-600 mt-1">
                        {lang === 'ar' ? 'يمكنك إضافة عميل جديد أو استيراد ملف إكسيل' : 'Add a client or import from Excel spreadsheet'}
                      </p>
                    </div>
                  ) : (
                    filteredClientsList.map((c) => (
                      <div key={c.id} className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3 shadow-lg hover:border-neutral-700 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-800/80 flex items-center justify-center font-extrabold text-xs text-emerald-400">
                              {(c.name || 'Client').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <span className="text-xs font-extrabold text-white truncate block">{c.name || 'Unnamed Client'}</span>
                              {c.company && <span className="text-[10px] text-neutral-400 block">{c.company}</span>}
                            </div>
                          </div>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                            c.status === 'active' ? 'bg-emerald-950 text-emerald-400 border-emerald-800/50' :
                            c.status === 'vip' ? 'bg-amber-950 text-amber-400 border-amber-800/50' :
                            c.status === 'lead_converted' ? 'bg-blue-950 text-blue-400 border-blue-800/50' :
                            'bg-neutral-800 text-neutral-300 border-neutral-700'
                          }`}>
                            {c.status}
                          </span>
                        </div>

                        <div className="text-xs text-neutral-400 space-y-1.5 pt-1">
                          {c.email && (
                            <div className="flex items-center gap-1.5 truncate">
                              <Mail className="w-3 h-3 text-neutral-500 shrink-0" />
                              <span className="truncate">{c.email}</span>
                            </div>
                          )}
                          {c.phone && (
                            <div className="flex items-center justify-between gap-2 pt-0.5">
                              <div className="flex items-center gap-1.5 text-neutral-300 font-mono text-[11px] truncate">
                                <Phone className="w-3 h-3 text-neutral-500 shrink-0" />
                                <span>{c.phone}</span>
                              </div>
                              <WhatsAppButton phone={c.phone} name={c.name} size="sm" />
                            </div>
                          )}
                          {c.services && c.services.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {c.services.map((s, idx) => (
                                <span key={idx} className="text-[9px] px-1.5 py-0.5 rounded bg-neutral-950 text-neutral-400 border border-neutral-800">
                                  {s}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between">
                          <span className="text-[10px] text-neutral-500 font-mono">ID: {c.id}</span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setEditingClient(c);
                                setIsAddingClient(true);
                              }}
                              className="p-1 text-neutral-400 hover:text-white cursor-pointer"
                              title={lang === 'ar' ? 'تعديل العميل' : 'Edit Client'}
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setDeleteModalState({
                                  isOpen: true,
                                  title: lang === 'ar' ? 'حذف العميل' : 'Delete Client',
                                  message: lang === 'ar'
                                    ? `هل أنت متأكد من حذف العميل "${c.name}" بشكل نهائي؟`
                                    : `Are you sure you want to delete client "${c.name}"?`,
                                  itemLabel: `${c.name} (${c.email})`,
                                  confirmText: lang === 'ar' ? 'حذف العميل' : 'Delete Client',
                                  onConfirm: () => deleteClient(c.id),
                                });
                              }}
                              className="p-1 text-neutral-400 hover:text-red-400 cursor-pointer"
                              title={lang === 'ar' ? 'حذف' : 'Delete'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TABLE VIEW */}
              {clientViewMode === 'table' && (
                <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 overflow-x-auto shadow-xl">
                  <table className="w-full text-left rtl:text-right text-xs">
                    <thead>
                      <tr className="border-b border-neutral-800 text-neutral-400 uppercase text-[10px]">
                        <th className="py-3 px-3 font-bold">{lang === 'ar' ? 'الاسم' : 'Client Name'}</th>
                        <th className="py-3 px-3 font-bold">{lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}</th>
                        <th className="py-3 px-3 font-bold">{lang === 'ar' ? 'رقم الهاتف / واتساب' : 'Phone / WhatsApp'}</th>
                        <th className="py-3 px-3 font-bold">{lang === 'ar' ? 'الشركة' : 'Company'}</th>
                        <th className="py-3 px-3 font-bold">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                        <th className="py-3 px-3 text-right rtl:text-left font-bold">{lang === 'ar' ? 'الإجراءات' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-800/60">
                      {filteredClientsList.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-8 text-neutral-500">
                            {lang === 'ar' ? 'لا يوجد عملاء مطابقين للبحث.' : 'No matching clients found.'}
                          </td>
                        </tr>
                      ) : (
                        filteredClientsList.map((c) => (
                          <tr key={c.id} className="hover:bg-neutral-800/50 transition-colors">
                            <td className="py-3 px-3 font-bold text-white flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-800/80 flex items-center justify-center font-extrabold text-xs text-emerald-400">
                                {c.name.charAt(0).toUpperCase()}
                              </div>
                              <span>{c.name}</span>
                            </td>
                            <td className="py-3 px-3 text-neutral-300 font-mono text-[11px]">{c.email || '—'}</td>
                            <td className="py-3 px-3">
                              {c.phone ? (
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-[11px] text-neutral-300">{c.phone}</span>
                                  <WhatsAppButton phone={c.phone} name={c.name} size="sm" />
                                </div>
                              ) : (
                                <span className="text-neutral-500">—</span>
                              )}
                            </td>
                            <td className="py-3 px-3 text-neutral-400">{c.company || '—'}</td>
                            <td className="py-3 px-3">
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                                c.status === 'active' ? 'bg-emerald-950 text-emerald-400 border-emerald-800/50' :
                                c.status === 'vip' ? 'bg-amber-950 text-amber-400 border-amber-800/50' :
                                c.status === 'lead_converted' ? 'bg-blue-950 text-blue-400 border-blue-800/50' :
                                'bg-neutral-800 text-neutral-300 border-neutral-700'
                              }`}>
                                {c.status}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right rtl:text-left">
                              <div className="flex items-center justify-end rtl:justify-start gap-1.5">
                                <button
                                  onClick={() => {
                                    setEditingClient(c);
                                    setIsAddingClient(true);
                                  }}
                                  className="p-1.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 transition-colors"
                                  title={lang === 'ar' ? 'تعديل' : 'Edit'}
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    setDeleteModalState({
                                      isOpen: true,
                                      title: lang === 'ar' ? 'حذف العميل' : 'Delete Client',
                                      message: lang === 'ar'
                                        ? `هل أنت متأكد من حذف العميل "${c.name}" نهائياً؟`
                                        : `Are you sure you want to delete client "${c.name}"?`,
                                      itemLabel: `${c.name} (${c.email})`,
                                      confirmText: lang === 'ar' ? 'حذف العميل' : 'Delete Client',
                                      onConfirm: () => deleteClient(c.id),
                                    });
                                  }}
                                  className="p-1.5 rounded-lg bg-neutral-950 hover:bg-red-950/80 text-neutral-400 hover:text-red-400 border border-neutral-800 transition-colors cursor-pointer"
                                  title={lang === 'ar' ? 'حذف' : 'Delete'}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: AGENCY PROJECTS */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-blue-400" />
                    {lang === 'ar' ? 'مشاريع ومهام الوكالة' : 'Agency Deliverable Projects'}
                  </h2>
                  <p className="text-xs text-neutral-400">
                    {lang === 'ar'
                      ? 'متابعة المشاريع الجارية، نسب الإنجاز، مواعيد التسليم، وإسناد الفرق'
                      : 'Active client projects, team assignments, and progress tracking'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingProject(null);
                    setIsAddingProject(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-lg shadow-red-600/20 cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'مشروع جديد' : 'New Project'}</span>
                </button>
              </div>

              {/* Projects Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {projects.length === 0 ? (
                  <div className="col-span-full text-center py-12 text-neutral-500 bg-neutral-900 rounded-2xl border border-neutral-800">
                    <Briefcase className="w-8 h-8 mx-auto text-neutral-700 mb-2" />
                    <p className="text-xs font-bold text-neutral-400">
                      {lang === 'ar' ? 'لا توجد مشاريع مضافة حتى الآن' : 'No agency projects created yet'}
                    </p>
                    <p className="text-[11px] text-neutral-600 mt-1">
                      {lang === 'ar' ? 'أنشئ مشاريع لمتابعة تسليم المهام ومواعيد انتهاء المشاريع' : 'Create projects to track client deliverables and deadlines'}
                    </p>
                  </div>
                ) : (
                  projects.map((p) => (
                    <div key={p.id} className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3 shadow-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-extrabold text-white truncate">{p.projectName}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          p.priority === 'urgent' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-blue-950 text-blue-400'
                        }`}>
                          {p.priority}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400">
                        {lang === 'ar' ? 'العميل:' : 'Client:'} <strong className="text-white">{p.clientName}</strong>
                      </p>
                      <p className="text-xs text-neutral-400">
                        {lang === 'ar' ? 'الخدمة:' : 'Service:'} {p.service}
                      </p>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-neutral-400 font-bold">
                          <span>{lang === 'ar' ? 'نسبة الإنجاز' : 'Progress'}</span>
                          <span>{p.progress}%</span>
                        </div>
                        <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
                          <div className="bg-gradient-to-r from-red-600 to-blue-500 h-full rounded-full transition-all" style={{ width: `${p.progress}%` }} />
                        </div>
                        <div className="flex items-center gap-1.5 pt-1">
                          <button
                            onClick={() => saveProject({ ...p, progress: Math.min(100, p.progress + 25), status: p.progress + 25 >= 100 ? 'completed' : p.status })}
                            className="px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] text-neutral-300 font-bold cursor-pointer transition-colors"
                          >
                            +25%
                          </button>
                          <button
                            onClick={() => saveProject({ ...p, progress: Math.max(0, p.progress - 25) })}
                            className="px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] text-neutral-300 font-bold cursor-pointer transition-colors"
                          >
                            -25%
                          </button>
                          <button
                            onClick={() => saveProject({ ...p, progress: 100, status: 'completed' })}
                            className="px-2 py-0.5 rounded bg-emerald-950 hover:bg-emerald-900 border border-emerald-800/80 text-[10px] text-emerald-400 font-bold cursor-pointer transition-colors"
                          >
                            {lang === 'ar' ? 'مكتمل ✅' : 'Complete ✅'}
                          </button>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-neutral-800/80 flex items-center justify-between text-xs text-neutral-400">
                        <span>{lang === 'ar' ? 'التسليم:' : 'Deadline:'} {p.deadline || (lang === 'ar' ? 'قيد التحديد' : 'Pending')}</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingProject(p);
                              setIsAddingProject(true);
                            }}
                            className="p-1 hover:text-white cursor-pointer"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setDeleteModalState({
                                isOpen: true,
                                title: lang === 'ar' ? 'حذف المشروع' : 'Delete Project',
                                message: lang === 'ar'
                                  ? `هل أنت متأكد من حذف المشروع "${p.projectName}" نهائياً؟`
                                  : `Are you sure you want to delete project "${p.projectName}"?`,
                                itemLabel: p.projectName,
                                confirmText: lang === 'ar' ? 'حذف المشروع' : 'Delete Project',
                                onConfirm: () => deleteProject(p.id),
                              });
                            }}
                            className="p-1 hover:text-red-400 cursor-pointer"
                            title={lang === 'ar' ? 'حذف' : 'Delete'}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 5: SERVICES MANAGER (Preserving all 6 Core Services) */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-red-500" />
                    {lang === 'ar' ? 'إدارة خدمات الوكالة الأساسية' : 'Core Agency Services Manager'}
                  </h2>
                  <p className="text-xs text-neutral-400">
                    {lang === 'ar'
                      ? 'الخدمات الأساسية الست التي تقدمها وكالة LAUNCH للعملاء'
                      : 'The 6 non-negotiable core services provided by LAUNCH'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingService(null);
                    setIsAddingService(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-lg shadow-red-600/20 cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'إضافة خدمة مخصصة' : 'Add Custom Service'}</span>
                </button>
              </div>

              {/* Service Cards List */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {services.map((service) => {
                  const reqCount = getServiceRequestCount(service.title);
                  return (
                    <div key={service.id} className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3 relative group shadow-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-red-500 uppercase tracking-wider">{service.category}</span>
                        <div className="flex items-center gap-1.5">
                          {service.active === false && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400 font-bold border border-neutral-700">
                              {lang === 'ar' ? 'مخفية' : 'Hidden'}
                            </span>
                          )}
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-950 text-red-400 font-bold border border-red-800/60">
                            {reqCount} {lang === 'ar' ? 'طلب' : 'Requests'}
                          </span>
                        </div>
                      </div>
                      <h3 className="text-base font-extrabold text-white">{service.title}</h3>
                      <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">{service.description}</p>

                      {/* Display Technologies / Tools Tags on Service Card */}
                      {service.technologies && service.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {service.technologies.map((tech, tIdx) => (
                            <span
                              key={tIdx}
                              className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-950 text-red-300 border border-red-900/40"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="pt-3 border-t border-neutral-800 flex items-center justify-between">
                        <span className="text-[10px] text-neutral-500 font-mono">ID: {service.id}</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingService(service);
                              setIsAddingService(true);
                            }}
                            className="p-1.5 rounded-lg bg-neutral-800 text-neutral-300 hover:text-white cursor-pointer"
                            title={lang === 'ar' ? 'تعديل الخدمة والوسوم' : 'Edit Service & Tags'}
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setDeleteModalState({
                                isOpen: true,
                                title: lang === 'ar' ? 'حذف الخدمة' : 'Delete Service',
                                message: lang === 'ar'
                                  ? `هل أنت متأكد من حذف الخدمة "${service.title}" من القائمة؟`
                                  : `Are you sure you want to delete service "${service.title}"?`,
                                itemLabel: service.title,
                                confirmText: lang === 'ar' ? 'حذف الخدمة' : 'Delete Service',
                                onConfirm: () => deleteServiceItem(service.id),
                              });
                            }}
                            className="p-1.5 rounded-lg bg-neutral-800 text-neutral-300 hover:text-red-400 cursor-pointer"
                            title={lang === 'ar' ? 'حذف' : 'Delete'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 6: PORTFOLIO SHOWCASE */}
          {activeTab === 'showcase' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Layers className="w-5 h-5 text-purple-400" />
                    {lang === 'ar' ? 'معرض الأعمال والمشاريع السابقة' : 'Portfolio Showcase Reel'}
                  </h2>
                  <p className="text-xs text-neutral-400">
                    {lang === 'ar'
                      ? 'دراسات الحالة ونماذج الأعمال المميزة المعروضة في الصفحة الرئيسية'
                      : 'Public agency case studies and featured work items'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingShowcase(null);
                    setIsAddingShowcase(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-lg shadow-red-600/20 cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'إضافة عمل للمعرض' : 'Add Showcase Project'}</span>
                </button>
              </div>

              {/* Showcase Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {showcase.length === 0 ? (
                  <div className="col-span-full text-center py-12 text-neutral-500 bg-neutral-900 rounded-2xl border border-neutral-800">
                    <Layers className="w-8 h-8 mx-auto text-neutral-700 mb-2" />
                    <p className="text-xs font-bold text-neutral-400">
                      {lang === 'ar' ? 'لا توجد عناصر في معرض الأعمال' : 'No portfolio items published yet'}
                    </p>
                    <p className="text-[11px] text-neutral-600 mt-1">
                      {lang === 'ar' ? 'أضف أعمال ومشاريع منجزة لرفع معدل التحويل والمصداقية' : 'Add showcase items to build trust with new agency leads'}
                    </p>
                  </div>
                ) : (
                  showcase.map((item) => (
                    <div key={item.id} className="rounded-2xl bg-neutral-900 border border-neutral-800 overflow-hidden shadow-lg space-y-3 group">
                      <div className="h-44 bg-neutral-950 relative overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <span className="absolute top-3 left-3 rtl:left-auto rtl:right-3 text-[10px] px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-md text-white font-bold border border-white/10">
                          {item.category}
                        </span>
                      </div>
                      <div className="p-4 pt-1 space-y-2">
                        <h4 className="text-sm font-extrabold text-white">{item.title}</h4>
                        <p className="text-xs text-neutral-400 line-clamp-2">{item.description}</p>
                        {item.client && (
                          <p className="text-[11px] text-neutral-500">
                            {lang === 'ar' ? 'العميل:' : 'Client:'} <span className="text-neutral-300 font-semibold">{item.client}</span>
                          </p>
                        )}
                        <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between">
                          <span className="text-[10px] text-neutral-500 font-mono">ID: {item.id}</span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setEditingShowcase(item);
                                setIsAddingShowcase(true);
                              }}
                              className="p-1 text-neutral-400 hover:text-white cursor-pointer"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setDeleteModalState({
                                  isOpen: true,
                                  title: lang === 'ar' ? 'حذف عمل من المعرض' : 'Delete Showcase Project',
                                  message: lang === 'ar'
                                    ? `هل أنت متأكد من حذف العمل "${item.title}" من معرض الأعمال؟`
                                    : `Are you sure you want to delete "${item.title}" from showcase?`,
                                  itemLabel: item.title,
                                  confirmText: lang === 'ar' ? 'حذف العمل' : 'Delete Project',
                                  onConfirm: () => deleteShowcaseItem(item.id),
                                });
                              }}
                              className="p-1 text-neutral-400 hover:text-red-400 cursor-pointer"
                              title={lang === 'ar' ? 'حذف' : 'Delete'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 7: TESTIMONIALS & REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-400" />
                    {lang === 'ar' ? 'آراء وتقييمات العملاء' : 'Client Testimonials & Reviews'}
                  </h2>
                  <p className="text-xs text-neutral-400">
                    {lang === 'ar'
                      ? 'شهادات وتقييمات العملاء المعروضة لبناء الثقة'
                      : 'Authentic client feedback displayed on the public landing page'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingReview(null);
                    setIsAddingReview(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-lg shadow-red-600/20 cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'إضافة تقييم' : 'Add Testimonial'}</span>
                </button>
              </div>

              {/* Reviews Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {reviews.length === 0 ? (
                  <div className="col-span-full text-center py-12 text-neutral-500 bg-neutral-900 rounded-2xl border border-neutral-800">
                    <Star className="w-8 h-8 mx-auto text-neutral-700 mb-2" />
                    <p className="text-xs font-bold text-neutral-400">
                      {lang === 'ar' ? 'لا توجد تقييمات مضافة' : 'No testimonials added yet'}
                    </p>
                  </div>
                ) : (
                  reviews.map((t) => (
                    <div key={t.id} className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3 shadow-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-red-950 text-red-400 flex items-center justify-center font-bold text-xs border border-red-800/60">
                            {t.name.charAt(0)}
                          </div>
                          <div>
                            <h4 className="text-xs font-extrabold text-white">{t.name}</h4>
                            <p className="text-[10px] text-neutral-400">{t.role} {t.company ? `• ${t.company}` : ''}</p>
                          </div>
                        </div>
                        <div className="flex items-center text-amber-400 text-xs">
                          {Array.from({ length: t.rating || 5 }).map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-amber-400" />
                          ))}
                        </div>
                      </div>

                      <p className="text-xs text-neutral-300 italic leading-relaxed">"{t.comment}"</p>

                      <div className="pt-2 border-t border-neutral-800 flex items-center justify-between">
                        <span className="text-[10px] text-neutral-500">ID: {t.id}</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingReview(t);
                              setIsAddingReview(true);
                            }}
                            className="p-1 text-neutral-400 hover:text-white cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setDeleteModalState({
                                isOpen: true,
                                title: lang === 'ar' ? 'حذف التقييم' : 'Delete Testimonial',
                                message: lang === 'ar'
                                  ? `هل أنت متأكد من حذف تقييم العميل "${t.name}"؟`
                                  : `Are you sure you want to delete testimonial by "${t.name}"?`,
                                itemLabel: `${t.name} (${t.company || t.role})`,
                                confirmText: lang === 'ar' ? 'حذف التقييم' : 'Delete Testimonial',
                                onConfirm: () => deleteReviewItem(t.id),
                              });
                            }}
                            className="p-1 text-neutral-400 hover:text-red-400 cursor-pointer"
                            title={lang === 'ar' ? 'حذف' : 'Delete'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 8: BRAND PARTNERS */}
          {activeTab === 'partners' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-cyan-400" />
                    {lang === 'ar' ? 'شركاء النجاح والعلامات التجارية' : 'Brand Partners & Sponsors'}
                  </h2>
                  <p className="text-xs text-neutral-400">
                    {lang === 'ar'
                      ? 'شعارات الشركات والشركاء المعروضة في شريط الثقة'
                      : 'Corporate logos and partner badges showcased in the marquee'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingPartner(null);
                    setIsAddingPartner(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-lg shadow-red-600/20 cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'إضافة شريك جديد' : 'Add Partner'}</span>
                </button>
              </div>

              {/* Partners Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {partners.length === 0 ? (
                  <div className="col-span-full text-center py-12 text-neutral-500 bg-neutral-900 rounded-2xl border border-neutral-800">
                    <Building2 className="w-8 h-8 mx-auto text-neutral-700 mb-2" />
                    <p className="text-xs font-bold text-neutral-400">
                      {lang === 'ar' ? 'لا يوجد شركاء مضافين' : 'No partner brands added yet'}
                    </p>
                  </div>
                ) : (
                  partners.map((p) => (
                    <div key={p.id} className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3 text-center group shadow-lg">
                      <div className="h-12 flex items-center justify-center">
                        {p.logoUrl ? (
                          <img src={p.logoUrl} alt={p.name} className="max-h-10 max-w-full object-contain grayscale group-hover:grayscale-0 transition-all" />
                        ) : (
                          <span className="font-extrabold text-xs text-neutral-300">{p.name}</span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-white truncate">{p.name}</p>
                      <div className="pt-2 border-t border-neutral-800 flex items-center justify-center gap-2">
                        <button
                          onClick={() => {
                            setEditingPartner(p);
                            setIsAddingPartner(true);
                          }}
                          className="p-1 text-neutral-400 hover:text-white cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setDeleteModalState({
                              isOpen: true,
                              title: lang === 'ar' ? 'حذف شريك النجاح' : 'Delete Partner Brand',
                              message: lang === 'ar'
                                ? `هل أنت متأكد من حذف الشريك "${p.name}"؟`
                                : `Are you sure you want to delete partner brand "${p.name}"?`,
                              itemLabel: p.name,
                              confirmText: lang === 'ar' ? 'حذف الشريك' : 'Delete Partner',
                              onConfirm: () => deletePartnerItem(p.id),
                            });
                          }}
                          className="p-1 text-neutral-400 hover:text-red-400 cursor-pointer"
                          title={lang === 'ar' ? 'حذف' : 'Delete'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 9: TEAM & RBAC */}
          {activeTab === 'team' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Users2 className="w-5 h-5 text-red-500" />
                    {lang === 'ar' ? 'فريق العمل، المشرفين والصلاحيات (RBAC)' : 'Staff Users & Role Permissions (RBAC)'}
                  </h2>
                  <p className="text-xs text-neutral-400">
                    {lang === 'ar'
                      ? 'أضف أعضاء جدد، عيّن الأدمن والمشرفين ومحرري المحتوى، أو احذف أي عضو من الفريق فوراً'
                      : 'Grant admin, editor, or leads manager privileges and remove staff members in real-time'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingTeam(null);
                    setIsAddingTeam(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-lg shadow-red-600/25 cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'إضافة مسؤول أو عضو جديد' : 'Add Team Member'}</span>
                </button>
              </div>

              {/* Roles Legend Info Card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-neutral-900/90 border border-neutral-800/80 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                    <span className="font-bold text-xs text-white">👑 {lang === 'ar' ? 'أدمن كامل (Admin)' : 'Full Admin'}</span>
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    {lang === 'ar' ? 'تحكم كامل في الفريق، الإعدادات، الحذف، والطلبات' : 'Full access to team roles, site settings, and leads'}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-neutral-900/90 border border-neutral-800/80 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <span className="font-bold text-xs text-white">✏️ {lang === 'ar' ? 'محرر ومصمم (Editor)' : 'Content Editor'}</span>
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    {lang === 'ar' ? 'تعديل الخدمات، المشاريع، المعرض، والتقييمات' : 'Manage services, showcase projects, and reviews'}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-neutral-900/90 border border-neutral-800/80 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    <span className="font-bold text-xs text-white">📥 {lang === 'ar' ? 'مدير الطلبات والعملاء' : 'Leads Manager'}</span>
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    {lang === 'ar' ? 'متابعة العملاء، تحويل الطلبات، والرد على الرسائل' : 'Manage inquiries, contact clients, and pipelines'}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-neutral-900/90 border border-neutral-800/80 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-neutral-500" />
                    <span className="font-bold text-xs text-white">👁️ {lang === 'ar' ? 'مشاهد فقط (Viewer)' : 'Viewer'}</span>
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    {lang === 'ar' ? 'اطلاع وقراءة فقط دون صلاحية الحذف أو التعديل' : 'Read-only access across analytics and status'}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 overflow-x-auto shadow-xl">
                <table className="w-full text-left rtl:text-right text-xs">
                  <thead>
                    <tr className="border-b border-neutral-800 text-neutral-400 uppercase text-[10px]">
                      <th className="py-3 px-3 font-bold">{lang === 'ar' ? 'اسم العضو / المسؤول' : 'Staff Name'}</th>
                      <th className="py-3 px-3 font-bold">{lang === 'ar' ? 'البريد أو الحساب' : 'Email / User'}</th>
                      <th className="py-3 px-3 font-bold">{lang === 'ar' ? 'الصلاحية (الرتبة)' : 'Assigned Role'}</th>
                      <th className="py-3 px-3 font-bold">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                      <th className="py-3 px-3 text-right rtl:text-left font-bold">{lang === 'ar' ? 'الإجراءات والتحكم' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/60">
                    {teamMembers.map((tm) => (
                      <tr key={tm.id} className="hover:bg-neutral-800/50 transition-colors">
                        <td className="py-3 px-3 font-bold text-white flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-neutral-800 border border-neutral-700 flex items-center justify-center font-bold text-xs text-red-400">
                            {tm.name.charAt(0).toUpperCase()}
                          </div>
                          <span>{tm.name}</span>
                        </td>
                        <td className="py-3 px-3 text-neutral-300 font-mono text-[11px]">{tm.emailOrUser}</td>
                        <td className="py-3 px-3">
                          <span className={`text-[10px] px-2.5 py-1 rounded-full font-extrabold border uppercase ${
                            tm.role === 'admin'
                              ? 'bg-red-950/80 text-red-400 border-red-800/60'
                              : tm.role === 'editor'
                              ? 'bg-amber-950/80 text-amber-400 border-amber-800/60'
                              : tm.role === 'leads_manager'
                              ? 'bg-blue-950/80 text-blue-400 border-blue-800/60'
                              : 'bg-neutral-800 text-neutral-400 border-neutral-700'
                          }`}>
                            {tm.role === 'admin' ? (lang === 'ar' ? '👑 أدمن كامل' : '👑 Admin')
                              : tm.role === 'editor' ? (lang === 'ar' ? '✏️ محرر' : '✏️ Editor')
                              : tm.role === 'leads_manager' ? (lang === 'ar' ? '📥 مدير طلبات' : '📥 Leads Mgr')
                              : (lang === 'ar' ? '👁️ مشاهد' : '👁️ Viewer')}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`text-xs font-bold ${tm.status === 'active' ? 'text-emerald-400' : 'text-neutral-500'}`}>
                            {tm.status === 'active' ? (lang === 'ar' ? 'نشط' : 'Active') : (lang === 'ar' ? 'معطل' : 'Disabled')}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right rtl:text-left">
                          <div className="flex items-center justify-end rtl:justify-start gap-1.5">
                            <button
                              onClick={() => {
                                setEditingTeam(tm);
                                setIsAddingTeam(true);
                              }}
                              className="p-1.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 transition-colors"
                              title={lang === 'ar' ? 'تعديل الصلاحية' : 'Edit Member'}
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setDeleteModalState({
                                  isOpen: true,
                                  title: lang === 'ar' ? 'حذف عضو الفريق' : 'Remove Team Member',
                                  message: lang === 'ar'
                                    ? `هل أنت متأكد من حذف وإلغاء صلاحية المسؤول ${tm.name}؟`
                                    : `Are you sure you want to remove team member ${tm.name}?`,
                                  itemLabel: `${tm.name} (${tm.emailOrUser})`,
                                  confirmText: lang === 'ar' ? 'حذف من الفريق' : 'Remove Member',
                                  onConfirm: () => deleteTeamMember(tm.id),
                                });
                              }}
                              className="p-1.5 rounded-lg bg-neutral-950 hover:bg-red-950/80 text-neutral-400 hover:text-red-400 border border-neutral-800 transition-colors cursor-pointer"
                              title={lang === 'ar' ? 'حذف من الفريق' : 'Remove from Team'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 10: REAL ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-extrabold text-white">
                  {lang === 'ar' ? 'التحليلات الشاملة والأداء (Firestore Analytics)' : 'Full Agency Firestore Analytics'}
                </h2>
                <p className="text-xs text-neutral-400">
                  {lang === 'ar'
                    ? 'إحصائيات مباشرة لطلبات العملاء، توزيع الاهتمام بالخدمات، ومعدلات التحويل'
                    : 'Real-time demand metrics, service interest distribution, and inquiry performance'}
                </p>
              </div>
              <LeadAnalyticsCharts leads={leads} />
            </div>
          )}

          {/* TAB 11: AUDIT ACTIVITY LOG */}
          {activeTab === 'activity' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-extrabold text-white">
                  {lang === 'ar' ? 'سجل أنشطة وعمليات النظام (Audit Activity Log)' : 'System Audit Activity Log'}
                </h2>
                <p className="text-xs text-neutral-400">
                  {lang === 'ar'
                    ? 'سجل أمني غير قابل للتعديل يوثق جميع إجراءات الفريق وتحديثات الطلبات وتعديل الإعدادات'
                    : 'Immutable security trail of staff actions, lead updates, and settings changes'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3">
                {auditLogs.length === 0 ? (
                  <p className="text-xs text-neutral-500 py-8 text-center">
                    {lang === 'ar' ? 'لا توجد أنشطة مسجلة في النظام حتى الآن.' : 'No system activity logged yet.'}
                  </p>
                ) : (
                  auditLogs.map((log) => {
                    const timeStr = log.timestamp?.seconds
                      ? new Date(log.timestamp.seconds * 1000).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US', { timeZone: 'Africa/Cairo' })
                      : (lang === 'ar' ? 'الآن' : 'Recent');
                    return (
                      <div key={log.id} className="p-3 rounded-xl bg-neutral-950 border border-neutral-800/80 flex items-start justify-between text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] px-2 py-0.5 rounded bg-red-950 text-red-400 font-bold uppercase border border-red-800/50">
                              {log.category}
                            </span>
                            <span className="font-bold text-white">{log.action}</span>
                          </div>
                          <p className="text-neutral-400 text-[11px]">{log.details}</p>
                          <p className="text-[10px] text-neutral-500">
                            {lang === 'ar' ? 'بواسطة: ' : 'By: '}
                            {log.userEmail}
                          </p>
                        </div>
                        <span className="text-[10px] text-neutral-500 font-mono">{timeStr}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 12: NO-CODE SITE CUSTOMIZER & SYSTEM SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-6 max-w-5xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-red-500" />
                    {lang === 'ar' ? 'تخصيص الموقع بدون كود وإعدادات النظام' : 'No-Code Website Customizer & Site Settings'}
                  </h2>
                  <p className="text-xs text-neutral-400">
                    {lang === 'ar'
                      ? 'تحكم في نصوص الموقع، روابط السوشيال ميديا، الفوتر، وتوقيع المطور ورابط التحويل بكل سهولة'
                      : 'Customize public copy, social channels, footer, and developer credits & redirects without touching code'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={async () => {
                      await updateSettings(settingsForm);
                      setSettingsSuccess(true);
                      setTimeout(() => setSettingsSuccess(false), 3500);
                    }}
                    className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg shadow-red-600/30 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'حفظ التعديلات' : 'Save Changes'}</span>
                  </button>
                </div>
              </div>

              {settingsSuccess && (
                <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs font-bold flex items-center justify-between gap-2 shadow-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span>
                      {lang === 'ar'
                        ? 'تم حفظ وتطبيق جميع إعدادات وتخصيصات الموقع بنجاح في قاعدة البيانات!'
                        : 'All website customizer settings and developer redirects were updated successfully!'}
                    </span>
                  </div>
                  <span className="text-[10px] text-emerald-400/80 font-mono">LIVE SYNC</span>
                </div>
              )}

              {/* CARD 1: DEVELOPER SIGNATURE & REDIRECTION LINK */}
              <div className="p-6 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-red-950/60 border border-red-800/60 flex items-center justify-center text-red-400">
                      <Code2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        {lang === 'ar' ? 'توقيع مطور الموقع ورابط التوجيه (Developer Credit)' : 'Developer Credit & Clickable Signature'}
                      </h3>
                      <p className="text-[11px] text-neutral-400">
                        {lang === 'ar'
                          ? 'اكتب اسمك (مثل revox) وحدد الرابط الذي يتم فتح عند الضغط على اسمك في أسفل الموقع'
                          : 'Set developer name (e.g. revox) and custom URL that opens when users click on it in the footer'}
                      </p>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsForm.showDeveloperCredit !== false}
                      onChange={(e) => setSettingsForm({ ...settingsForm, showDeveloperCredit: e.target.checked })}
                      className="w-4 h-4 rounded text-red-600 focus:ring-red-500 bg-neutral-950 border-neutral-700"
                    />
                    <span className="text-xs font-bold text-neutral-300">
                      {lang === 'ar' ? 'إظهار التوقيع في الفوتر' : 'Show in Footer'}
                    </span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-neutral-300 mb-1">
                      {lang === 'ar' ? 'اسم المطور (Developer Name)' : 'Developer Name'}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. revox"
                      value={settingsForm.developerName || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, developerName: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 font-bold tracking-wide"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-300 mb-1">
                      {lang === 'ar' ? 'رابط التوجيه عند النقر (Target Redirect URL)' : 'Click Target URL'}
                    </label>
                    <input
                      type="url"
                      placeholder="https://instagram.com/revox or https://revox.dev"
                      value={settingsForm.developerUrl || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, developerUrl: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 font-mono text-[11px]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">
                      {lang === 'ar' ? 'النص بالعربية (Arabic Label)' : 'Arabic Label Text'}
                    </label>
                    <input
                      type="text"
                      value={settingsForm.developerTextAr || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, developerTextAr: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">
                      {lang === 'ar' ? 'النص بالإنجليزية (English Label)' : 'English Label Text'}
                    </label>
                    <input
                      type="text"
                      value={settingsForm.developerText || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, developerText: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500"
                    />
                  </div>
                </div>

                {/* Live Preview of Footer Badge */}
                <div className="mt-2 p-3.5 rounded-xl bg-neutral-950 border border-neutral-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                  <span className="text-[11px] text-neutral-400 font-medium">
                    {lang === 'ar' ? 'معاينة شكل التوقيع في الفوتر:' : 'Live Footer Badge Preview:'}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-neutral-400 bg-neutral-900/90 border border-neutral-800 px-3.5 py-1.5 rounded-full shadow-inner">
                    <span>
                      {lang === 'ar'
                        ? (settingsForm.developerTextAr || 'تم التصميم والتطوير بواسطة')
                        : (settingsForm.developerText || 'Designed & Developed by')}
                    </span>
                    <a
                      href={settingsForm.developerUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-extrabold text-red-400 hover:text-white bg-neutral-950 border border-red-500/40 px-2 py-0.5 rounded-md flex items-center gap-1"
                    >
                      <span className="font-mono text-[11px] uppercase tracking-wider font-bold">
                        {settingsForm.developerName || 'revox'}
                      </span>
                      <ExternalLink className="w-3 h-3 text-red-400" />
                    </a>
                  </div>
                </div>
              </div>

              {/* CARD 2: SOCIAL MEDIA & MESSAGING CHANNELS */}
              <div className="p-6 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-neutral-800">
                  <div className="w-8 h-8 rounded-xl bg-red-950/60 border border-red-800/60 flex items-center justify-center text-red-400">
                    <Share2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {lang === 'ar' ? 'روابط السوشيال ميديا وقنوات التواصل' : 'Social Media & Direct Channels'}
                    </h3>
                    <p className="text-[11px] text-neutral-400">
                      {lang === 'ar'
                        ? 'عدل روابط منصات التواصل الاجتماعي وسيتم تحديثها فوراً في الهيدر والفوتر'
                        : 'Manage social media handles displayed in header bar and footer'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">Facebook URL</label>
                    <input
                      type="url"
                      placeholder="https://facebook.com/yourpage"
                      value={settingsForm.facebookUrl || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 font-mono text-[11px]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">Instagram URL</label>
                    <input
                      type="url"
                      placeholder="https://instagram.com/yourprofile"
                      value={settingsForm.instagramUrl || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 font-mono text-[11px]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">TikTok URL</label>
                    <input
                      type="url"
                      placeholder="https://tiktok.com/@youraccount"
                      value={settingsForm.tiktokUrl || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, tiktokUrl: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 font-mono text-[11px]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">YouTube URL</label>
                    <input
                      type="url"
                      placeholder="https://youtube.com/@yourchannel"
                      value={settingsForm.youtubeUrl || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, youtubeUrl: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 font-mono text-[11px]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">WhatsApp Link / Number</label>
                    <input
                      type="text"
                      placeholder="https://wa.me/18005555286"
                      value={settingsForm.whatsappUrl || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, whatsappUrl: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 font-mono text-[11px]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">Telegram Link / Handle</label>
                    <input
                      type="text"
                      placeholder="https://t.me/launch_agency"
                      value={settingsForm.telegramUrl || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, telegramUrl: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 font-mono text-[11px]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">LinkedIn URL</label>
                    <input
                      type="url"
                      placeholder="https://linkedin.com/company/launch"
                      value={settingsForm.linkedinUrl || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, linkedinUrl: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 font-mono text-[11px]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">X (Twitter) URL</label>
                    <input
                      type="url"
                      placeholder="https://x.com/launch"
                      value={settingsForm.twitterUrl || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, twitterUrl: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 font-mono text-[11px]"
                    />
                  </div>
                </div>
              </div>

              {/* CARD 3: FOOTER & AGENCY CONTACT INFORMATION */}
              <div className="p-6 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-neutral-800">
                  <div className="w-8 h-8 rounded-xl bg-red-950/60 border border-red-800/60 flex items-center justify-center text-red-400">
                    <Building className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {lang === 'ar' ? 'بيانات ومعلومات التواصل والفوتر' : 'Contact Information & Footer Copy'}
                    </h3>
                    <p className="text-[11px] text-neutral-400">
                      {lang === 'ar'
                        ? 'تعديل البريد، رقم الهاتف، العنوان المكتبي، والوصف أسفل الموقع'
                        : 'Manage agency email, phone, location address, and footer descriptions'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">
                      {lang === 'ar' ? 'اسم الوكالة (Agency Name)' : 'Agency Name'}
                    </label>
                    <input
                      type="text"
                      value={settingsForm.agencyName || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, agencyName: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">
                      {lang === 'ar' ? 'البريد الإلكتروني للتواصل (Contact Email)' : 'Contact Email'}
                    </label>
                    <input
                      type="email"
                      value={settingsForm.contactEmail || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, contactEmail: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">
                      {lang === 'ar' ? 'رقم الهاتف (Contact Phone)' : 'Contact Phone'}
                    </label>
                    <input
                      type="text"
                      value={settingsForm.contactPhone || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, contactPhone: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">
                      {lang === 'ar' ? 'العنوان / المقر (Address / HQ)' : 'Location / Address'}
                    </label>
                    <input
                      type="text"
                      value={settingsForm.contactAddress || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, contactAddress: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-neutral-400 mb-1">
                      {lang === 'ar' ? 'الوصف التعريفي في الفوتر (Footer About Text)' : 'Footer About Description'}
                    </label>
                    <textarea
                      rows={2}
                      value={settingsForm.footerAboutText || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, footerAboutText: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* CARD 4: HERO SECTION & LANDING COPY */}
              <div className="p-6 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-neutral-800">
                  <div className="w-8 h-8 rounded-xl bg-red-950/60 border border-red-800/60 flex items-center justify-center text-red-400">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {lang === 'ar' ? 'نصوص الواجهة والصفحة الرئيسية (Hero Section Copy)' : 'Hero Headlines & Main Copy'}
                    </h3>
                    <p className="text-[11px] text-neutral-400">
                      {lang === 'ar'
                        ? 'تعديل العنوان الرئيسي، الكلمة البارزة، الوصف الترحيبي، ونصوص الأزرار'
                        : 'Customize top hero headline, highlight badge, subtitle, and CTA buttons'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">
                      {lang === 'ar' ? 'العنوان الرئيسي (Hero Title)' : 'Hero Title'}
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroTitle || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, heroTitle: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">
                      {lang === 'ar' ? 'الكلمة المميزة المتوهجة (Highlight Text)' : 'Highlight Text (Gradient Glow)'}
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroHighlight || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, heroHighlight: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 font-bold text-red-400"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-neutral-400 mb-1">
                      {lang === 'ar' ? 'الوصف التوضيحي (Hero Subtitle)' : 'Hero Subtitle'}
                    </label>
                    <textarea
                      rows={2}
                      value={settingsForm.heroSubtitle || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, heroSubtitle: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 resize-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">
                      {lang === 'ar' ? 'نص زر البدء (Start CTA Text)' : 'Start CTA Button Text'}
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroCtaText || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, heroCtaText: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">
                      {lang === 'ar' ? 'نص زر حجز الاستشارة (Consultation CTA Text)' : 'Consultation CTA Button Text'}
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroCtaSecondaryText || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, heroCtaSecondaryText: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">
                      {lang === 'ar' ? 'عنوان قسم "لماذا لانش؟"' : 'Why Us Headline'}
                    </label>
                    <input
                      type="text"
                      value={settingsForm.whyUsHeadline || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, whyUsHeadline: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1">
                      {lang === 'ar' ? 'وصف قسم "لماذا لانش؟"' : 'Why Us Description'}
                    </label>
                    <input
                      type="text"
                      value={settingsForm.whyUsDescription || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, whyUsDescription: e.target.value })}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500"
                    />
                  </div>
                </div>
              </div>

              {/* ACTION BAR */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-neutral-900 border border-neutral-800">
                <button
                  onClick={() => {
                    setDeleteModalState({
                      isOpen: true,
                      title: lang === 'ar' ? 'استعادة البيانات الافتراضية' : 'Reset All Defaults',
                      message: lang === 'ar'
                        ? 'هل أنت متأكد من استعادة القيم والبيانات الافتراضية الأولية للوكالة؟'
                        : 'Reset all website data to initial agency defaults?',
                      confirmText: lang === 'ar' ? 'استعادة الافتراضيات' : 'Reset Defaults',
                      onConfirm: () => resetAllToDefaults(),
                    });
                  }}
                  className="px-4 py-2 rounded-xl bg-red-950/60 hover:bg-red-900 text-red-400 border border-red-800/60 text-xs font-bold transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 inline mr-1 rtl:ml-1 rtl:mr-0" />
                  {lang === 'ar' ? 'استعادة الافتراضيات' : 'Reset Defaults'}
                </button>

                <button
                  onClick={async () => {
                    await updateSettings(settingsForm);
                    setSettingsSuccess(true);
                    setTimeout(() => setSettingsSuccess(false), 3500);
                  }}
                  className="w-full sm:w-auto px-8 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 cursor-pointer transition-all hover:scale-[1.02]"
                >
                  <Save className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'حفظ وتطبيق جميع الإعدادات' : 'Save & Publish All Settings'}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB: USERS & ACCOUNTS MANAGER */}
          {activeTab === 'users' && (
            <UsersManager
              users={users}
              onSaveUser={saveUser}
              onDeleteUser={deleteUser}
              currentAdminEmail={adminName}
              onAuditLog={logAuditAction}
            />
          )}

          {/* TAB: SEO & METADATA MANAGER */}
          {activeTab === 'seo' && (
            <SeoManager
              seoConfig={seoConfig}
              onUpdateSeo={updateSeoConfig}
            />
          )}
        </main>
      </div>

      {/* Global Search Modal */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        leads={leads}
        clients={clients}
        projects={projects}
        services={services}
        showcase={showcase}
        reviews={reviews}
        teamMembers={teamMembers}
        onSelectResult={(tab, itemId) => {
          setActiveTab(tab);
          if (tab === 'leads' && itemId) {
            const l = leads.find((item) => item.id === itemId);
            if (l) setSelectedLead(l);
          }
        }}
      />

      {/* Lead Detail Modal */}
      <LeadDetailModal
        lead={selectedLead}
        onClose={() => setSelectedLead(null)}
        onUpdateStatus={updateLeadStatus}
        onUpdateDetails={updateLeadDetails}
        onDeleteLead={deleteLead}
        onConvertToClient={convertLeadToClient}
        teamMembers={teamMembers}
      />

      {/* Client Modal */}
      <ClientModal
        isOpen={isAddingClient || !!editingClient}
        client={editingClient}
        onClose={() => {
          setIsAddingClient(false);
          setEditingClient(null);
        }}
        onSave={async (data) => {
          const clientObj: ClientItem = {
            id: editingClient?.id || `client-${Date.now()}`,
            name: data.name || 'New Client',
            email: data.email || '',
            phone: data.phone || '',
            company: data.company || '',
            status: data.status || 'active',
            services: data.services || [],
            notes: data.notes || '',
          };
          await saveClient(clientObj);
          setIsAddingClient(false);
          setEditingClient(null);
        }}
      />

      {/* Project Modal */}
      <ProjectModal
        isOpen={isAddingProject || !!editingProject}
        project={editingProject}
        clients={clients}
        onClose={() => {
          setIsAddingProject(false);
          setEditingProject(null);
        }}
        onSave={async (data) => {
          const projectObj: AgencyProject = {
            id: editingProject?.id || `proj-${Date.now()}`,
            projectName: data.projectName || 'New Project',
            clientName: data.clientName || 'Client',
            service: data.service || 'Graphic Design',
            status: data.status || 'in_progress',
            priority: data.priority || 'medium',
            progress: data.progress ?? 0,
            budget: data.budget || '$0',
            deadline: data.deadline || '',
            notes: data.notes || '',
          };
          await saveProject(projectObj);
          setIsAddingProject(false);
          setEditingProject(null);
        }}
      />

      {/* Service Modal */}
      <ServiceModal
        isOpen={isAddingService || !!editingService}
        service={editingService}
        onClose={() => {
          setIsAddingService(false);
          setEditingService(null);
        }}
        onSave={async (data) => {
          const serviceObj: ServiceCardData = {
            id: editingService?.id || `srv-${Date.now()}`,
            title: data.title || 'New Service',
            category: data.category || 'Custom Solutions',
            description: data.description || '',
            iconName: data.iconName || 'Palette',
            technologies: data.technologies || [],
            features: data.features || [],
            active: data.active !== false,
            displayOrder: data.displayOrder ?? 0,
          };
          await saveService(serviceObj);
          setIsAddingService(false);
          setEditingService(null);
        }}
      />

      {/* Showcase Modal */}
      <ShowcaseModal
        isOpen={isAddingShowcase || !!editingShowcase}
        item={editingShowcase}
        onClose={() => {
          setIsAddingShowcase(false);
          setEditingShowcase(null);
        }}
        onSave={async (data) => {
          const showcaseObj: PortfolioItem = {
            id: editingShowcase?.id || `work-${Date.now()}`,
            title: data.title || 'Portfolio Work',
            category: data.category || 'Graphic Design',
            client: data.client || 'Client',
            image: data.image || '',
            websiteUrl: data.websiteUrl,
            videoUrl: data.videoUrl,
            metrics: data.metrics,
            description: data.description || '',
            tags: data.tags || [],
          };
          await saveShowcaseItem(showcaseObj);
          setIsAddingShowcase(false);
          setEditingShowcase(null);
        }}
      />

      {/* Review Modal */}
      <ReviewModal
        isOpen={isAddingReview || !!editingReview}
        review={editingReview}
        onClose={() => {
          setIsAddingReview(false);
          setEditingReview(null);
        }}
        onSave={async (data) => {
          const reviewObj: ReviewItem = {
            id: editingReview?.id || `rev-${Date.now()}`,
            name: data.name || 'Anonymous Client',
            role: data.role || 'Client',
            company: data.company || 'Brand',
            avatar: data.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
            rating: data.rating || 5,
            comment: data.comment || '',
            serviceUsed: data.serviceUsed || 'Graphic Design',
          };
          await saveReviewItem(reviewObj);
          setIsAddingReview(false);
          setEditingReview(null);
        }}
      />

      {/* Partner Modal */}
      <PartnerModal
        isOpen={isAddingPartner || !!editingPartner}
        partner={editingPartner}
        onClose={() => {
          setIsAddingPartner(false);
          setEditingPartner(null);
        }}
        onSave={async (data) => {
          const partnerObj: PartnerItem = {
            id: editingPartner?.id || `part-${Date.now()}`,
            name: data.name || 'New Partner',
            logoUrl: data.logoUrl || '',
            tier: data.tier || 'Enterprise Partner',
            websiteUrl: data.websiteUrl || '',
          };
          await savePartnerItem(partnerObj);
          setIsAddingPartner(false);
          setEditingPartner(null);
        }}
      />

      {/* Team Member Modal */}
      <TeamModal
        isOpen={isAddingTeam || !!editingTeam}
        member={editingTeam}
        onClose={() => {
          setIsAddingTeam(false);
          setEditingTeam(null);
        }}
        onSave={async (data) => {
          const teamObj: TeamMember = {
            id: editingTeam?.id || `team-${Date.now()}`,
            name: data.name || 'Staff Member',
            emailOrUser: data.emailOrUser || '',
            role: data.role || 'editor',
            status: data.status || 'active',
            permissions: data.permissions || ['read_write'],
          };
          await saveTeamMember(teamObj);
          setIsAddingTeam(false);
          setEditingTeam(null);
        }}
      />

      {/* Manual Lead Modal */}
      <ManualLeadModal
        isOpen={isAddingLead}
        onClose={() => setIsAddingLead(false)}
        onSave={async (leadData) => {
          await submitLead(leadData);
          setIsAddingLead(false);
        }}
      />

      {/* Excel Customer Import Wizard Modal */}
      <ExcelImportModal
        isOpen={isExcelImportOpen}
        onClose={() => setIsExcelImportOpen(false)}
        existingClients={clients}
        onImportConfirm={batchImportClients}
      />

      {/* GLOBAL CONFIRM DELETE MODAL */}
      <ConfirmDeleteModal
        isOpen={deleteModalState.isOpen}
        title={deleteModalState.title}
        message={deleteModalState.message}
        itemLabel={deleteModalState.itemLabel}
        confirmText={deleteModalState.confirmText}
        isDeleting={isDeletingModalItem}
        onConfirm={handleExecuteDelete}
        onClose={() => setDeleteModalState((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};
