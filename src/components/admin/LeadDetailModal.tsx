import React, { useState } from 'react';
import {
  X,
  Mail,
  Phone,
  Building,
  Calendar,
  Clock,
  UserCheck,
  Save,
  Trash2,
  CheckCircle2,
  Sparkles,
  DollarSign,
  FileText,
  UserPlus,
} from 'lucide-react';
import { LeadSubmission, TeamMember } from '../../hooks/useFirebaseData';
import { WhatsAppButton } from '../WhatsAppButton';

interface LeadDetailModalProps {
  lead: LeadSubmission | null;
  onClose: () => void;
  onUpdateStatus: (id: string, status: LeadSubmission['status']) => Promise<void>;
  onUpdateDetails: (id: string, data: Partial<LeadSubmission>) => Promise<void>;
  onDeleteLead: (id: string) => Promise<void>;
  onConvertToClient: (lead: LeadSubmission) => Promise<void>;
  teamMembers: TeamMember[];
}

export const LeadDetailModal: React.FC<LeadDetailModalProps> = ({
  lead,
  onClose,
  onUpdateStatus,
  onUpdateDetails,
  onDeleteLead,
  onConvertToClient,
  teamMembers,
}) => {
  if (!lead) return null;

  const [status, setStatus] = useState<LeadSubmission['status']>(lead.status);
  const [internalNotes, setInternalNotes] = useState(lead.internalNotes || '');
  const [assignedTo, setAssignedTo] = useState(lead.assignedTo || '');
  const [budget, setBudget] = useState(lead.budget || '');
  const [saving, setSaving] = useState(false);
  const [converting, setConverting] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (status !== lead.status) {
        await onUpdateStatus(lead.id, status);
      }
      await onUpdateDetails(lead.id, {
        internalNotes,
        assignedTo,
        budget,
      });
      onClose();
    } catch (e) {
      console.error('Error updating lead:', e);
    } finally {
      setSaving(false);
    }
  };

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showConvertConfirm, setShowConvertConfirm] = useState(false);

  const handleConvert = async () => {
    setConverting(true);
    try {
      await onConvertToClient(lead);
      onClose();
    } catch (e) {
      console.error('Error converting lead:', e);
    } finally {
      setConverting(false);
      setShowConvertConfirm(false);
    }
  };

  const handleDelete = async () => {
    try {
      await onDeleteLead(lead.id);
      onClose();
    } catch (e) {
      console.error('Error deleting lead:', e);
    } finally {
      setShowDeleteConfirm(false);
    }
  };

  const formattedDate = lead.createdAt?.seconds
    ? new Date(lead.createdAt.seconds * 1000).toLocaleString()
    : lead.date || 'N/A';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-2xl bg-neutral-950 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 text-red-500 border border-red-500/30 flex items-center justify-center font-bold text-sm">
              {lead.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                {lead.name}
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-300 font-semibold border border-neutral-700">
                  {lead.type === 'project_request' ? 'Project Lead' : 'Consultation'}
                </span>
              </h2>
              <p className="text-xs text-neutral-400">ID: {lead.id} • Received: {formattedDate}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white bg-neutral-900 border border-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar text-xs">
          {/* Contact Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-neutral-900/80 border border-neutral-800">
            <div className="flex items-center gap-2 text-neutral-300">
              <Mail className="w-4 h-4 text-red-400 shrink-0" />
              <a href={`mailto:${lead.email}`} className="font-semibold text-white hover:underline truncate">
                {lead.email}
              </a>
            </div>
            <div className="flex items-center justify-between gap-2 text-neutral-300">
              <div className="flex items-center gap-2 min-w-0">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <a href={`tel:${lead.phone}`} className="font-semibold text-white hover:underline truncate">
                  {lead.phone}
                </a>
              </div>
              <WhatsAppButton
                phone={lead.phone}
                customerName={lead.name}
                size="sm"
                showLabel={true}
              />
            </div>
            {lead.company && (
              <div className="flex items-center gap-2 text-neutral-300 sm:col-span-2">
                <Building className="w-4 h-4 text-red-400 shrink-0" />
                <span className="font-semibold text-white">Company: {lead.company}</span>
              </div>
            )}
          </div>

          {/* Requested Services & Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-red-500" />
              Lead Specifics
            </h4>

            {lead.services && lead.services.length > 0 && (
              <div className="space-y-1">
                <span className="text-neutral-400">Requested Services:</span>
                <div className="flex flex-wrap gap-1.5">
                  {lead.services.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-red-950/80 text-red-400 font-bold border border-red-800/60 text-[11px]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {lead.businessGoal && (
              <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1">
                <span className="text-neutral-400 font-semibold">Business Goal:</span>
                <p className="text-white leading-relaxed">{lead.businessGoal}</p>
              </div>
            )}

            {lead.notes && (
              <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1">
                <span className="text-neutral-400 font-semibold">Client Notes / Message:</span>
                <p className="text-white leading-relaxed whitespace-pre-wrap">{lead.notes}</p>
              </div>
            )}

            {(lead.date || lead.timeSlot) && (
              <div className="flex items-center gap-4 text-neutral-300 p-3 rounded-xl bg-neutral-900 border border-neutral-800">
                {lead.date && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" /> Date: {lead.date}
                  </span>
                )}
                {lead.timeSlot && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400" /> Slot: {lead.timeSlot}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Administrative Pipeline Controls */}
          <div className="space-y-4 pt-4 border-t border-neutral-800">
            <h4 className="text-xs font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-blue-500" />
              Lead Status & Management
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Pipeline Status Selector */}
              <div>
                <label className="block text-neutral-400 font-semibold mb-1">Pipeline Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 font-bold"
                >
                  <option value="new">📥 New Inquiry</option>
                  <option value="contacted">📞 Contacted</option>
                  <option value="proposal">📝 Proposal Sent</option>
                  <option value="in_progress">⚡ In Progress</option>
                  <option value="completed">✅ Completed</option>
                  <option value="cancelled">❌ Cancelled</option>
                </select>
              </div>

              {/* Assignee */}
              <div>
                <label className="block text-neutral-400 font-semibold mb-1">Assigned Team Member</label>
                <select
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white outline-none focus:border-red-500 font-semibold"
                >
                  <option value="">-- Unassigned --</option>
                  {teamMembers.map((tm) => (
                    <option key={tm.id} value={tm.name}>
                      {tm.name} ({tm.role})
                    </option>
                  ))}
                </select>
              </div>

              {/* Estimated Budget */}
              <div className="sm:col-span-2">
                <label className="block text-neutral-400 font-semibold mb-1">Estimated Budget ($)</label>
                <div className="relative">
                  <DollarSign className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="e.g. 5,000 USD"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-white outline-none focus:border-red-500 font-medium"
                  />
                </div>
              </div>

              {/* Internal Notes */}
              <div className="sm:col-span-2">
                <label className="block text-neutral-400 font-semibold mb-1">Internal Agency Notes</label>
                <textarea
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  rows={3}
                  placeholder="Private notes for team discussion, follow-up history, client preferences..."
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-3 text-white outline-none focus:border-red-500 font-medium"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 border-t border-neutral-800 bg-neutral-900/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {showDeleteConfirm ? (
              <div className="flex items-center gap-2 bg-red-950/90 border border-red-800/80 p-1.5 rounded-xl">
                <span className="text-xs text-red-300 font-bold px-1">Confirm Delete?</span>
                <button
                  onClick={handleDelete}
                  className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Yes, Delete
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-2 py-1 rounded-lg bg-neutral-800 text-neutral-300 text-xs font-semibold hover:bg-neutral-700 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-3 py-2 rounded-xl bg-red-950/80 hover:bg-red-900 text-red-400 border border-red-800/80 font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Lead
              </button>
            )}

            {showConvertConfirm ? (
              <div className="flex items-center gap-2 bg-emerald-950/90 border border-emerald-800/80 p-1.5 rounded-xl">
                <span className="text-xs text-emerald-300 font-bold px-1">Convert to Client?</span>
                <button
                  onClick={handleConvert}
                  disabled={converting}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {converting ? 'Converting...' : 'Yes, Convert'}
                </button>
                <button
                  onClick={() => setShowConvertConfirm(false)}
                  className="px-2 py-1 rounded-lg bg-neutral-800 text-neutral-300 text-xs font-semibold hover:bg-neutral-700 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowConvertConfirm(true)}
                disabled={converting}
                className="px-3 py-2 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 text-emerald-400 border border-emerald-800/80 font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                {converting ? 'Converting...' : 'Convert to Client'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold border border-neutral-800"
            >
              Cancel
            </button>

            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold flex items-center gap-1.5 shadow-lg shadow-red-600/30 transition-all disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
