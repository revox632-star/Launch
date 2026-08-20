import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Save,
  Plus,
  User,
  Mail,
  Phone,
  Building,
  Briefcase,
  Calendar,
  DollarSign,
  Palette,
  Video,
  Cpu,
  Code2,
  Megaphone,
  Layers,
  Image as ImageIcon,
  Link as LinkIcon,
  Star,
  Shield,
  CheckCircle2,
} from 'lucide-react';
import { PortfolioItem, ReviewItem, ClientItem, AgencyProject } from '../../types';
import { PartnerItem, TeamMember, LeadSubmission } from '../../hooks/useFirebaseData';
import { ServiceCardData } from '../ServiceGrid';
import { ImageUploader } from './ImageUploader';
import { useLanguage } from '../../context/LanguageContext';

// -------------------------------------------------------------
// 1. CLIENT MODAL (ADD / EDIT CLIENT)
// -------------------------------------------------------------
interface ClientModalProps {
  isOpen: boolean;
  client: ClientItem | null;
  onClose: () => void;
  onSave: (data: Partial<ClientItem>) => void;
}

export const ClientModal: React.FC<ClientModalProps> = ({ isOpen, client, onClose, onSave }) => {
  const { lang } = useLanguage();
  const [formData, setFormData] = useState<Partial<ClientItem>>({
    name: '',
    email: '',
    phone: '',
    company: '',
    status: 'active',
    services: ['Graphic Design'],
    notes: '',
  });

  useEffect(() => {
    if (client) {
      setFormData(client);
    } else {
      setFormData({
        name: '',
        email: '',
        phone: '',
        company: '',
        status: 'active',
        services: ['Graphic Design'],
        notes: '',
      });
    }
  }, [client, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-white overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 rtl:right-auto rtl:left-5 p-2 rounded-full bg-neutral-950/60 text-neutral-400 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-red-950/80 border border-red-700/50 text-red-400">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold">
              {client
                ? (lang === 'ar' ? 'تعديل ملف العميل' : 'Edit Client Profile')
                : (lang === 'ar' ? 'إضافة عميل جديد' : 'Add New Client')}
            </h3>
            <p className="text-xs text-neutral-400">
              {lang === 'ar'
                ? 'إدارة بيانات العميل في السجل المركزي وربط المشاريع'
                : 'Manage client directory details & project links'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'الاسم الكامل *' : 'Full Name *'}
            </label>
            <input
              type="text"
              required
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={lang === 'ar' ? 'مثال: سارة أحمد' : 'e.g. Sarah Jenkins'}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'البريد الإلكتروني *' : 'Email Address *'}
              </label>
              <input
                type="email"
                required
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="sarah@company.com"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'رقم الهاتف / واتساب' : 'Phone Number'}
              </label>
              <input
                type="text"
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+20 100 123 4567"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'الشركة / العلامة التجارية' : 'Company / Brand'}
              </label>
              <input
                type="text"
                value={formData.company || ''}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                placeholder="Apex Media LLC"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              />
            </div>
            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'حالة العميل' : 'Status'}
              </label>
              <select
                value={formData.status || 'active'}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              >
                <option value="active">🟢 {lang === 'ar' ? 'نشط (Active)' : 'Active'}</option>
                <option value="vip">⭐ {lang === 'ar' ? 'عميل مميز (VIP)' : 'VIP Client'}</option>
                <option value="lead_converted">🚀 {lang === 'ar' ? 'طلب محول لعميل' : 'Lead Converted'}</option>
                <option value="inactive">⚪ {lang === 'ar' ? 'غير نشط' : 'Inactive'}</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'الخدمات المشترك بها (مفصولة بفاصلة)' : 'Subscribed Services (Comma Separated)'}
            </label>
            <input
              type="text"
              value={formData.services ? formData.services.join(', ') : ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  services: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                })
              }
              placeholder={lang === 'ar' ? 'Graphic Design, Video Editing, Media Buying' : 'Graphic Design, Video Editing, Media Buying'}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
            />
          </div>

          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'ملاحظات داخلية' : 'Internal Notes'}
            </label>
            <textarea
              rows={3}
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder={lang === 'ar' ? 'تعليمات خاصة، تفضيلات الميزانية، أو مراحل العمل...' : 'Special instructions, budget preferences, or key milestones...'}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-neutral-300 font-bold border border-neutral-800 cursor-pointer"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold flex items-center gap-2 shadow-lg shadow-red-600/30 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{lang === 'ar' ? 'حفظ بيانات العميل' : 'Save Client'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// -------------------------------------------------------------
// 2. PROJECT MODAL (ADD / EDIT AGENCY PROJECT)
// -------------------------------------------------------------
interface ProjectModalProps {
  isOpen: boolean;
  project: AgencyProject | null;
  clients: ClientItem[];
  onClose: () => void;
  onSave: (data: Partial<AgencyProject>) => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  isOpen,
  project,
  clients,
  onClose,
  onSave,
}) => {
  const { lang } = useLanguage();
  const [formData, setFormData] = useState<Partial<AgencyProject>>({
    projectName: '',
    clientName: '',
    service: 'Graphic Design',
    status: 'in_progress',
    priority: 'medium',
    progress: 25,
    budget: '$3,500',
    deadline: '2026-09-15',
    notes: '',
  });

  useEffect(() => {
    if (project) {
      setFormData(project);
    } else {
      setFormData({
        projectName: '',
        clientName: clients.length > 0 ? clients[0].name : '',
        service: 'Graphic Design',
        status: 'in_progress',
        priority: 'medium',
        progress: 25,
        budget: '$3,500',
        deadline: '2026-09-15',
        notes: '',
      });
    }
  }, [project, isOpen, clients]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-white overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 rtl:right-auto rtl:left-5 p-2 rounded-full bg-neutral-950/60 text-neutral-400 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-red-950/80 border border-red-700/50 text-red-400">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold">
              {project
                ? (lang === 'ar' ? 'تعديل بيانات المشروع' : 'Edit Active Project')
                : (lang === 'ar' ? 'إنشاء مشروع تنفيذي جديد' : 'Create New Project')}
            </h3>
            <p className="text-xs text-neutral-400">
              {lang === 'ar'
                ? 'إدارة مراحل التنفيذ، نسب الإنجاز وربط العملاء'
                : 'Manage deliverables, milestone progress & client links'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'اسم المشروع *' : 'Project Name *'}
            </label>
            <input
              type="text"
              required
              value={formData.projectName || ''}
              onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
              placeholder={lang === 'ar' ? 'مثال: تطوير الهوية البصرية والمتجر الإلكتروني' : 'e.g. Website Overhaul & Rebrand'}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'اسم العميل *' : 'Client Name *'}
              </label>
              <input
                type="text"
                required
                value={formData.clientName || ''}
                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                placeholder={lang === 'ar' ? 'اسم العميل أو المؤسسة' : 'Client or Company Name'}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              />
            </div>

            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'الخدمة الأساسية' : 'Primary Service'}
              </label>
              <select
                value={formData.service || 'Graphic Design'}
                onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              >
                <option value="Artificial Intelligence">🤖 {lang === 'ar' ? 'الذكاء الاصطناعي' : 'Artificial Intelligence'}</option>
                <option value="Programming">💻 {lang === 'ar' ? 'البرمجة والتطوير' : 'Programming'}</option>
                <option value="Graphic Design">🎨 {lang === 'ar' ? 'التصميم الجرافيكي' : 'Graphic Design'}</option>
                <option value="Video Editing">🎬 {lang === 'ar' ? 'المونتاج وصناعة الفيديو' : 'Video Editing'}</option>
                <option value="Media Buying">📢 {lang === 'ar' ? 'الإعلانات الممولة' : 'Media Buying'}</option>
                <option value="Future Services">⚡ {lang === 'ar' ? 'خدمات قادمة' : 'Future Services'}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'حالة المشروع' : 'Status'}
              </label>
              <select
                value={formData.status || 'in_progress'}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              >
                <option value="planning">📝 {lang === 'ar' ? 'قيد التخطيط' : 'Planning'}</option>
                <option value="in_progress">⚙️ {lang === 'ar' ? 'قيد التنفيذ' : 'In Progress'}</option>
                <option value="review">🔍 {lang === 'ar' ? 'مراجعة العميل' : 'Under Review'}</option>
                <option value="completed">✅ {lang === 'ar' ? 'مكتمل' : 'Completed'}</option>
                <option value="cancelled">❌ {lang === 'ar' ? 'ملغي' : 'Cancelled'}</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'الأولوية' : 'Priority'}
              </label>
              <select
                value={formData.priority || 'medium'}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              >
                <option value="low">🟢 {lang === 'ar' ? 'منخفضة' : 'Low'}</option>
                <option value="medium">🟡 {lang === 'ar' ? 'متوسطة' : 'Medium'}</option>
                <option value="high">🔴 {lang === 'ar' ? 'عالية' : 'High'}</option>
                <option value="urgent">🔥 {lang === 'ar' ? 'عاجلة جداً' : 'Urgent'}</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'الميزانية ($)' : 'Budget ($)'}
              </label>
              <input
                type="text"
                value={formData.budget || ''}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                placeholder="$5,000"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-neutral-300">
                {lang === 'ar' ? `نسبة الإنجاز (${formData.progress || 0}%)` : `Completion Progress (${formData.progress || 0}%)`}
              </label>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={formData.progress || 0}
              onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) })}
              className="w-full accent-red-600 bg-neutral-950 cursor-pointer"
            />
          </div>

          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'الموعد النهائي لتسليم المشروع' : 'Target Deadline'}
            </label>
            <input
              type="date"
              value={formData.deadline || ''}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-neutral-300 font-bold border border-neutral-800 cursor-pointer"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold flex items-center gap-2 shadow-lg shadow-red-600/30 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{lang === 'ar' ? 'حفظ المشروع' : 'Save Project'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// -------------------------------------------------------------
// 3. SERVICE MODAL (ADD / EDIT CUSTOM SERVICE)
// -------------------------------------------------------------
interface ServiceModalProps {
  isOpen: boolean;
  service: ServiceCardData | null;
  onClose: () => void;
  onSave: (data: Partial<ServiceCardData>) => void;
}

export const ServiceModal: React.FC<ServiceModalProps> = ({
  isOpen,
  service,
  onClose,
  onSave,
}) => {
  const { lang } = useLanguage();
  const [formData, setFormData] = useState<Partial<ServiceCardData>>({
    title: '',
    category: 'Custom Solutions',
    description: '',
    iconName: 'Palette',
    technologies: [],
    features: [],
    active: true,
    displayOrder: 0,
  });

  const [techInput, setTechInput] = useState('');
  const [featureInput, setFeatureInput] = useState('');

  useEffect(() => {
    if (service) {
      setFormData({
        ...service,
        technologies: service.technologies || [],
        features: service.features || [],
        active: service.active !== false,
        displayOrder: service.displayOrder || 0,
      });
    } else {
      setFormData({
        title: '',
        category: 'Custom Solutions',
        description: '',
        iconName: 'Palette',
        technologies: [],
        features: [],
        active: true,
        displayOrder: 0,
      });
    }
    setTechInput('');
    setFeatureInput('');
  }, [service, isOpen]);

  if (!isOpen) return null;

  const handleAddTech = (techToAdd?: string) => {
    const value = (techToAdd || techInput).trim();
    if (!value) return;
    const current = formData.technologies || [];
    if (!current.includes(value)) {
      setFormData({ ...formData, technologies: [...current, value] });
    }
    setTechInput('');
  };

  const handleRemoveTech = (index: number) => {
    const current = formData.technologies || [];
    setFormData({
      ...formData,
      technologies: current.filter((_, i) => i !== index),
    });
  };

  const handleAddFeature = () => {
    const value = featureInput.trim();
    if (!value) return;
    const current = formData.features || [];
    setFormData({ ...formData, features: [...current, value] });
    setFeatureInput('');
  };

  const handleRemoveFeature = (index: number) => {
    const current = formData.features || [];
    setFormData({
      ...formData,
      features: current.filter((_, i) => i !== index),
    });
  };

  const popularTechSuggestions = [
    'Photoshop', 'Illustrator', 'Figma', 'InDesign', 'Canva',
    'Premiere Pro', 'After Effects', 'DaVinci', 'CapCut', 'Blender',
    'Meta Ads', 'Google Ads', 'TikTok Ads', 'Snapchat Ads', 'LinkedIn Ads',
    'React', 'TypeScript', 'Node.js', 'Next.js', 'Tailwind CSS', 'WordPress',
    'Midjourney', 'Runway', 'Gemini AI', 'ChatGPT', 'ComfyUI', 'Kling AI'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-xl bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-white overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 rtl:right-auto rtl:left-5 p-2 rounded-full bg-neutral-950/60 text-neutral-400 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-red-950/80 border border-red-700/50 text-red-400">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold">
              {service
                ? (lang === 'ar' ? 'تعديل بيانات الخدمة' : 'Edit Service')
                : (lang === 'ar' ? 'إضافة خدمة جديدة للوكالة' : 'Add Agency Service')}
            </h3>
            <p className="text-xs text-neutral-400">
              {lang === 'ar'
                ? 'تخصيص عنوان الخدمة، الأدوات والبرمجيات، المميزات، والوصف المعروض بالموقع'
                : 'Configure title, tools/tech stack, features, and public service descriptions'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'عنوان الخدمة *' : 'Service Title *'}
            </label>
            <input
              type="text"
              required
              value={formData.title || ''}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder={lang === 'ar' ? 'مثال: التصميم الجرافيكي والهوية البصرية' : 'e.g. Graphic Design'}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'شارة القسم (Category)' : 'Category Badge'}
              </label>
              <input
                type="text"
                required
                value={formData.category || ''}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder={lang === 'ar' ? 'التصميم والهوية' : 'Design & Visual Identity'}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              />
            </div>

            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'أيقونة الخدمة' : 'Icon Style'}
              </label>
              <select
                value={formData.iconName || 'Palette'}
                onChange={(e) => setFormData({ ...formData, iconName: e.target.value })}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              >
                <option value="Palette">🎨 {lang === 'ar' ? 'باليت (تصميم)' : 'Palette (Design)'}</option>
                <option value="Video">🎬 {lang === 'ar' ? 'فيديو (مونتاج)' : 'Video (Editing)'}</option>
                <option value="Cpu">🤖 {lang === 'ar' ? 'معالج (ذكاء اصطناعي)' : 'Cpu (AI)'}</option>
                <option value="Code2">💻 {lang === 'ar' ? 'كود (برمجة)' : 'Code2 (Programming)'}</option>
                <option value="Megaphone">📢 {lang === 'ar' ? 'مكبر صوت (إعلانات)' : 'Megaphone (Media Buying)'}</option>
                <option value="Layers">⚡ {lang === 'ar' ? 'طبقات (حلول خاصة)' : 'Layers (Custom Solutions)'}</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'الوصف العام للخدمة *' : 'Public Description *'}
            </label>
            <textarea
              rows={3}
              required
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder={lang === 'ar' ? 'اكتب تفاصيل الخدمة والمميزات والمخرجات التي يحصل عليها العميل...' : 'Describe the value proposition, deliverables, and features of this service...'}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
            />
          </div>

          {/* TECHNOLOGIES & TOOLS TAGS (WHAT THE USER REQUESTED IN THE SCREENSHOT) */}
          <div className="p-3.5 bg-neutral-950/70 border border-neutral-800 rounded-2xl space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-white flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                {lang === 'ar' ? 'التقنيات والبرمجيات والأدوات (الوسوم أسفل البطاقة)' : 'Tools & Technologies (Bottom Tags)'}
              </label>
              <span className="text-[10px] text-neutral-400">
                {formData.technologies?.length || 0} {lang === 'ar' ? 'وسوم مضافة' : 'tags'}
              </span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTech();
                  }
                }}
                placeholder={lang === 'ar' ? 'اكتب أداة (مثال: Figma, Photoshop) ثم اضغط إضافة...' : 'Type tool name (e.g. Figma, Photoshop) and hit Add...'}
                className="flex-1 bg-neutral-900 border border-neutral-750 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500"
              />
              <button
                type="button"
                onClick={() => handleAddTech()}
                className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'إضافة' : 'Add'}
              </button>
            </div>

            {/* Current Added Tech Chips */}
            <div className="flex flex-wrap gap-1.5 min-h-[32px] p-2 bg-neutral-900/60 rounded-xl border border-neutral-800/80">
              {(!formData.technologies || formData.technologies.length === 0) ? (
                <span className="text-[11px] text-neutral-500 italic py-0.5">
                  {lang === 'ar' ? 'لم يتم إضافة وسوم بعد. يمكنك كتابتها أو النقر على الاقتراحات أدناه' : 'No tools added yet. Click suggestions below or type your own.'}
                </span>
              ) : (
                formData.technologies.map((t, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-800 border border-neutral-700 text-white text-[11px] font-mono shadow-sm"
                  >
                    <span>{t}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTech(idx)}
                      className="text-neutral-400 hover:text-red-400 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))
              )}
            </div>

            {/* Quick-Add Suggestions */}
            <div>
              <p className="text-[10px] text-neutral-400 mb-1.5 font-semibold">
                {lang === 'ar' ? '⚡ نقرة سريعة للإضافة:' : '⚡ Quick suggestions:'}
              </p>
              <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto custom-scrollbar">
                {popularTechSuggestions.map((sug) => {
                  const isSelected = formData.technologies?.includes(sug);
                  return (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          const idx = formData.technologies?.indexOf(sug);
                          if (idx !== undefined && idx >= 0) handleRemoveTech(idx);
                        } else {
                          handleAddTech(sug);
                        }
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer border ${
                        isSelected
                          ? 'bg-red-950 border-red-700 text-red-300'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
                      }`}
                    >
                      {isSelected ? `✓ ${sug}` : `+ ${sug}`}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* KEY FEATURES & DELIVERABLES */}
          <div className="p-3.5 bg-neutral-950/70 border border-neutral-800 rounded-2xl space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-white flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                {lang === 'ar' ? 'المميزات والمخرجات (Deliverables & Features)' : 'Key Features & Deliverables'}
              </label>
              <span className="text-[10px] text-neutral-400">
                {formData.features?.length || 0} {lang === 'ar' ? 'نقاط' : 'points'}
              </span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddFeature();
                  }
                }}
                placeholder={lang === 'ar' ? 'اكتب ميزة (مثال: هويات بصرية وشعارات متكاملة)...' : 'Type a key feature / deliverable...'}
                className="flex-1 bg-neutral-900 border border-neutral-750 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500"
              />
              <button
                type="button"
                onClick={handleAddFeature}
                className="px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'إضافة' : 'Add'}
              </button>
            </div>

            {formData.features && formData.features.length > 0 && (
              <div className="space-y-1.5">
                {formData.features.map((f, fIdx) => (
                  <div
                    key={fIdx}
                    className="flex items-center justify-between p-2 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-200"
                  >
                    <span className="text-xs">✓ {f}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFeature(fIdx)}
                      className="text-neutral-400 hover:text-red-400 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* DISPLAY ORDER & STATUS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'ترتيب الظهور (Display Order)' : 'Display Order'}
              </label>
              <input
                type="number"
                value={formData.displayOrder ?? 0}
                onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 font-mono"
              />
            </div>

            <div className="flex items-end">
              <label className="w-full flex items-center justify-between p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 cursor-pointer">
                <span className="font-semibold text-neutral-300">
                  {lang === 'ar' ? 'حالة الخدمة (معروضة بالموقع)' : 'Active / Visible'}
                </span>
                <input
                  type="checkbox"
                  checked={formData.active !== false}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="w-4 h-4 accent-red-600 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-neutral-300 font-bold border border-neutral-800 cursor-pointer"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold flex items-center gap-2 shadow-lg shadow-red-600/30 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{lang === 'ar' ? 'حفظ الخدمة' : 'Save Service'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// -------------------------------------------------------------
// 4. SHOWCASE MODAL (ADD / EDIT PORTFOLIO ITEM)
// -------------------------------------------------------------
interface ShowcaseModalProps {
  isOpen: boolean;
  item: PortfolioItem | null;
  onClose: () => void;
  onSave: (data: Partial<PortfolioItem>) => void;
}

export const ShowcaseModal: React.FC<ShowcaseModalProps> = ({
  isOpen,
  item,
  onClose,
  onSave,
}) => {
  const { lang } = useLanguage();
  const [formData, setFormData] = useState<Partial<PortfolioItem>>({
    title: '',
    category: 'Graphic Design',
    client: '',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    websiteUrl: '',
    videoUrl: '',
    metrics: '',
    description: '',
    tags: ['Branding', 'Design'],
  });

  useEffect(() => {
    if (item) {
      setFormData(item);
    } else {
      setFormData({
        title: '',
        category: 'Graphic Design',
        client: '',
        image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
        websiteUrl: '',
        videoUrl: '',
        metrics: '',
        description: '',
        tags: ['Branding', 'Design'],
      });
    }
  }, [item, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-xl bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-white overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 rtl:right-auto rtl:left-5 p-2 rounded-full bg-neutral-950/60 text-neutral-400 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-red-950/80 border border-red-700/50 text-red-400">
            <ImageIcon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold">
              {item
                ? (lang === 'ar' ? 'تعديل عمل بمعرض الأعمال' : 'Edit Portfolio Item')
                : (lang === 'ar' ? 'إضافة مشروع جديد لمعرض الأعمال' : 'Add Showcase Item')}
            </h3>
            <p className="text-xs text-neutral-400">
              {lang === 'ar'
                ? 'إضافة روابط حية، صور عالية الدقة أو فيديوهات لأعمال العملاء'
                : 'Add live links, high-res images or videos for client work'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'عنوان العمل / المشروع (اختياري)' : 'Project Title (Optional)'}
            </label>
            <input
              type="text"
              value={formData.title || ''}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder={lang === 'ar' ? 'مثال: تصميم الهوية البصرية لعلامة تجارية' : 'Neon Horizon Branding & Poster Suite'}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'تصنيف الخدمة *' : 'Service Category *'}
              </label>
              <select
                value={formData.category || 'Graphic Design'}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              >
                <option value="Artificial Intelligence">🤖 {lang === 'ar' ? 'الذكاء الاصطناعي' : 'Artificial Intelligence'}</option>
                <option value="Programming">💻 {lang === 'ar' ? 'البرمجة والتطوير' : 'Programming'}</option>
                <option value="Graphic Design">🎨 {lang === 'ar' ? 'التصميم الجرافيكي' : 'Graphic Design'}</option>
                <option value="Video Editing">🎬 {lang === 'ar' ? 'المونتاج وصناعة الفيديو' : 'Video Editing'}</option>
                <option value="Media Buying">📢 {lang === 'ar' ? 'الإعلانات الممولة' : 'Media Buying'}</option>
                <option value="Future Services">⚡ {lang === 'ar' ? 'خدمات قادمة' : 'Future Services'}</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'اسم العميل' : 'Client Name'}
              </label>
              <input
                type="text"
                value={formData.client || ''}
                onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                placeholder="Aetheria Tech Solutions"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              />
            </div>
          </div>

          <ImageUploader
            value={formData.image || ''}
            onChange={(url) => setFormData({ ...formData, image: url })}
            label={lang === 'ar' ? 'صورة الغلاف للمشروع (اختياري)' : 'Project Cover Image (Optional)'}
            placeholder={lang === 'ar' ? 'ارفع من جهازك أو الصق رابط الصورة' : 'Upload from device or paste image URL'}
            helpText={lang === 'ar' ? 'سيتم عرض هذه الصورة في شبكة أعمال الوكالة' : 'This image will be displayed on the portfolio showcase grid'}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'رابط الموقع الحي (اختياري)' : 'Live Website URL (Optional)'}
              </label>
              <input
                type="text"
                value={formData.websiteUrl || ''}
                onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                placeholder="https://client-demo.com"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-mono text-[11px]"
              />
            </div>

            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'رابط فيديو العمل (YouTube / Vimeo)' : 'Video Reel URL (YouTube/Vimeo)'}
              </label>
              <input
                type="text"
                value={formData.videoUrl || ''}
                onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                placeholder="https://youtube.com/watch?v=..."
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-mono text-[11px]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'شارة النتيجة / الإحصائية المحققة (اختياري)' : 'Key Result / Metric Badge (Optional)'}
            </label>
            <input
              type="text"
              value={formData.metrics || ''}
              onChange={(e) => setFormData({ ...formData, metrics: e.target.value })}
              placeholder={lang === 'ar' ? 'مثال: +420% تفاعل أو اتركه فارغاً' : 'e.g. +420% Engagement or leave empty'}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
            />
          </div>

          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'تفاصيل ومواصفات العمل (اختياري)' : 'Description / Details (Optional)'}
            </label>
            <textarea
              rows={3}
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder={lang === 'ar' ? 'صف فكرة المشروع، خطوات التنفيذ، أو اتركه فارغاً...' : 'Describe the challenge, process, or leave empty...'}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-neutral-300 font-bold border border-neutral-800 cursor-pointer"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold flex items-center gap-2 shadow-lg shadow-red-600/30 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{lang === 'ar' ? 'حفظ العمل' : 'Save Showcase'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// -------------------------------------------------------------
// 5. REVIEW MODAL (ADD / EDIT CLIENT TESTIMONIAL)
// -------------------------------------------------------------
interface ReviewModalProps {
  isOpen: boolean;
  review: ReviewItem | null;
  onClose: () => void;
  onSave: (data: Partial<ReviewItem>) => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  isOpen,
  review,
  onClose,
  onSave,
}) => {
  const { lang } = useLanguage();
  const [formData, setFormData] = useState<Partial<ReviewItem>>({
    name: '',
    role: 'Founder & CEO',
    company: '',
    rating: 5,
    comment: '',
    serviceUsed: 'Graphic Design',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  });

  useEffect(() => {
    if (review) {
      setFormData(review);
    } else {
      setFormData({
        name: '',
        role: 'Founder & CEO',
        company: '',
        rating: 5,
        comment: '',
        serviceUsed: 'Graphic Design',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      });
    }
  }, [review, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-white overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 rtl:right-auto rtl:left-5 p-2 rounded-full bg-neutral-950/60 text-neutral-400 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-red-950/80 border border-red-700/50 text-red-400">
            <Star className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold">
              {review
                ? (lang === 'ar' ? 'تعديل تقييم العميل' : 'Edit Client Review')
                : (lang === 'ar' ? 'إضافة رأي وتقييم عميل' : 'Add Testimonial')}
            </h3>
            <p className="text-xs text-neutral-400">
              {lang === 'ar'
                ? 'إدارة تقييمات العملاء وآرائهم المعروضة في شريط الآراء'
                : 'Manage public client ratings and testimonials'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'اسم العميل *' : 'Client Name *'}
              </label>
              <input
                type="text"
                required
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder={lang === 'ar' ? 'مثال: محمد السعيد' : 'e.g. Marcus Vance'}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              />
            </div>

            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'المسمى الوظيفي / المنصب' : 'Role / Position'}
              </label>
              <input
                type="text"
                value={formData.role || ''}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                placeholder={lang === 'ar' ? 'المدير التنفيذي والمؤسس' : 'Co-Founder & VP'}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'اسم الشركة / العلامة' : 'Company Name'}
              </label>
              <input
                type="text"
                value={formData.company || ''}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                placeholder="Nexus Capital"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              />
            </div>

            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'الخدمة المنفذة' : 'Service Utilized'}
              </label>
              <select
                value={formData.serviceUsed || 'Graphic Design'}
                onChange={(e) => setFormData({ ...formData, serviceUsed: e.target.value })}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              >
                <option value="Artificial Intelligence">🤖 {lang === 'ar' ? 'الذكاء الاصطناعي' : 'Artificial Intelligence'}</option>
                <option value="Programming">💻 {lang === 'ar' ? 'البرمجة والتطوير' : 'Programming'}</option>
                <option value="Graphic Design">🎨 {lang === 'ar' ? 'التصميم الجرافيكي' : 'Graphic Design'}</option>
                <option value="Video Editing">🎬 {lang === 'ar' ? 'المونتاج وصناعة الفيديو' : 'Video Editing'}</option>
                <option value="Media Buying">📢 {lang === 'ar' ? 'الإعلانات الممولة' : 'Media Buying'}</option>
                <option value="Future Services">⚡ {lang === 'ar' ? 'خدمات قادمة' : 'Future Services'}</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'التقييم بالنجوم' : 'Rating (Stars)'}
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFormData({ ...formData, rating: star })}
                  className="p-1 cursor-pointer focus:outline-none"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= (formData.rating || 5)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-neutral-700'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <ImageUploader
            value={formData.avatar || ''}
            onChange={(url) => setFormData({ ...formData, avatar: url })}
            label={lang === 'ar' ? 'صورة العميل الشخصية' : 'Client Avatar Photo'}
            placeholder={lang === 'ar' ? 'ارفع صورة شخصية أو الصق رابط' : 'Upload headshot from device or paste image URL'}
            helpText={lang === 'ar' ? 'تظهر بجانب شهادة ورأي العميل' : "Displayed next to the client's review testimonial"}
          />

          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'نص الرأي والشهادة *' : 'Review Comment *'}
            </label>
            <textarea
              rows={4}
              required
              value={formData.comment || ''}
              onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
              placeholder={lang === 'ar' ? 'اكتب رأي العميل وتجربته مع وكالة Launch...' : "Write the client's testimonial..."}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-neutral-300 font-bold border border-neutral-800 cursor-pointer"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold flex items-center gap-2 shadow-lg shadow-red-600/30 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{lang === 'ar' ? 'حفظ التقييم' : 'Save Review'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// -------------------------------------------------------------
// 6. PARTNER MODAL (ADD / EDIT PARTNER BRAND)
// -------------------------------------------------------------
interface PartnerModalProps {
  isOpen: boolean;
  partner: PartnerItem | null;
  onClose: () => void;
  onSave: (data: Partial<PartnerItem>) => void;
}

export const PartnerModal: React.FC<PartnerModalProps> = ({
  isOpen,
  partner,
  onClose,
  onSave,
}) => {
  const { lang } = useLanguage();
  const [formData, setFormData] = useState<Partial<PartnerItem>>({
    name: '',
    logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80',
    websiteUrl: '',
    tier: 'Enterprise Partner',
  });

  useEffect(() => {
    if (partner) {
      setFormData(partner);
    } else {
      setFormData({
        name: '',
        logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80',
        websiteUrl: '',
        tier: 'Enterprise Partner',
      });
    }
  }, [partner, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-white overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 rtl:right-auto rtl:left-5 p-2 rounded-full bg-neutral-950/60 text-neutral-400 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-red-950/80 border border-red-700/50 text-red-400">
            <Building className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold">
              {partner
                ? (lang === 'ar' ? 'تعديل بيانات الشريك' : 'Edit Partner')
                : (lang === 'ar' ? 'إضافة شريك نجاح جديد' : 'Add Strategic Partner')}
            </h3>
            <p className="text-xs text-neutral-400">
              {lang === 'ar'
                ? 'شعارات الشركاء المعروضة في شريط شركاء النجاح'
                : 'Partner logos displayed in the trusted carousel'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'اسم الشريك / العلامة *' : 'Brand Name *'}
            </label>
            <input
              type="text"
              required
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={lang === 'ar' ? 'مثال: OpenAI / Google Cloud' : 'e.g. OpenAI / Google Cloud'}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
            />
          </div>

          <ImageUploader
            value={formData.logoUrl || ''}
            onChange={(url) => setFormData({ ...formData, logoUrl: url })}
            label={lang === 'ar' ? 'شعار الشريك (Logo)' : 'Brand Logo Image'}
            placeholder={lang === 'ar' ? 'ارفع الشعار من جهازك أو الصق رابط' : 'Upload partner logo from device or paste image URL'}
            helpText={lang === 'ar' ? 'يظهر في شريط شركاء النجاح المتحرك' : 'Displayed in the trusted partner logos slider'}
          />

          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'فئة الشراكة (Tier)' : 'Partner Tier'}
            </label>
            <input
              type="text"
              value={formData.tier || ''}
              onChange={(e) => setFormData({ ...formData, tier: e.target.value })}
              placeholder={lang === 'ar' ? 'شريك استراتيجي (Strategic Partner)' : 'Enterprise Partner'}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
            />
          </div>

          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'رابط موقع الشريك (اختياري)' : 'Website Link (Optional)'}
            </label>
            <input
              type="text"
              value={formData.websiteUrl || ''}
              onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
              placeholder="https://partner-website.com"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-mono text-[11px]"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-neutral-300 font-bold border border-neutral-800 cursor-pointer"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold flex items-center gap-2 shadow-lg shadow-red-600/30 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{lang === 'ar' ? 'حفظ الشريك' : 'Save Partner'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// -------------------------------------------------------------
// 7. TEAM MODAL (ADD / EDIT TEAM MEMBER & RBAC ROLE)
// -------------------------------------------------------------
interface TeamModalProps {
  isOpen: boolean;
  member: TeamMember | null;
  onClose: () => void;
  onSave: (data: Partial<TeamMember>) => void;
}

export const TeamModal: React.FC<TeamModalProps> = ({
  isOpen,
  member,
  onClose,
  onSave,
}) => {
  const { lang } = useLanguage();
  const [formData, setFormData] = useState<Partial<TeamMember>>({
    name: '',
    emailOrUser: '',
    role: 'editor',
    status: 'active',
  });

  useEffect(() => {
    if (member) {
      setFormData(member);
    } else {
      setFormData({
        name: '',
        emailOrUser: '',
        role: 'editor',
        status: 'active',
      });
    }
  }, [member, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-white overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 rtl:right-auto rtl:left-5 p-2 rounded-full bg-neutral-950/60 text-neutral-400 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-red-950/80 border border-red-700/50 text-red-400">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold">
              {member
                ? (lang === 'ar' ? 'تعديل صلاحيات ومسؤوليات العضو' : 'Edit Staff Role & Permissions')
                : (lang === 'ar' ? 'إضافة مسؤول أو عضو جديد للفريق' : 'Add Team Member / Admin')}
            </h3>
            <p className="text-xs text-neutral-400">
              {lang === 'ar'
                ? 'تعيين صلاحيات الوصول (أدمن كامل، محرر، مدير طلبات، أو مشاهد فقط)'
                : 'Assign RBAC permissions & management access'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'اسم العضو / المسؤول *' : 'Staff Member Name *'}
            </label>
            <input
              type="text"
              required
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={lang === 'ar' ? 'مثال: مؤمن جو' : 'e.g. Momen Joo'}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
            />
          </div>

          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'البريد الإلكتروني أو اسم المستخدم *' : 'Email or Username *'}
            </label>
            <input
              type="text"
              required
              value={formData.emailOrUser || ''}
              onChange={(e) => setFormData({ ...formData, emailOrUser: e.target.value })}
              placeholder="e.g. user@gmail.com / momenlaunch"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-mono text-[11px]"
            />
            <p className="text-[10px] text-neutral-500 mt-1">
              {lang === 'ar'
                ? 'عند إدخال إيميل جوجل الخاص بالمستخدم، سيتمكن من تسجيل الدخول مباشرة بالصلاحية المحددة'
                : 'When entered with user email, they can sign in and gain designated permissions'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'الصلاحية الممنوحة (Role)' : 'Assigned Role'}
              </label>
              <select
                value={formData.role || 'editor'}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              >
                <option value="admin">👑 {lang === 'ar' ? 'مسؤول كامل (Admin)' : 'Full Admin'}</option>
                <option value="editor">✏️ {lang === 'ar' ? 'محرر محتوى (Editor)' : 'Content Editor'}</option>
                <option value="leads_manager">📥 {lang === 'ar' ? 'مدير الطلبات والعملاء' : 'Leads Manager'}</option>
                <option value="viewer">👁️ {lang === 'ar' ? 'مشاهد فقط (Viewer)' : 'Read-Only Viewer'}</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'حالة الحساب' : 'Account Status'}
              </label>
              <select
                value={formData.status || 'active'}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              >
                <option value="active">🟢 {lang === 'ar' ? 'نشط ومصرح له' : 'Active Access'}</option>
                <option value="inactive">🔴 {lang === 'ar' ? 'معطل / موقوف' : 'Disabled / Suspended'}</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-neutral-300 font-bold border border-neutral-800 cursor-pointer"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold flex items-center gap-2 shadow-lg shadow-red-600/30 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{lang === 'ar' ? 'حفظ الصلاحيات' : 'Save Staff Access'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// -------------------------------------------------------------
// 8. MANUAL LEAD CREATION MODAL
// -------------------------------------------------------------
interface ManualLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (lead: Omit<LeadSubmission, 'id' | 'createdAt'>) => Promise<void>;
}

export const ManualLeadModal: React.FC<ManualLeadModalProps> = ({ isOpen, onClose, onSave }) => {
  const { lang } = useLanguage();
  const [formData, setFormData] = useState({
    type: 'project_request' as 'project_request' | 'consultation_booking',
    name: '',
    email: '',
    phone: '',
    company: '',
    services: ['Graphic Design'],
    topic: '',
    budget: '$1,000 - $5,000',
    timeline: '1-2 Weeks',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSave({
        type: formData.type,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        company: formData.company,
        services: formData.services,
        topic: formData.topic,
        budget: formData.budget,
        timeline: formData.timeline,
        notes: formData.notes,
        status: 'new',
      });
      onClose();
    } catch (err) {
      console.error('Failed to create lead:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleService = (srv: string) => {
    if (formData.services.includes(srv)) {
      if (formData.services.length > 1) {
        setFormData({ ...formData, services: formData.services.filter((s) => s !== srv) });
      }
    } else {
      setFormData({ ...formData, services: [...formData.services, srv] });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-xl bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-white overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar text-xs"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 rtl:right-auto rtl:left-5 p-2 rounded-full bg-neutral-950/60 text-neutral-400 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-red-950/80 border border-red-700/50 text-red-400">
            <Plus className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold">
              {lang === 'ar' ? 'إضافة طلب / عميل محتمل يدوياً' : 'Add New Lead / Inquiry'}
            </h3>
            <p className="text-xs text-neutral-400">
              {lang === 'ar'
                ? 'تسجيل المكالمات، رسائل واتساب، أو الاستفسارات المباشرة'
                : 'Record phone calls, WhatsApp messages or direct inquiries'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3 p-1 bg-neutral-950 border border-neutral-800 rounded-xl">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'project_request' })}
              className={`py-2 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                formData.type === 'project_request'
                  ? 'bg-red-600 text-white'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              🚀 {lang === 'ar' ? 'طلب مشروع (Project)' : 'Project Lead'}
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'consultation_booking' })}
              className={`py-2 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                formData.type === 'consultation_booking'
                  ? 'bg-red-600 text-white'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              📅 {lang === 'ar' ? 'حجز جلسة استشارية' : 'Consultation Booking'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'الاسم الكامل للعميل *' : 'Lead Full Name *'}
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder={lang === 'ar' ? 'أحمد حسن' : 'Ahmed Hassan'}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              />
            </div>

            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'البريد الإلكتروني *' : 'Email Address *'}
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="ahmed@example.com"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'رقم الهاتف / الواتساب *' : 'Phone / WhatsApp *'}
              </label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+20 100 123 4567"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'اسم الشركة / العلامة' : 'Company / Brand Name'}
              </label>
              <input
                type="text"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                placeholder={lang === 'ar' ? 'شركة النجوم' : 'Alpha Tech'}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-neutral-300 mb-1.5">
              {lang === 'ar' ? 'الخدمات المطلوبة' : 'Interested Services'}
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'Graphic Design', ar: 'التصميم الجرافيكي', en: 'Graphic Design' },
                { id: 'Video Editing', ar: 'المونتاج وصناعة الفيديو', en: 'Video Editing' },
                { id: 'Artificial Intelligence', ar: 'الذكاء الاصطناعي', en: 'Artificial Intelligence' },
                { id: 'Programming', ar: 'البرمجة والتطوير', en: 'Programming' },
                { id: 'Media Buying', ar: 'الإعلانات الممولة', en: 'Media Buying' },
                { id: 'Future Services', ar: 'خدمات قادمة', en: 'Future Services' },
              ].map((srv) => {
                const active = formData.services.includes(srv.id);
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => toggleService(srv.id)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-red-600/30 border-red-500 text-white'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {active ? '✓ ' : '+ '} {lang === 'ar' ? srv.ar : srv.en}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'الميزانية التقديرية' : 'Budget Expectation'}
              </label>
              <input
                type="text"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                placeholder="$1,000 - $5,000"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              />
            </div>

            <div>
              <label className="block font-semibold text-neutral-300 mb-1">
                {lang === 'ar' ? 'الجدول الزمني المطلوب' : 'Target Timeline'}
              </label>
              <input
                type="text"
                value={formData.timeline}
                onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                placeholder={lang === 'ar' ? '1-2 أسابيع' : '1-2 Weeks'}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-neutral-300 mb-1">
              {lang === 'ar' ? 'ملاحظات داخلية ومتطلبات العميل' : 'Internal Notes / Requirements'}
            </label>
            <textarea
              rows={3}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder={lang === 'ar' ? 'ملاحظات إضافية حول المكالمة واحتياجات العميل...' : 'Additional notes from client call...'}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white outline-none focus:border-red-500 font-medium"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-neutral-300 font-bold border border-neutral-800 cursor-pointer"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold flex items-center gap-2 shadow-lg shadow-red-600/30 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{submitting ? (lang === 'ar' ? 'جاري الحفظ...' : 'Saving...') : (lang === 'ar' ? 'حفظ الطلب' : 'Save Lead')}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
