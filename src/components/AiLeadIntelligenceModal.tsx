import React, { useState, useEffect } from 'react';
import { Lead, AiLeadInsight } from '../types';
import { copyTextToClipboard, errorMessage, postJson } from '../lib/api';
import {
  Sparkles,
  X,
  Target,
  DollarSign,
  AlertCircle,
  MessageSquare,
  Copy,
  Check,
  Send,
  Brain,
  ChevronRight,
  TrendingUp,
  ShieldCheck
} from 'lucide-react';

interface AiLeadIntelligenceModalProps {
  lead: Lead | null;
  onClose: () => void;
  onOpenWhatsAppDirect: (lead: Lead, customMessage?: string) => void;
}

export const AiLeadIntelligenceModal: React.FC<AiLeadIntelligenceModalProps> = ({
  lead,
  onClose,
  onOpenWhatsAppDirect
}) => {
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<AiLeadInsight | null>(null);
  const [activeStepTab, setActiveStepTab] = useState<'step1' | 'step2' | 'step3'>('step1');
  const [copiedText, setCopiedText] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  useEffect(() => {
    if (lead) {
      if (lead.aiInsight) {
        setInsight(lead.aiInsight);
      } else {
        runAiAnalysis();
      }
    }
  }, [lead]);

  const runAiAnalysis = async () => {
    if (!lead) return;
    setLoading(true);
    setError(null);
    setWarning(null);
    try {
      const data = await postJson<{ insight?: AiLeadInsight; fallback?: boolean; warning?: string }>(
        '/api/ai-lead-intelligence',
        { lead }
      );

      if (!data.insight) {
        throw new Error('O servidor não retornou nenhuma análise para este lead.');
      }

      setInsight(data.insight);
      if (data.fallback) {
        setWarning(data.warning || 'Análise gerada localmente porque a IA está indisponível.');
      }
    } catch (err) {
      console.error('Erro ao analisar lead com IA:', err);
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (!lead) return null;

  const currentMsg =
    insight?.followUpMessages?.[activeStepTab] ||
    `Olá equipe do ${lead.name}! Vi a ficha de vocês no Google Maps em ${lead.city}...`;

  const copyToClipboard = async (text: string) => {
    try {
      await copyTextToClipboard(text);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    } catch (err) {
      console.error('Erro ao copiar mensagem:', err);
      setError(`Não foi possível copiar a mensagem: ${errorMessage(err)}`);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';
    if (score >= 70) return 'text-amber-400 border-amber-500/40 bg-amber-500/10';
    return 'text-blue-400 border-blue-500/40 bg-blue-500/10';
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="p-6 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                  Inteligência IA Gemini
                </span>
                <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-black px-2 py-0.5 rounded-full">
                  Score de Conversão
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-100 mt-0.5">{lead.name}</h2>
              <p className="text-xs text-slate-400">
                {lead.category} • {lead.city}, {lead.state || 'SP'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {loading ? (
            <div className="py-16 text-center space-y-4">
              <div className="inline-flex p-4 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 animate-pulse">
                <Sparkles className="w-8 h-8 animate-spin" />
              </div>
              <h3 className="text-lg font-bold text-slate-200">
                Processando análise comercial com Inteligência Artificial Gemini...
              </h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Avaliando nota no Google Maps, presença de site, densidade de avaliações e
                relevância em {lead.city}.
              </p>
            </div>
          ) : error && !insight ? (
            <div className="py-12 text-center space-y-4">
              <div className="inline-flex p-4 rounded-full bg-red-500/10 border border-red-500/30 text-red-400">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-200">Falha ao analisar este lead</h3>
              <p className="text-xs text-red-300 max-w-md mx-auto break-words">{error}</p>
              <button
                onClick={runAiAnalysis}
                className="bg-indigo-500 hover:bg-indigo-400 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold"
              >
                Tentar novamente
              </button>
            </div>
          ) : insight ? (
            <>
              {(error || warning) && (
                <div
                  className={`p-3 rounded-2xl border text-xs font-semibold flex items-start gap-2 ${
                    error
                      ? 'bg-red-500/10 border-red-500/30 text-red-300'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="break-words">{error || warning}</span>
                </div>
              )}
            </>
          ) : null}
          {!loading && insight ? (
            <>
              {/* Overview Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Score Card */}
                <div className={`p-4 rounded-2xl border ${getScoreColor(insight.score)} flex flex-col justify-between`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider opacity-80">
                      Pontuação Comercial
                    </span>
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div className="my-2 flex items-baseline gap-1">
                    <span className="text-4xl font-black">{insight.score}</span>
                    <span className="text-sm font-semibold opacity-70">/100</span>
                  </div>
                  <span className="text-[11px] font-medium opacity-90">
                    {insight.score >= 85 ? '🔥 Oportunidade Quente de Fechamento' : '💡 Boa oportunidade de abordagem'}
                  </span>
                </div>

                {/* Opportunity Type */}
                <div className="p-4 rounded-2xl border border-slate-800 bg-slate-950/60 flex flex-col justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider">
                    <Target className="w-4 h-4" />
                    Oportunidade de Venda
                  </div>
                  <div className="my-2 text-sm font-bold text-slate-200 leading-snug">
                    {insight.opportunityType}
                  </div>
                  <span className="text-[11px] text-slate-400">Serviço ideal recomendado</span>
                </div>

                {/* Estimated Deal Value */}
                <div className="p-4 rounded-2xl border border-slate-800 bg-slate-950/60 flex flex-col justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    <DollarSign className="w-4 h-4" />
                    Valor Estimado
                  </div>
                  <div className="my-2 text-xl font-black text-emerald-400">
                    {insight.estimatedValue}
                  </div>
                  <span className="text-[11px] text-slate-400">Potencial por contrato</span>
                </div>
              </div>

              {/* Key Pain Points & Pitch Strategy */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Pain Points */}
                <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-2">
                  <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Pontos de Dor Detectados
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {insight.keyPainPoints.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-amber-400 mt-0.5">•</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Pitch Strategy */}
                <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-2">
                  <h4 className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4" />
                    Ângulo de Abordagem Sugerido
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-medium">
                    "{insight.pitchAngle}"
                  </p>
                  <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                    <strong>Próximo Passo:</strong> {insight.recommendedNextStep}
                  </div>
                </div>
              </div>

              {/* Multi-Step Follow-Up Sequence */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    Sequência de Abordagem Inteligente para WhatsApp
                  </h4>
                  <button
                    onClick={runAiAnalysis}
                    className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    Recalcular IA
                  </button>
                </div>

                {/* Step Tabs */}
                <div className="flex border-b border-slate-800 gap-2">
                  <button
                    onClick={() => setActiveStepTab('step1')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-t-xl transition-all ${
                      activeStepTab === 'step1'
                        ? 'bg-emerald-500/20 text-emerald-300 border-b-2 border-emerald-500'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Mensagem 1 (Apresentação)
                  </button>
                  <button
                    onClick={() => setActiveStepTab('step2')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-t-xl transition-all ${
                      activeStepTab === 'step2'
                        ? 'bg-emerald-500/20 text-emerald-300 border-b-2 border-emerald-500'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Mensagem 2 (Follow-up 24h)
                  </button>
                  <button
                    onClick={() => setActiveStepTab('step3')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-t-xl transition-all ${
                      activeStepTab === 'step3'
                        ? 'bg-emerald-500/20 text-emerald-300 border-b-2 border-emerald-500'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Mensagem 3 (Última Chamada)
                  </button>
                </div>

                {/* Message Content Box */}
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl relative">
                  <p className="text-xs text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
                    {currentMsg}
                  </p>
                </div>

                {/* Dispatch & Copy Buttons */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => copyToClipboard(currentMsg)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
                  >
                    {copiedText ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar Texto</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => onOpenWhatsAppDirect(lead, currentMsg)}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-95"
                  >
                    <Send className="w-4 h-4 fill-slate-950" />
                    <span>Disparar no WhatsApp Web Agora</span>
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950/90 border-t border-slate-800 flex justify-between items-center text-xs text-slate-500">
          <span>Google Gemini 3.6 Flash Engine</span>
          <button
            onClick={onClose}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl font-semibold"
          >
            Fechar Análise
          </button>
        </div>
      </div>
    </div>
  );
};
