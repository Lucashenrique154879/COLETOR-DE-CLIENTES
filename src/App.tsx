import React, { useState, useEffect } from 'react';
import { Lead, LeadStatus, MessageTemplate } from './types';
import { INITIAL_LEADS, INITIAL_TEMPLATES } from './data/initialData';
import { Navbar } from './components/Navbar';
import { DashboardOverview } from './components/DashboardOverview';
import { LeadTable } from './components/LeadTable';
import { LeadKanban } from './components/LeadKanban';
import { AiMessageModal } from './components/AiMessageModal';
import { WhatsAppDispatcher } from './components/WhatsAppDispatcher';
import { GoogleMapsExtractorSimulator } from './components/GoogleMapsExtractorSimulator';
import { ChromeExtensionCenter } from './components/ChromeExtensionCenter';
import { TemplateManager } from './components/TemplateManager';
import { NewLeadModal } from './components/NewLeadModal';
import { AiLeadIntelligenceModal } from './components/AiLeadIntelligenceModal';
import { apiRequest, errorMessage, postJson, putJson } from './lib/api';
import { AlertTriangle, CheckCircle2, MessageSquare, Sparkles, MapPin, Download } from 'lucide-react';

type ToastVariant = 'success' | 'error';

interface LeadsResponse {
  leads?: Lead[];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'crm' | 'kanban' | 'extractor' | 'whatsapp' | 'extension' | 'templates'>('crm');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [templates, setTemplates] = useState<MessageTemplate[]>(INITIAL_TEMPLATES);
  const [selectedLeadForAi, setSelectedLeadForAi] = useState<Lead | null>(null);
  const [selectedLeadForIntelligence, setSelectedLeadForIntelligence] = useState<Lead | null>(null);
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [isNewLeadModalOpen, setIsNewLeadModalOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; variant: ToastVariant } | null>(null);

  const backendUrl = typeof window !== 'undefined' ? window.location.origin : 'https://ais-dev-2msa2np3dfjre2nmge2xba-323340250010.us-east1.run.app';

  // Fetch leads on mount
  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const data = await apiRequest<LeadsResponse>('/api/leads');
      if (Array.isArray(data.leads) && data.leads.length > 0) {
        setLeads(data.leads);
      } else {
        setLeads(INITIAL_LEADS);
      }
    } catch (err) {
      console.error('Falha ao carregar leads da API:', err);
      setLeads(INITIAL_LEADS);
      showToast(
        `Não foi possível carregar os leads do servidor (exibindo dados de demonstração): ${errorMessage(err)}`,
        'error'
      );
    }
  };

  const showToast = (msg: string, variant: ToastVariant = 'success') => {
    setToast({ message: msg, variant });
    setTimeout(() => setToast(null), variant === 'error' ? 6000 : 3500);
  };

  /**
   * Applies an optimistic update, reverting it and surfacing the error when the
   * server request fails.
   */
  const withRollback = async (
    apply: (current: Lead[]) => Lead[],
    request: () => Promise<unknown>,
    successMessage: string,
    failureMessage: string
  ) => {
    let previousLeads: Lead[] | null = null;
    setLeads((prev) => {
      previousLeads ??= prev;
      return apply(prev);
    });

    try {
      await request();
      showToast(successMessage);
    } catch (err) {
      console.error(failureMessage, err);
      if (previousLeads) setLeads(previousLeads);
      showToast(`${failureMessage} ${errorMessage(err)}`, 'error');
    }
  };

  const handleUpdateLeadStatus = async (leadId: string, status: LeadStatus) => {
    const lastContactedAt = new Date().toISOString();

    await withRollback(
      (current) => current.map((l) => (l.id === leadId ? { ...l, status, lastContactedAt } : l)),
      () => putJson(`/api/leads/${leadId}`, { status, lastContactedAt }),
      'Status do lead atualizado!',
      'Erro ao atualizar status:'
    );
  };

  const handleSaveMessageToLead = async (leadId: string, message: string) => {
    await withRollback(
      (current) => current.map((l) => (l.id === leadId ? { ...l, customMessage: message } : l)),
      () => putJson(`/api/leads/${leadId}`, { customMessage: message }),
      'Mensagem salva no lead com sucesso!',
      'Erro ao salvar mensagem no lead:'
    );
  };

  const handleDeleteLead = async (leadId: string) => {
    const previousSelection = selectedLeadIds;
    setSelectedLeadIds((prev) => prev.filter((id) => id !== leadId));

    let failed = false;
    await withRollback(
      (current) => current.filter((l) => l.id !== leadId),
      () => apiRequest(`/api/leads/${leadId}`, { method: 'DELETE' }).catch((err) => {
        failed = true;
        throw err;
      }),
      'Lead removido!',
      'Erro ao excluir lead:'
    );

    if (failed) {
      setSelectedLeadIds(previousSelection);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedLeadIds.length === 0) return;
    const idsToDelete = [...selectedLeadIds];
    setSelectedLeadIds([]);

    let failed = false;
    await withRollback(
      (current) => current.filter((l) => !idsToDelete.includes(l.id)),
      () => postJson('/api/leads/bulk-delete', { ids: idsToDelete }).catch((err) => {
        failed = true;
        throw err;
      }),
      `${idsToDelete.length} leads excluídos.`,
      'Erro em exclusão em lote:'
    );

    if (failed) {
      setSelectedLeadIds(idsToDelete);
    }
  };

  const handleBulkAddToQueue = () => {
    setActiveTab('whatsapp');
    showToast(`${selectedLeadIds.length} leads enviados para o disparador WhatsApp!`);
  };

  /** Opens WhatsApp Web, warning the user when the browser blocks the popup. */
  const openWhatsAppWindow = (url: string): boolean => {
    const opened = window.open(url, '_blank');
    if (!opened) {
      showToast(
        'O navegador bloqueou a abertura do WhatsApp Web. Permita pop-ups para este site e tente novamente.',
        'error'
      );
      return false;
    }
    return true;
  };

  const handleOpenWhatsAppDirect = (lead: Lead, customMsg?: string) => {
    const phoneClean = (lead.rawPhone || lead.phone || '').replace(/\D/g, '');
    const messageToSend = customMsg || lead.customMessage || `Olá, falo com a equipe do ${lead.name}? Notei seu perfil no Google Maps...`;

    const encodedText = encodeURIComponent(messageToSend);
    const waUrl = phoneClean
      ? `https://web.whatsapp.com/send?phone=${phoneClean.startsWith('55') ? phoneClean : '55' + phoneClean}&text=${encodedText}`
      : `https://web.whatsapp.com`;

    if (!openWhatsAppWindow(waUrl)) return;
    void handleUpdateLeadStatus(lead.id, 'contactado');
  };

  const handleOpenWhatsAppWithText = (phone: string, text: string) => {
    const phoneClean = (phone || '').replace(/\D/g, '');
    const encodedText = encodeURIComponent(text);
    const waUrl = phoneClean
      ? `https://web.whatsapp.com/send?phone=${phoneClean.startsWith('55') ? phoneClean : '55' + phoneClean}&text=${encodedText}`
      : `https://web.whatsapp.com`;

    openWhatsAppWindow(waUrl);
  };

  const handleUpdateLeadNotes = async (lead: Lead) => {
    const currentNotes = lead.notes || '';
    const newNotes = prompt(`Editar observações para ${lead.name}:`, currentNotes);
    if (newNotes === null) return;

    await withRollback(
      (current) => current.map((l) => (l.id === lead.id ? { ...l, notes: newNotes } : l)),
      () => putJson(`/api/leads/${lead.id}`, { notes: newNotes }),
      'Observações salvas.',
      'Erro ao salvar observações:'
    );
  };

  const handleAddManualLead = async (newLead: Lead) => {
    await withRollback(
      (current) => [newLead, ...current],
      () => postJson('/api/leads', newLead),
      'Novo lead cadastrado com sucesso!',
      'Erro ao cadastrar lead:'
    );
  };

  const handleLeadsExtracted = (newLeads: Lead[]) => {
    setLeads((prev) => [...newLeads, ...prev]);
    showToast(`${newLeads.length} novos leads importados do Google Maps!`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-emerald-500 selection:text-slate-950">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 max-w-sm font-extrabold text-xs px-4 py-3 rounded-2xl shadow-2xl flex items-start gap-2 ${
            toast.variant === 'error' ? 'bg-red-500 text-slate-50' : 'bg-emerald-500 text-slate-950 animate-bounce'
          }`}
        >
          {toast.variant === 'error' ? (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 fill-slate-950 text-emerald-500 shrink-0 mt-0.5" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        totalLeads={leads.length}
        onOpenNewLeadModal={() => setIsNewLeadModalOpen(true)}
        onOpenDownloadZip={() => setActiveTab('extension')}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Top Overview Cards */}
        <DashboardOverview
          leads={leads}
          onFilterNoWebsite={() => {
            setActiveTab('crm');
          }}
          onFilterNewLeads={() => {
            setActiveTab('crm');
          }}
        />

        {/* Tab Views */}
        {activeTab === 'crm' && (
          <LeadTable
            leads={leads}
            onSelectLeadForAi={(lead) => setSelectedLeadForAi(lead)}
            onSelectLeadForIntelligence={(lead) => setSelectedLeadForIntelligence(lead)}
            onUpdateLeadStatus={handleUpdateLeadStatus}
            onDeleteLead={handleDeleteLead}
            onOpenWhatsAppDirect={(lead) => handleOpenWhatsAppDirect(lead)}
            onUpdateLeadNotes={handleUpdateLeadNotes}
            selectedLeadIds={selectedLeadIds}
            setSelectedLeadIds={setSelectedLeadIds}
            onBulkDelete={handleBulkDelete}
            onBulkAddToQueue={handleBulkAddToQueue}
          />
        )}

        {activeTab === 'kanban' && (
          <LeadKanban
            leads={leads}
            onUpdateLeadStatus={handleUpdateLeadStatus}
            onSelectLeadForAi={(lead) => setSelectedLeadForAi(lead)}
            onSelectLeadForIntelligence={(lead) => setSelectedLeadForIntelligence(lead)}
            onOpenWhatsAppDirect={(lead) => handleOpenWhatsAppDirect(lead)}
          />
        )}

        {activeTab === 'extractor' && (
          <GoogleMapsExtractorSimulator onLeadsExtracted={handleLeadsExtracted} />
        )}

        {activeTab === 'whatsapp' && (
          <WhatsAppDispatcher
            leads={leads}
            templates={templates}
            onUpdateLeadStatus={handleUpdateLeadStatus}
            onOpenWhatsAppWithText={handleOpenWhatsAppWithText}
          />
        )}

        {activeTab === 'extension' && <ChromeExtensionCenter backendUrl={backendUrl} />}

        {activeTab === 'templates' && (
          <TemplateManager
            templates={templates}
            onSaveTemplate={(tpl) => {
              setTemplates((prev) => {
                const idx = prev.findIndex((t) => t.id === tpl.id);
                if (idx >= 0) {
                  const copy = [...prev];
                  copy[idx] = tpl;
                  return copy;
                }
                return [...prev, tpl];
              });
              showToast('Modelo salvo com sucesso.');
            }}
            onDeleteTemplate={(id) => {
              setTemplates((prev) => prev.filter((t) => t.id !== id));
              showToast('Modelo removido.');
            }}
          />
        )}
      </main>

      {/* AI Gemini Pitch Modal */}
      {selectedLeadForAi && (
        <AiMessageModal
          lead={selectedLeadForAi}
          onClose={() => setSelectedLeadForAi(null)}
          onSaveMessageToLead={handleSaveMessageToLead}
          onOpenWhatsAppWithText={handleOpenWhatsAppWithText}
        />
      )}

      {/* AI Intelligence & Score Modal */}
      {selectedLeadForIntelligence && (
        <AiLeadIntelligenceModal
          lead={selectedLeadForIntelligence}
          onClose={() => setSelectedLeadForIntelligence(null)}
          onOpenWhatsAppDirect={(lead, msg) => {
            handleOpenWhatsAppDirect(lead, msg);
            setSelectedLeadForIntelligence(null);
          }}
        />
      )}

      {/* Manual New Lead Modal */}
      {isNewLeadModalOpen && (
        <NewLeadModal
          onClose={() => setIsNewLeadModalOpen(false)}
          onAddLead={handleAddManualLead}
        />
      )}
    </div>
  );
}
