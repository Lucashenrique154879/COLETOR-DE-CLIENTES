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
import { CheckCircle2, MessageSquare, Sparkles, MapPin, Download } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'crm' | 'kanban' | 'extractor' | 'whatsapp' | 'extension' | 'templates'>('crm');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [templates, setTemplates] = useState<MessageTemplate[]>(INITIAL_TEMPLATES);
  const [selectedLeadForAi, setSelectedLeadForAi] = useState<Lead | null>(null);
  const [selectedLeadForIntelligence, setSelectedLeadForIntelligence] = useState<Lead | null>(null);
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [isNewLeadModalOpen, setIsNewLeadModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const backendUrl = typeof window !== 'undefined' ? window.location.origin : 'https://ais-dev-2msa2np3dfjre2nmge2xba-323340250010.us-east1.run.app';

  // Fetch leads on mount
  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const resp = await fetch('/api/leads');
      if (resp.ok) {
        const data = await resp.json();
        if (data.leads && Array.isArray(data.leads) && data.leads.length > 0) {
          setLeads(data.leads);
        } else {
          setLeads(INITIAL_LEADS);
        }
      } else {
        setLeads(INITIAL_LEADS);
      }
    } catch (err) {
      console.error('Falha ao carregar leads da API:', err);
      setLeads(INITIAL_LEADS);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleUpdateLeadStatus = async (leadId: string, status: LeadStatus) => {
    // Optimistic UI update
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status, lastContactedAt: new Date().toISOString() } : l))
    );

    try {
      await fetch(`/api/leads/${leadId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, lastContactedAt: new Date().toISOString() })
      });
      showToast('Status do lead atualizado!');
    } catch (err) {
      console.error('Erro ao atualizar status:', err);
    }
  };

  const handleSaveMessageToLead = async (leadId: string, message: string) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, customMessage: message } : l))
    );

    try {
      await fetch(`/api/leads/${leadId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customMessage: message })
      });
      showToast('Mensagem salva no lead com sucesso!');
    } catch (err) {
      console.error('Erro ao salvar mensagem:', err);
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== leadId));
    setSelectedLeadIds((prev) => prev.filter((id) => id !== leadId));

    try {
      await fetch(`/api/leads/${leadId}`, { method: 'DELETE' });
      showToast('Lead removido!');
    } catch (err) {
      console.error('Erro ao excluir lead:', err);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedLeadIds.length === 0) return;
    const idsToDelete = [...selectedLeadIds];

    setLeads((prev) => prev.filter((l) => !idsToDelete.includes(l.id)));
    setSelectedLeadIds([]);

    try {
      await fetch('/api/leads/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: idsToDelete })
      });
      showToast(`${idsToDelete.length} leads excluídos.`);
    } catch (err) {
      console.error('Erro em exclusão em lote:', err);
    }
  };

  const handleBulkAddToQueue = () => {
    setActiveTab('whatsapp');
    showToast(`${selectedLeadIds.length} leads enviados para o disparador WhatsApp!`);
  };

  const handleOpenWhatsAppDirect = (lead: Lead, customMsg?: string) => {
    const phoneClean = (lead.rawPhone || lead.phone || '').replace(/\D/g, '');
    const messageToSend = customMsg || lead.customMessage || `Olá, falo com a equipe do ${lead.name}? Notei seu perfil no Google Maps...`;

    const encodedText = encodeURIComponent(messageToSend);
    const waUrl = phoneClean
      ? `https://web.whatsapp.com/send?phone=${phoneClean.startsWith('55') ? phoneClean : '55' + phoneClean}&text=${encodedText}`
      : `https://web.whatsapp.com`;

    window.open(waUrl, '_blank');
    handleUpdateLeadStatus(lead.id, 'contactado');
  };

  const handleOpenWhatsAppWithText = (phone: string, text: string) => {
    const phoneClean = (phone || '').replace(/\D/g, '');
    const encodedText = encodeURIComponent(text);
    const waUrl = phoneClean
      ? `https://web.whatsapp.com/send?phone=${phoneClean.startsWith('55') ? phoneClean : '55' + phoneClean}&text=${encodedText}`
      : `https://web.whatsapp.com`;

    window.open(waUrl, '_blank');
  };

  const handleUpdateLeadNotes = (lead: Lead) => {
    const currentNotes = lead.notes || '';
    const newNotes = prompt(`Editar observações para ${lead.name}:`, currentNotes);
    if (newNotes !== null) {
      setLeads((prev) =>
        prev.map((l) => (l.id === lead.id ? { ...l, notes: newNotes } : l))
      );
      fetch(`/api/leads/${lead.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: newNotes })
      }).catch(console.error);
      showToast('Observações salvas.');
    }
  };

  const handleAddManualLead = (newLead: Lead) => {
    setLeads((prev) => [newLead, ...prev]);
    fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newLead)
    }).catch(console.error);
    showToast('Novo lead cadastrado com sucesso!');
  };

  const handleLeadsExtracted = (newLeads: Lead[]) => {
    setLeads((prev) => [...newLeads, ...prev]);
    showToast(`${newLeads.length} novos leads importados do Google Maps!`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-emerald-500 selection:text-slate-950">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-500 text-slate-950 font-extrabold text-xs px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 fill-slate-950 text-emerald-500" />
          <span>{toastMessage}</span>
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
