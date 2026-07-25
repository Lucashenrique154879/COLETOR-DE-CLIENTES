import React, { useState } from 'react';
import { Lead } from '../types';
import {
  Zap,
  Search,
  MapPin,
  RefreshCw,
  CheckCircle2,
  Star,
  Globe,
  Phone,
  Sparkles,
  Sliders
} from 'lucide-react';

interface ExtractorSimulatorProps {
  onLeadsExtracted: (newLeads: Lead[]) => void;
}

export const GoogleMapsExtractorSimulator: React.FC<ExtractorSimulatorProps> = ({ onLeadsExtracted }) => {
  const [query, setQuery] = useState<string>('Clínicas Odontológicas');
  const [city, setCity] = useState<string>('São Paulo');
  const [quantity, setQuantity] = useState<number>(6);
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [lastExtracted, setLastExtracted] = useState<Lead[]>([]);

  const handleStartExtraction = async () => {
    if (!query) return;

    setIsExtracting(true);
    setProgress(15);
    setStatusMessage(`Pesquisando no Google Maps por "${query} em ${city}"...`);

    // Simulate progress sequence for immersive user feedback
    await new Promise((r) => setTimeout(r, 600));
    setProgress(40);
    setStatusMessage(`Rolando feed de estabelecimentos e identificando dados de contato...`);

    await new Promise((r) => setTimeout(r, 800));
    setProgress(75);
    setStatusMessage(`Extraindo números de WhatsApp, notas de avaliação e presença de site...`);

    try {
      const resp = await fetch('/api/simulate-scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          city,
          quantity
        })
      });

      const data = await resp.json();

      if (resp.ok && data.extractedLeads) {
        setProgress(100);
        setStatusMessage(`✅ Sucesso! ${data.extractedLeads.length} leads adicionados ao CRM.`);
        setLastExtracted(data.extractedLeads);
        onLeadsExtracted(data.extractedLeads);
      } else {
        setStatusMessage('⚠️ Não foi possível extrair os leads.');
      }
    } catch (err) {
      console.error('Erro na extração simulada:', err);
      setStatusMessage('⚠️ Erro de comunicação com o servidor.');
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Extractor Control Box */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-2xl border border-amber-500/20">
            <Zap className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-100">Simulador de Extrator Google Maps Embutido</h2>
            <p className="text-xs text-slate-400">
              Extraia potenciais clientes diretamente sem precisar abrir o navegador
            </p>
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Nicho ou Palavra-Chave:
            </label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Ex: Dentistas, Barbearias, Auto Peças..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Cidade / Estado:
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-medium"
              >
                <option value="São Paulo">São Paulo - SP</option>
                <option value="Rio de Janeiro">Rio de Janeiro - RJ</option>
                <option value="Curitiba">Curitiba - PR</option>
                <option value="Belo Horizonte">Belo Horizonte - MG</option>
                <option value="Campinas">Campinas - SP</option>
                <option value="Porto Alegre">Porto Alegre - RS</option>
                <option value="Salvador">Salvador - BA</option>
                <option value="Brasília">Brasília - DF</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Quantidade de Leads:
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="15"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 5)}
                className="w-24 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 font-bold text-center focus:outline-none focus:border-amber-500"
              />
              <span className="text-xs text-slate-400">leads por extração</span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleStartExtraction}
          disabled={isExtracting}
          className="w-full bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-black py-3 px-6 rounded-2xl shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
        >
          {isExtracting ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>Extraindo Leads do Google Maps... ({progress}%)</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5 fill-slate-950" />
              <span>Extrair Leads do Google Maps Agora</span>
            </>
          )}
        </button>

        {/* Progress Bar & Status */}
        {isExtracting && (
          <div className="space-y-2">
            <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden p-0.5 border border-slate-800">
              <div
                className="bg-gradient-to-r from-amber-400 to-emerald-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="text-xs text-amber-300 font-medium text-center">{statusMessage}</p>
          </div>
        )}
      </div>

      {/* Extracted Leads Result Display */}
      {lastExtracted.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <h3 className="font-bold text-sm text-slate-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Últimos Leads Capturados ({lastExtracted.length})
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {lastExtracted.map((lead) => (
              <div
                key={lead.id}
                className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl space-y-2 text-xs"
              >
                <div className="font-bold text-slate-100">{lead.name}</div>
                <div className="text-[11px] text-emerald-400 font-medium">{lead.category}</div>
                <div className="flex items-center justify-between text-slate-400 text-[11px]">
                  <span className="flex items-center gap-1 text-amber-400 font-bold">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {lead.rating.toFixed(1)} ({lead.reviewCount})
                  </span>
                  <span>{lead.city}</span>
                </div>
                <div className="font-mono text-slate-200 flex items-center gap-1.5">
                  <Phone className="w-3 h-3 text-emerald-400" />
                  {lead.phone}
                </div>
                <div>
                  {!lead.hasWebsite ? (
                    <span className="text-[10px] bg-amber-500/10 text-amber-300 font-bold px-2 py-0.5 rounded border border-amber-500/20">
                      ⚡ Sem site oficial
                    </span>
                  ) : (
                    <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                      Com site
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
