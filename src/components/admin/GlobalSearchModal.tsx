import React, { useState, useEffect } from 'react';
import {
  Search,
  X,
  Inbox,
  Users,
  Briefcase,
  Layers,
  Image as ImageIcon,
  Star,
  Users2,
  ChevronRight,
} from 'lucide-react';
import { LeadSubmission, TeamMember } from '../../hooks/useFirebaseData';
import { ServiceCardData } from '../ServiceGrid';
import { PortfolioItem, ReviewItem, ClientItem, AgencyProject } from '../../types';
import { AdminTab } from './AdminSidebar';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  leads: LeadSubmission[];
  clients: ClientItem[];
  projects: AgencyProject[];
  services: ServiceCardData[];
  showcase: PortfolioItem[];
  reviews: ReviewItem[];
  teamMembers: TeamMember[];
  onSelectResult: (tab: AdminTab, itemId?: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  leads,
  clients,
  projects,
  services,
  showcase,
  reviews,
  teamMembers,
  onSelectResult,
}) => {
  const [query, setQuery] = useState('');

  // Handle Cmd+K / Ctrl+K keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.toLowerCase().trim();

  const filteredLeads = q
    ? leads.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.email.toLowerCase().includes(q) ||
          l.phone.toLowerCase().includes(q) ||
          (l.company && l.company.toLowerCase().includes(q))
      )
    : [];

  const filteredClients = q
    ? clients.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          (c.company && c.company.toLowerCase().includes(q))
      )
    : [];

  const filteredProjects = q
    ? projects.filter(
        (p) =>
          p.projectName.toLowerCase().includes(q) ||
          p.clientName.toLowerCase().includes(q) ||
          p.service.toLowerCase().includes(q)
      )
    : [];

  const filteredServices = q
    ? services.filter(
        (s) => s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
      )
    : [];

  const filteredShowcase = q
    ? showcase.filter(
        (sc) =>
          sc.title.toLowerCase().includes(q) ||
          sc.client.toLowerCase().includes(q) ||
          sc.category.toLowerCase().includes(q)
      )
    : [];

  const filteredTeam = q
    ? teamMembers.filter(
        (tm) => tm.name.toLowerCase().includes(q) || tm.emailOrUser.toLowerCase().includes(q)
      )
    : [];

  const totalResults =
    filteredLeads.length +
    filteredClients.length +
    filteredProjects.length +
    filteredServices.length +
    filteredShowcase.length +
    filteredTeam.length;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-2xl bg-neutral-950 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-neutral-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-red-500 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search leads, projects, clients, services, showcase, team..."
            className="w-full bg-transparent text-white text-sm font-medium placeholder-neutral-500 outline-none"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-neutral-500 hover:text-white p-1 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="text-[10px] bg-neutral-900 border border-neutral-800 px-2 py-1 rounded text-neutral-400">
            ESC
          </kbd>
        </div>

        {/* Results Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
          {!query ? (
            <div className="text-center py-12 text-neutral-500 space-y-2">
              <Search className="w-8 h-8 text-neutral-700 mx-auto" />
              <p className="text-xs font-semibold">Type a keyword to search across the entire agency database</p>
              <p className="text-[11px] text-neutral-600">Search by client name, project, email, phone, or service title</p>
            </div>
          ) : totalResults === 0 ? (
            <div className="text-center py-12 text-neutral-500">
              <p className="text-sm font-bold text-neutral-400">No results found for "{query}"</p>
              <p className="text-xs mt-1 text-neutral-600">Try searching for a different keyword or name</p>
            </div>
          ) : (
            <>
              {/* Leads */}
              {filteredLeads.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-red-400 uppercase tracking-wider">
                    <Inbox className="w-3.5 h-3.5" />
                    Leads ({filteredLeads.length})
                  </div>
                  <div className="space-y-1">
                    {filteredLeads.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          onSelectResult('leads', item.id);
                          onClose();
                        }}
                        className="p-3 rounded-xl bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-800/80 flex items-center justify-between cursor-pointer transition-colors group"
                      >
                        <div>
                          <p className="text-xs font-bold text-white group-hover:text-red-400 transition-colors">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-neutral-400">
                            {item.email} • {item.phone} {item.company ? `• ${item.company}` : ''}
                          </p>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-950 text-red-400 font-bold border border-red-800/50">
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Clients */}
              {filteredClients.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    <Users className="w-3.5 h-3.5" />
                    Clients ({filteredClients.length})
                  </div>
                  <div className="space-y-1">
                    {filteredClients.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          onSelectResult('clients', item.id);
                          onClose();
                        }}
                        className="p-3 rounded-xl bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-800/80 flex items-center justify-between cursor-pointer transition-colors group"
                      >
                        <div>
                          <p className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-neutral-400">{item.email} • {item.company || 'Private Client'}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-neutral-500 group-hover:text-white" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Projects */}
              {filteredProjects.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-wider">
                    <Briefcase className="w-3.5 h-3.5" />
                    Projects ({filteredProjects.length})
                  </div>
                  <div className="space-y-1">
                    {filteredProjects.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          onSelectResult('projects', item.id);
                          onClose();
                        }}
                        className="p-3 rounded-xl bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-800/80 flex items-center justify-between cursor-pointer transition-colors group"
                      >
                        <div>
                          <p className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors">
                            {item.projectName}
                          </p>
                          <p className="text-[11px] text-neutral-400">Client: {item.clientName} • Service: {item.service}</p>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-950 text-blue-400 font-bold border border-blue-800/50">
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Services */}
              {filteredServices.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
                    <Layers className="w-3.5 h-3.5" />
                    Services ({filteredServices.length})
                  </div>
                  <div className="space-y-1">
                    {filteredServices.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          onSelectResult('services', item.id);
                          onClose();
                        }}
                        className="p-3 rounded-xl bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-800/80 flex items-center justify-between cursor-pointer transition-colors group"
                      >
                        <div>
                          <p className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-neutral-400">{item.category}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-neutral-500 group-hover:text-white" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Showcase */}
              {filteredShowcase.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-400 uppercase tracking-wider">
                    <ImageIcon className="w-3.5 h-3.5" />
                    Showcase ({filteredShowcase.length})
                  </div>
                  <div className="space-y-1">
                    {filteredShowcase.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          onSelectResult('showcase', item.id);
                          onClose();
                        }}
                        className="p-3 rounded-xl bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-800/80 flex items-center justify-between cursor-pointer transition-colors group"
                      >
                        <div>
                          <p className="text-xs font-bold text-white group-hover:text-purple-400 transition-colors">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-neutral-400">Client: {item.client}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-neutral-500 group-hover:text-white" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
