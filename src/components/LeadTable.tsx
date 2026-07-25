import React, { useState, useMemo } from 'react';
import { Lead, LeadStatus } from '../types';
import {
  Search,
  Filter,
  Star,
  Globe,
  MessageSquare,
  Sparkles,
  Phone,
  MapPin,
  Trash2,
  Edit3,
  ExternalLink,
  CheckSquare,
  Square,
  ChevronDown,
  Tag,
  AlertTriangle
} from 'lucide-react';

interface LeadTableProps {
  leads: Lead[];
  onSelectLeadForAi: (lead: Lead) => void;
  onSelectLeadForIntelligence?: (lead: Lead) => void;
  onUpdateLeadStatus: (leadId: string, status: LeadStatus) => void;
  onDeleteLead: (leadId: string) => void;
  onOpenWhatsAppDirect: (lead: Lead) => void;
  onUpdateLeadNotes: (lead: Lead) => void;
  selectedLeadIds: string[];
  setSelectedLeadIds: React.Dispatch<React.SetStateAction<string[]>>;
  onBulkDelete: () => void;
  onBulkAddToQueue: () => void;
}

export const LeadTable: React.FC<LeadTableProps> = ({
  leads,
  onSelectLeadForAi,
  onSelectLeadForIntelligence,
  onUpdateLeadStatus,
  onDeleteLead,
  onOpenWhatsAppDirect,
  onUpdateLeadNotes,
  selectedLeadIds,
  setSelectedLeadIds,
  onBulkDelete,
  onBulkAddToQueue
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('todos');
  const [websiteFilter, setWebsiteFilter] = useState<string>('todos');

  // Extract unique categories and cities
  const categories = useMemo(() => {
    const set = new Set<string>();
    leads.forEach((l) => {
      if (l.category) set.add(l.category);
    });
    return Array.from(set).sort();
  }, [leads]);

  const cities = useMemo(() => {
    const set = new Set<string>();
    leads.forEach((l) => {
      if (l.city) set.add(l.city);
    });
    return Array.from(set).sort();
  }, [leads]);

  // Filtered leads
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      // Search
      const matchesSearch =
        !searchTerm ||
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.phone.includes(searchTerm) ||
        lead.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.address.toLowerCase().includes(searchTerm.toLowerCase());

      // Category
      const matchesCategory = !selectedCategory || lead.category.toLowerCase() === selectedCategory.toLowerCase();

      // City
      const matchesCity = !selectedCity || lead.city.toLowerCase() === selectedCity.toLowerCase();

      // Status
      const matchesStatus = selectedStatus === 'todos' || lead.status === selectedStatus;

      // Website
      const matchesWebsite =
        websiteFilter === 'todos' ||
        (websiteFilter === 'sem_site' && !lead.hasWebsite) ||
        (websiteFilter === 'com_site' && lead.hasWebsite);

      return matchesSearch && matchesCategory && matchesCity && matchesStatus && matchesWebsite;
    });
  }, [leads, searchTerm, selectedCategory, selectedCity, selectedStatus, websiteFilter]);

  const isAllSelected = filteredLeads.length > 0 && selectedLeadIds.length === filteredLeads.length;

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedLeadIds([]);
    } else {
      setSelectedLeadIds(filteredLeads.map((l) => l.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedLeadIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const getStatusBadge = (status: LeadStatus) => {
    switch (status) {
      case 'novo':
        return <span className="bg-blue-500/10 text-blue-400 border border-blue-500/30 text-[11px] font-semibold px-2.5 py-1 rounded-lg">Novo Lead</span>;
      case 'contactado':
        return <span className="bg-purple-500/10 text-purple-400 border border-purple-500/30 text-[11px] font-semibold px-2.5 py-1 rounded-lg">Contactado</span>;
      case 'em_negociacao':
        return <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[11px] font-semibold px-2.5 py-1 rounded-lg">Em Negociação</span>;
      case 'fechado':
        return <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[11px] font-semibold px-2.5 py-1 rounded-lg">Cliente Fechado 🎉</span>;
      case 'nao_qualificado':
        return <span className="bg-slate-800 text-slate-400 border border-slate-700 text-[11px] font-semibold px-2.5 py-1 rounded-lg">Não Qualificado</span>;
      default:
        return null;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
      {/* Search & Filter Header Toolbar */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/60 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por nome, categoria, telefone, cidade..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
            />
          </div>

          {/* Filters Group */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
            >
              <option value="">Todas Categorias</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {/* City Filter */}
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
            >
              <option value="">Todas Cidades</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            {/* Website Status Filter */}
            <select
              value={websiteFilter}
              onChange={(e) => setWebsiteFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500 font-medium"
            >
              <option value="todos">Site: Todos</option>
              <option value="sem_site">⚡ Apenas Sem Site (Oportunidades)</option>
              <option value="com_site">Com Site Oficial</option>
            </select>

            {/* Lead Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500 font-medium"
            >
              <option value="todos">Status: Todos</option>
              <option value="novo">Novos Leads</option>
              <option value="contactado">Contactados</option>
              <option value="em_negociacao">Em Negociação</option>
              <option value="fechado">Fechados</option>
              <option value="nao_qualificado">Não Qualificados</option>
            </select>
          </div>
        </div>

        {/* Bulk Action Bar if selection > 0 */}
        {selectedLeadIds.length > 0 && (
          <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/30 p-2.5 rounded-xl text-xs text-emerald-300 animate-fadeIn">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold">
                {selectedLeadIds.length} leads selecionados
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onBulkAddToQueue}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Adicionar ao Disparador WhatsApp
              </button>
              <button
                onClick={onBulkDelete}
                className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 px-3 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Excluir Selecionados
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Leads Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider font-bold border-b border-slate-800">
            <tr>
              <th className="p-3.5 w-10 text-center">
                <button
                  onClick={toggleSelectAll}
                  className="text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {isAllSelected ? (
                    <CheckSquare className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                </button>
              </th>
              <th className="p-3.5">Estabelecimento / Ramo</th>
              <th className="p-3.5">Avaliação Google</th>
              <th className="p-3.5">Contato / WhatsApp</th>
              <th className="p-3.5">Cidade & Endereço</th>
              <th className="p-3.5">Presença Web</th>
              <th className="p-3.5">Status Funil</th>
              <th className="p-3.5 text-right">Ações WhatsApp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-12 text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Search className="w-8 h-8 text-slate-600 mb-1" />
                    <p className="text-sm font-semibold text-slate-400">Nenhum lead encontrado com estes filtros.</p>
                    <p className="text-xs text-slate-600">Tente buscar por outro termo ou use o simulador de extração.</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => {
                const isSelected = selectedLeadIds.includes(lead.id);

                return (
                  <tr
                    key={lead.id}
                    className={`hover:bg-slate-800/40 transition-colors ${
                      isSelected ? 'bg-emerald-500/5' : ''
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() => toggleSelectRow(lead.id)}
                        className="text-slate-400 hover:text-slate-200"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </td>

                    {/* Establishment & Category */}
                    <td className="p-3.5">
                      <div className="font-bold text-slate-100 text-sm">{lead.name}</div>
                      <div className="text-[11px] text-emerald-400/90 font-medium flex items-center gap-1 mt-0.5">
                        <Tag className="w-3 h-3 text-slate-500" />
                        {lead.category}
                      </div>
                    </td>

                    {/* Rating & Reviews */}
                    <td className="p-3.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-black text-amber-400 text-xs flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {lead.rating.toFixed(1)}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          ({lead.reviewCount} avaliações)
                        </span>
                      </div>
                    </td>

                    {/* Phone / WhatsApp */}
                    <td className="p-3.5">
                      <div className="font-mono text-slate-200 font-semibold text-xs flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        {lead.phone || '(Sem telefone)'}
                      </div>
                    </td>

                    {/* Address / City */}
                    <td className="p-3.5">
                      <div className="text-slate-300 font-medium truncate max-w-[180px]" title={lead.address}>
                        {lead.city} {lead.state ? `- ${lead.state}` : ''}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[200px]" title={lead.address}>
                        {lead.address}
                      </div>
                    </td>

                    {/* Website presence */}
                    <td className="p-3.5">
                      {lead.hasWebsite ? (
                        <a
                          href={lead.website}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 bg-slate-800 text-slate-300 hover:text-emerald-400 text-[11px] font-medium px-2.5 py-1 rounded-lg border border-slate-700 transition-colors"
                        >
                          <Globe className="w-3 h-3 text-blue-400" />
                          Ver Site
                          <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[11px] font-bold px-2.5 py-1 rounded-lg">
                          <AlertTriangle className="w-3 h-3 text-amber-400" />
                          Sem Site Oficial
                        </span>
                      )}
                    </td>

                    {/* Status Selector */}
                    <td className="p-3.5">
                      <div className="relative group inline-block">
                        <select
                          value={lead.status}
                          onChange={(e) => onUpdateLeadStatus(lead.id, e.target.value as LeadStatus)}
                          className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1 focus:outline-none focus:border-emerald-500 cursor-pointer font-medium"
                        >
                          <option value="novo">🔵 Novo Lead</option>
                          <option value="contactado">🟣 Contactado</option>
                          <option value="em_negociacao">🟡 Em Negociação</option>
                          <option value="fechado">🟢 Fechado 🎉</option>
                          <option value="nao_qualificado">⚪ Não Qualificado</option>
                        </select>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                      {/* Direct WhatsApp button */}
                      <button
                        onClick={() => onOpenWhatsAppDirect(lead)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white p-1.5 px-2.5 rounded-lg font-bold text-xs inline-flex items-center gap-1 shadow-sm transition-all active:scale-95"
                        title="Abrir no WhatsApp Web com mensagem"
                      >
                        <MessageSquare className="w-3.5 h-3.5 fill-white text-emerald-600" />
                        <span>WhatsWeb</span>
                      </button>

                      {/* AI Lead Intelligence Score button */}
                      {onSelectLeadForIntelligence && (
                        <button
                          onClick={() => onSelectLeadForIntelligence(lead)}
                          className="bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 border border-purple-500/30 p-1.5 px-2 rounded-lg font-bold text-xs inline-flex items-center gap-1 transition-all"
                          title="Análise Estratégica & Score do Lead com IA"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                          <span>Score IA</span>
                        </button>
                      )}

                      {/* AI Generator button */}
                      <button
                        onClick={() => onSelectLeadForAi(lead)}
                        className="bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/30 p-1.5 px-2.5 rounded-lg font-semibold text-xs inline-flex items-center gap-1 transition-all"
                        title="Gerar Mensagem IA com Gemini"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Pitch IA</span>
                      </button>

                      {/* Notes / Edit */}
                      <button
                        onClick={() => onUpdateLeadNotes(lead)}
                        className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
                        title="Editar Notas"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => onDeleteLead(lead.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                        title="Excluir Lead"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer */}
      <div className="p-3.5 bg-slate-950/60 border-t border-slate-800 text-slate-400 text-xs flex justify-between items-center">
        <span>Exibindo {filteredLeads.length} de {leads.length} leads</span>
        <span className="text-[11px] text-slate-500">Dica: Selecione leads sem site para ofertas de criação de páginas web.</span>
      </div>
    </div>
  );
};
