import React, { useState } from 'react';
import { Lead } from '../types';
import { copyTextToClipboard, errorMessage, postJson } from '../lib/api';
import {
  Sparkles,
  X,
  Copy,
  Check,
  MessageSquare,
  Globe,
  Star,
  MapPin,
  Bot,
  Send,
  RefreshCw,
  Zap,
  Sliders
} from 'lucide-react';

interface AiMessageModalProps {
  lead: Lead | null;
  onClose: () => void;
  onSaveMessageToLead: (leadId: string, message: string) => void;
  onOpenWhatsAppWithText: (phone: string, text: string) => void;
}

export const AiMessageModal: React.FC<AiMessageModalProps> = ({
  lead,
  onClose,
  onSaveMessageToLead,
  onOpenWhatsAppWithText
}) => {
  if (!lead) return null;

  const [objective, setObjective] = useState<string>(
    !lead.hasWebsite
      ? 'Criação de Site Profissional e Páginas de Alta Conversão'
      : 'Automação de Atendimento e Vendas no WhatsApp'
  );
  const [tone, setTone] = useState<'persuasivo' | 'consultativo' | 'direto' | 'amigavel'>('persuasivo');
  const [customInstructions, setCustomInstructions] = useState<string>('');
  const [generatedMessage, setGeneratedMessage] = useState<string>(lead.customMessage || '');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateAiMessage = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await postJson<{ message?: string }>('/api/generate-message', {
        lead,
        objective,
        tone,
        customInstructions
      });

      if (!data.message) {
        throw new Error('O servidor não retornou nenhuma mensagem.');
      }

      setGeneratedMessage(data.message);
      onSaveMessageToLead(lead.id, data.message);
    } catch (err) {
      console.error('Erro na API de Mensagem IA:', err);
      setError(errorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedMessage) return;
    try {
      await copyTextToClipboard(generatedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Erro ao copiar mensagem:', err);
      setError(`Não foi possível copiar a mensagem: ${errorMessage(err)}`);
    }
  };

  const handleOpenWhatsApp = () => {
    if (!generatedMessage) return;
    onOpenWhatsAppWithText(lead.rawPhone || lead.phone, generatedMessage);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative space-y-5 my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-100 bg-slate-800/60 hover:bg-slate-800 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-2xl border border-indigo-500/20">
            <Sparkles className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-100 text-lg flex items-center gap-2">
              Gerador de Pitch IA Gemini
            </h3>
            <p className="text-xs text-slate-400">
              Mensagem ultra-personalizada criada sob medida para o perfil do lead
            </p>
          </div>
        </div>

        {/* Lead Profile Banner */}
        <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h4 className="font-bold text-slate-100 text-sm">{lead.name}</h4>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1">
              <span className="text-emerald-400 font-semibold">{lead.category}</span>
              <span>•</span>
              <span className="flex items-center gap-1 text-amber-400 font-bold">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {lead.rating.toFixed(1)} ({lead.reviewCount} avaliações)
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-slate-400">
                <MapPin className="w-3 h-3" />
                {lead.city}
              </span>
            </div>
          </div>

          <div>
            {!lead.hasWebsite ? (
              <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[11px] font-bold px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                ⚡ Oportunidade: Sem Site
              </span>
            ) : (
              <span className="bg-slate-800 text-slate-300 text-[11px] font-medium px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                <Globe className="w-3 h-3 text-blue-400" />
                Possui Site
              </span>
            )}
          </div>
        </div>

        {/* Controls Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Objective Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Objetivo da Mensagem:
            </label>
            <select
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value="Criação de Site Profissional e Páginas de Alta Conversão">
                🌐 Venda de Site Profissional (Para sem site)
              </option>
              <option value="Automação de Atendimento e Vendas no WhatsApp">
                🤖 Bot / Robô de Atendimento WhatsApp
              </option>
              <option value="Gestão de Tráfego Pago e Anúncios Google Ads">
                📈 Tráfego Pago (Aparecer no topo do Google)
              </option>
              <option value="Aumento de Avaliações Positivas no Google Maps">
                ⭐ Gestão de Reputação & Avaliações
              </option>
            </select>
          </div>

          {/* Tone Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Tom de Voz:
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value="persuasivo">🔥 Persuasivo & Amigável</option>
              <option value="consultativo">🤝 Consultativo & Técnico</option>
              <option value="direto">⚡ Curto & Direto</option>
              <option value="amigavel">😊 Descontraído & Amigável</option>
            </select>
          </div>
        </div>

        {/* Custom Instructions */}
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5">
            Instruções Adicionais para a IA (Opcional):
          </label>
          <input
            type="text"
            placeholder="Ex: Oferecer teste grátis de 7 dias, ou mencionar o nome da minha agência..."
            value={customInstructions}
            onChange={(e) => setCustomInstructions(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 .5 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerateAiMessage}
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-white" />
              <span>Gerando Pitch Personalizado com Gemini AI...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{generatedMessage ? 'Regerar Mensagem com IA' : 'Gerar Mensagem de Vendas com IA'}</span>
            </>
          )}
        </button>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-xs">
            {error}
          </div>
        )}

        {/* Generated Message Output Box */}
        {generatedMessage && (
          <div className="space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                Mensagem Pronta para WhatsApp:
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                {generatedMessage.length} caracteres
              </span>
            </div>

            <div className="bg-slate-950 border border-emerald-500/30 p-4 rounded-2xl relative text-xs text-slate-200 leading-relaxed font-sans whitespace-pre-wrap selection:bg-emerald-500/30">
              {generatedMessage}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                onClick={handleCopy}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors border border-slate-700"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-400" />
                    <span>Copiar Texto</span>
                  </>
                )}
              </button>

              <button
                onClick={handleOpenWhatsApp}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
              >
                <Send className="w-4 h-4" />
                <span>Enviar via WhatsApp Web Agora</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
