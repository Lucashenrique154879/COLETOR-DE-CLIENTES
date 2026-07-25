import React from 'react';
import { Lead } from '../types';
import {
  Users,
  Globe,
  MessageCircle,
  CheckCircle,
  TrendingUp,
  Sparkles,
  Zap
} from 'lucide-react';

interface DashboardOverviewProps {
  leads: Lead[];
  onFilterNoWebsite: () => void;
  onFilterNewLeads: () => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  leads,
  onFilterNoWebsite,
  onFilterNewLeads
}) => {
  const totalLeads = leads.length;
  const noWebsiteLeads = leads.filter((l) => !l.hasWebsite).length;
  const contactedLeads = leads.filter((l) => l.status === 'contactado' || l.status === 'em_negociacao').length;
  const closedLeads = leads.filter((l) => l.status === 'fechado').length;
  const conversionRate = totalLeads > 0 ? ((closedLeads / totalLeads) * 100).toFixed(1) : '0';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Total Leads Card */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow-sm hover:border-slate-700 transition-all">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-400">Total de Leads Capturados</span>
          <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl">
            <Users className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-black text-slate-100">{totalLeads}</span>
          <button
            onClick={onFilterNewLeads}
            className="text-[11px] text-blue-400 hover:underline font-semibold"
          >
            Ver todos
          </button>
        </div>
        <p className="text-[11px] text-slate-500 mt-1">Extraídos do Google Maps</p>
      </div>

      {/* No Website Card (Hot Opportunity) */}
      <div className="bg-slate-900/90 border border-amber-500/30 p-4 rounded-2xl shadow-sm hover:border-amber-500/50 transition-all bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/20">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Sem Site Oficial
          </span>
          <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl">
            <Globe className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-black text-amber-400">{noWebsiteLeads}</span>
          <button
            onClick={onFilterNoWebsite}
            className="text-[11px] text-amber-400 hover:underline font-semibold bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20"
          >
            Filtrar Alvos 🎯
          </button>
        </div>
        <p className="text-[11px] text-amber-300/80 mt-1 font-medium">
          {totalLeads > 0 ? Math.round((noWebsiteLeads / totalLeads) * 100) : 0}% dos leads não têm site no Maps
        </p>
      </div>

      {/* Contacted / Pipeline Card */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow-sm hover:border-slate-700 transition-all">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-400">Em Prospecção / Negociação</span>
          <div className="p-2 bg-purple-500/10 text-purple-400 rounded-xl">
            <MessageCircle className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-black text-slate-100">{contactedLeads}</span>
          <span className="text-[11px] text-slate-400">Funil ativo</span>
        </div>
        <p className="text-[11px] text-slate-500 mt-1">
          Disparos e interações iniciadas
        </p>
      </div>

      {/* Conversions Card */}
      <div className="bg-slate-900/90 border border-emerald-500/30 p-4 rounded-2xl shadow-sm hover:border-emerald-500/50 transition-all bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/20">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-emerald-300">Clientes Fechados</span>
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <CheckCircle className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-black text-emerald-400">{closedLeads}</span>
          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
            {conversionRate}% conversão
          </span>
        </div>
        <p className="text-[11px] text-emerald-300/80 mt-1">Contratos fechados via WhatsApp</p>
      </div>
    </div>
  );
};
