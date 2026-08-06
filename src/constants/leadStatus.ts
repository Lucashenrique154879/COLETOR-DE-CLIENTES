import { LeadStatus } from '../types';

export interface LeadStatusMeta {
  id: LeadStatus;
  /** Full label used in badges */
  label: string;
  /** Short label used in the "move to" selectors */
  shortLabel: string;
  /** Plural label used in filter dropdowns */
  filterLabel: string;
  /** Column title used in the kanban board */
  kanbanTitle: string;
  emoji: string;
  text: string;
  bg: string;
  border: string;
  kanbanBg: string;
}

export const LEAD_STATUS_META: LeadStatusMeta[] = [
  {
    id: 'novo',
    label: 'Novo Lead',
    shortLabel: 'Novo',
    filterLabel: 'Novos Leads',
    kanbanTitle: '📥 Novos Leads',
    emoji: '🔵',
    text: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    kanbanBg: 'bg-blue-500/10'
  },
  {
    id: 'contactado',
    label: 'Contactado',
    shortLabel: 'Contactado',
    filterLabel: 'Contactados',
    kanbanTitle: '💬 Contactados',
    emoji: '🟣',
    text: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
    kanbanBg: 'bg-purple-500/10'
  },
  {
    id: 'em_negociacao',
    label: 'Em Negociação',
    shortLabel: 'Em Negociação',
    filterLabel: 'Em Negociação',
    kanbanTitle: '🤝 Em Negociação',
    emoji: '🟡',
    text: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    kanbanBg: 'bg-amber-500/10'
  },
  {
    id: 'fechado',
    label: 'Cliente Fechado 🎉',
    shortLabel: 'Fechado 🎉',
    filterLabel: 'Fechados',
    kanbanTitle: '✅ Fechados 🎉',
    emoji: '🟢',
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    kanbanBg: 'bg-emerald-500/10'
  },
  {
    id: 'nao_qualificado',
    label: 'Não Qualificado',
    shortLabel: 'Desqualificado',
    filterLabel: 'Não Qualificados',
    kanbanTitle: '❌ Desqualificados',
    emoji: '⚪',
    text: 'text-slate-400',
    bg: 'bg-slate-800',
    border: 'border-slate-700',
    kanbanBg: 'bg-slate-800/50'
  }
];
