import React from 'react';
import { Lead, LeadStatus } from '../types';
import {
  Star,
  Globe,
  MessageSquare,
  Sparkles,
  Phone,
  MapPin,
  ChevronRight,
  MoreVertical,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Brain
} from 'lucide-react';

interface LeadKanbanProps {
  leads: Lead[];
  onUpdateLeadStatus: (leadId: string, status: LeadStatus) => void;
  onSelectLeadForAi: (lead: Lead) => void;
  onSelectLeadForIntelligence?: (lead: Lead) => void;
  onOpenWhatsAppDirect: (lead: Lead) => void;
}

const COLUMNS: { id: LeadStatus; title: string; color: string; bg: string; border: string }[] = [
  { id: 'novo', title: '📥 Novos Leads', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30' },
  { id: 'contactado', title: '💬 Contactados', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30' },
  { id: 'em_negociacao', title: '🤝 Em Negociação', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
  { id: 'fechado', title: '✅ Fechados 🎉', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' },
  { id: 'nao_qualificado', title: '❌ Desqualificados', color: 'text-slate-400', bg: 'bg-slate-800/50', border: 'border-slate-700' }
];

export const LeadKanban: React.FC<LeadKanbanProps> = ({
  leads,
  onUpdateLeadStatus,
  onSelectLeadForAi,
  onSelectLeadForIntelligence,
  onOpenWhatsAppDirect
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-6">
      {COLUMNS.map((col) => {
        const columnLeads = leads.filter((l) => l.status === col.id);

        return (
          <div
            key={col.id}
            className="bg-slate-900/90 border border-slate-800 rounded-2xl flex flex-col h-[700px] shadow-lg overflow-hidden"
          >
            {/* Column Header */}
            <div className={`p-3.5 border-b border-slate-800 flex items-center justify-between ${col.bg}`}>
              <h3 className={`font-bold text-xs ${col.color} flex items-center gap-1.5`}>
                {col.title}
              </h3>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${col.border} ${col.color}`}>
                {columnLeads.length}
              </span>
            </div>

            {/* Column Cards Container */}
            <div className="p-3 space-y-3 overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-slate-800">
              {columnLeads.length === 0 ? (
                <div className="border-2 border-dashed border-slate-800/80 rounded-xl p-6 text-center text-slate-600 text-xs">
                  Nenhum lead nesta etapa
                </div>
              ) : (
                columnLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="bg-slate-950 border border-slate-800/90 hover:border-slate-700 p-3.5 rounded-xl shadow-md transition-all group hover:shadow-xl space-y-2.5"
                  >
                    {/* Title & Category */}
                    <div>
                      <h4 className="font-bold text-slate-100 text-xs leading-snug line-clamp-2">
                        {lead.name}
                      </h4>
                      <p className="text-[10px] text-emerald-400 font-medium mt-0.5">
                        {lead.category}
                      </p>
                    </div>

                    {/* Rating & Reviews */}
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1 font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20 text-[10px]">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {lead.rating.toFixed(1)} ({lead.reviewCount})
                      </span>
                      <span className="text-slate-400 text-[10px] flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-500" />
                        {lead.city}
                      </span>
                    </div>

                    {/* Website Badge */}
                    <div>
                      {!lead.hasWebsite ? (
                        <div className="bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[10px] font-bold px-2 py-1 rounded-md flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                          <span>Sem Site Oficial no Maps</span>
                        </div>
                      ) : (
                        <a
                          href={lead.website}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10px] text-slate-400 hover:text-emerald-400 flex items-center gap-1 truncate"
                        >
                          <Globe className="w-3 h-3 text-blue-400 shrink-0" />
                          <span className="truncate">{lead.website}</span>
                        </a>
                      )}
                    </div>

                    {/* Phone */}
                    <div className="text-[11px] font-mono text-slate-300 flex items-center gap-1.5">
                      <Phone className="w-3 h-3 text-emerald-400" />
                      {lead.phone}
                    </div>

                    {/* Move Status Selector */}
                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-1">
                      <select
                        value={lead.status}
                        onChange={(e) => onUpdateLeadStatus(lead.id, e.target.value as LeadStatus)}
                        className="bg-slate-900 border border-slate-800 text-[10px] text-slate-300 rounded px-1.5 py-1 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="novo">Mover: Novo</option>
                        <option value="contactado">Mover: Contactado</option>
                        <option value="em_negociacao">Mover: Em Negociação</option>
                        <option value="fechado">Mover: Fechado 🎉</option>
                        <option value="nao_qualificado">Mover: Desqualificado</option>
                      </select>

                      <div className="flex items-center gap-1">
                        {onSelectLeadForIntelligence && (
                          <button
                            onClick={() => onSelectLeadForIntelligence(lead)}
                            className="p-1.5 bg-purple-600/20 text-purple-300 hover:bg-purple-600/40 rounded-lg transition-colors"
                            title="Análise Inteligente e Score IA"
                          >
                            <Brain className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => onSelectLeadForAi(lead)}
                          className="p-1.5 bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/40 rounded-lg transition-colors"
                          title="Gerar Pitch IA"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onOpenWhatsAppDirect(lead)}
                          className="p-1.5 bg-emerald-600 text-white hover:bg-emerald-500 rounded-lg transition-colors font-bold"
                          title="Abrir WhatsApp Web"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
