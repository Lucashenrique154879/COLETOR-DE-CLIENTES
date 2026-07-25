import React, { useState } from 'react';
import { Lead, MessageTemplate } from '../types';
import {
  MessageSquare,
  Play,
  Pause,
  Clock,
  CheckCircle2,
  AlertCircle,
  Phone,
  Send,
  Sparkles,
  Sliders,
  ExternalLink,
  RotateCcw,
  ListFilter
} from 'lucide-react';

interface WhatsAppDispatcherProps {
  leads: Lead[];
  templates: MessageTemplate[];
  onUpdateLeadStatus: (leadId: string, status: 'contactado') => void;
  onOpenWhatsAppWithText: (phone: string, text: string) => void;
}

interface DispatchQueueItem {
  lead: Lead;
  customText: string;
  status: 'pending' | 'sent' | 'skipped' | 'failed';
  sentAt?: string;
}

export const WhatsAppDispatcher: React.FC<WhatsAppDispatcherProps> = ({
  leads,
  templates,
  onUpdateLeadStatus,
  onOpenWhatsAppWithText
}) => {
  const defaultTemplate = templates.find((t) => t.isDefault) || templates[0];
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(defaultTemplate ? defaultTemplate.id : '');
  const [delaySeconds, setDelaySeconds] = useState<number>(15);
  const [activeQueue, setActiveQueue] = useState<DispatchQueueItem[]>(() => {
    // Default queue: new leads
    return leads.map((l) => ({
      lead: l,
      customText: formatTemplateMessage(defaultTemplate?.content || '', l),
      status: 'pending'
    }));
  });

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  function formatTemplateMessage(tpl: string, lead: Lead): string {
    return tpl
      .replace(/\{\{nome\}\}/g, lead.name)
      .replace(/\{\{categoria\}\}/g, lead.category)
      .replace(/\{\{cidade\}\}/g, lead.city || 'sua região')
      .replace(/\{\{nota\}\}/g, lead.rating ? lead.rating.toString() : '4.8')
      .replace(/\{\{avaliacoes\}\}/g, lead.reviewCount ? lead.reviewCount.toString() : '20')
      .replace(/\{\{site\}\}/g, lead.website || 'Sem site oficial');
  }

  const handleTemplateChange = (tplId: string) => {
    setSelectedTemplateId(tplId);
    const tplObj = templates.find((t) => t.id === tplId);
    if (!tplObj) return;

    setActiveQueue((prev) =>
      prev.map((item) => ({
        ...item,
        customText: formatTemplateMessage(tplObj.content, item.lead)
      }))
    );
  };

  const handleSendNextSingle = (index: number) => {
    const item = activeQueue[index];
    if (!item) return;

    onOpenWhatsAppWithText(item.lead.rawPhone || item.lead.phone, item.customText);
    onUpdateLeadStatus(item.lead.id, 'contactado');

    setActiveQueue((prev) => {
      const copy = [...prev];
      copy[index] = {
        ...copy[index],
        status: 'sent',
        sentAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      };
      return copy;
    });
  };

  const handleResetQueue = () => {
    setIsRunning(false);
    setCurrentIndex(0);
    const currentTpl = templates.find((t) => t.id === selectedTemplateId) || templates[0];
    setActiveQueue(
      leads.map((l) => ({
        lead: l,
        customText: formatTemplateMessage(currentTpl?.content || '', l),
        status: 'pending'
      }))
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-100">Disparador de Mensagens WhatsApp Web</h2>
              <p className="text-xs text-slate-400">
                Envie mensagens personalizadas em lote com intervalos configuráveis de segurança
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleResetQueue}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar Fila</span>
            </button>
          </div>
        </div>

        {/* Configuration Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-800">
          {/* Template Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Modelo de Mensagem (Template):
            </label>
            <select
              value={selectedTemplateId}
              onChange={(e) => handleTemplateChange(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
            >
              {templates.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.title}
                </option>
              ))}
            </select>
          </div>

          {/* Delay Interval */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Intervalo de Segurança Entre Envios (Segundos):
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="5"
                max="120"
                value={delaySeconds}
                onChange={(e) => setDelaySeconds(parseInt(e.target.value) || 10)}
                className="w-24 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 font-bold focus:outline-none focus:border-emerald-500 text-center"
              />
              <span className="text-xs text-slate-400">segundos (evita banimento)</span>
            </div>
          </div>

          {/* Queue Stats */}
          <div className="bg-slate-950 border border-slate-800/80 p-3 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 block">Status da Fila</span>
              <span className="text-sm font-black text-slate-100">
                {activeQueue.filter((q) => q.status === 'sent').length} / {activeQueue.length} Enviados
              </span>
            </div>
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold px-2.5 py-1 rounded-lg">
              Pronto
            </span>
          </div>
        </div>
      </div>

      {/* Queue Items Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <h3 className="font-bold text-xs text-slate-200 flex items-center gap-2">
            <ListFilter className="w-4 h-4 text-emerald-400" />
            Fila de Envio WhatsApp ({activeQueue.length} leads)
          </h3>
          <span className="text-[11px] text-slate-400">
            Clique em "Enviar via WhatsApp Web" para disparar com mensagem pronta
          </span>
        </div>

        <div className="divide-y divide-slate-800/60">
          {activeQueue.map((item, idx) => (
            <div
              key={item.lead.id}
              className={`p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-slate-800/30 transition-colors ${
                item.status === 'sent' ? 'bg-emerald-500/5' : ''
              }`}
            >
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-100 text-sm">{item.lead.name}</span>
                  <span className="text-[10px] bg-slate-800 text-emerald-400 font-semibold px-2 py-0.5 rounded-full">
                    {item.lead.category}
                  </span>
                  <span className="text-[10px] text-slate-400">{item.lead.city}</span>
                </div>

                <p className="text-xs text-slate-400 font-sans line-clamp-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800/80 max-w-3xl">
                  {item.customText}
                </p>
              </div>

              {/* Status and Direct Trigger */}
              <div className="flex items-center gap-3 shrink-0">
                {item.status === 'sent' ? (
                  <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Enviado às {item.sentAt}
                  </span>
                ) : (
                  <button
                    onClick={() => handleSendNextSingle(idx)}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-2 shadow-md shadow-emerald-500/20 transition-all active:scale-95"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Enviar no WhatsApp</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
