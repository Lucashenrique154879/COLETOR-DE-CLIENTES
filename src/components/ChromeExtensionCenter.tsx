import React, { useState } from 'react';
import JSZip from 'jszip';
import { getChromeExtensionFiles, ChromeExtensionFile } from '../data/chromeExtensionFiles';
import { apiRequest, copyTextToClipboard, errorMessage } from '../lib/api';
import {
  Puzzle,
  Download,
  Copy,
  Check,
  Code2,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Terminal,
  FileCode,
  Zap,
  HelpCircle,
  Laptop
} from 'lucide-react';

interface ChromeExtensionCenterProps {
  backendUrl: string;
}

export const ChromeExtensionCenter: React.FC<ChromeExtensionCenterProps> = ({ backendUrl }) => {
  const extensionFiles = getChromeExtensionFiles(backendUrl);
  const [activeFile, setActiveFile] = useState<string>('manifest.json');
  const [copiedFile, setCopiedFile] = useState<boolean>(false);
  const [isZipping, setIsZipping] = useState<boolean>(false);
  const [pingStatus, setPingStatus] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const selectedFileData = extensionFiles.find((f) => f.name === activeFile) || extensionFiles[0];

  const handleDownloadZip = async () => {
    setIsZipping(true);
    setActionError(null);
    try {
      const zip = new JSZip();

      // Add all extension files to zip
      extensionFiles.forEach((file) => {
        zip.file(file.name, file.content);
      });

      // Generate blob
      const content = await zip.generateAsync({ type: 'blob' });

      // Create download anchor
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'LeadMap_Chrome_Extension_Pro.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Erro ao gerar ZIP:', err);
      setActionError(`Não foi possível gerar o arquivo .zip da extensão: ${errorMessage(err)}`);
    } finally {
      setIsZipping(false);
    }
  };

  const handleCopyCode = async () => {
    setActionError(null);
    try {
      await copyTextToClipboard(selectedFileData.content);
      setCopiedFile(true);
      setTimeout(() => setCopiedFile(false), 2000);
    } catch (err) {
      console.error('Erro ao copiar código da extensão:', err);
      setActionError(`Não foi possível copiar o código: ${errorMessage(err)}`);
    }
  };

  const handleTestPing = async () => {
    setPingStatus('Testando conexão com o servidor...');
    try {
      await apiRequest('/api/health');
      setPingStatus('✅ Conexão ativa! O backend está pronto para receber leads da Extensão Chrome.');
    } catch (err) {
      console.error('Falha no ping ao backend:', err);
      setPingStatus(`⚠️ Falha ao contatar o backend: ${errorMessage(err)}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner & Download Action */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20 shadow-inner">
            <Puzzle className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-slate-100">Extensão Oficial do Chrome (Manifest V3)</h2>
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                Pronta para Usar
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Instale a extensão no Google Chrome para extrair telefones, avaliações e sites direto da navegação do Google Maps.
            </p>
          </div>
        </div>

        {actionError && (
          <div className="w-full md:w-auto bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-semibold px-4 py-3 rounded-2xl break-words">
            {actionError}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-stretch gap-3 w-full md:w-auto">
          <button
            onClick={handleDownloadZip}
            disabled={isZipping}
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-6 py-3 rounded-2xl shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all active:scale-95 text-xs whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{isZipping ? 'Compactando...' : 'Baixar Extensão (.zip)'}</span>
          </button>
        </div>
      </div>

      {/* Installation Walkthrough Guide */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="font-extrabold text-slate-100 text-sm flex items-center gap-2">
          <Laptop className="w-4 h-4 text-emerald-400" />
          Passo a Passo de Instalação no Google Chrome
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
          {/* Step 1 */}
          <div className="bg-slate-950 border border-slate-800/80 p-4 rounded-2xl space-y-2 relative">
            <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-extrabold text-xs flex items-center justify-center border border-emerald-500/30">
              1
            </span>
            <h4 className="font-bold text-slate-200 text-xs">Baixe & Extraia o ZIP</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Clique no botão verde acima para baixar o arquivo <code className="text-emerald-400 font-mono">LeadMap_Chrome_Extension_Pro.zip</code> e descompate numa pasta.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-slate-950 border border-slate-800/80 p-4 rounded-2xl space-y-2 relative">
            <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-extrabold text-xs flex items-center justify-center border border-emerald-500/30">
              2
            </span>
            <h4 className="font-bold text-slate-200 text-xs">Abra chrome://extensions</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Digite <code className="text-indigo-400 font-mono">chrome://extensions</code> na barra de navegação do seu Chrome.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-slate-950 border border-slate-800/80 p-4 rounded-2xl space-y-2 relative">
            <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-extrabold text-xs flex items-center justify-center border border-emerald-500/30">
              3
            </span>
            <h4 className="font-bold text-slate-200 text-xs">Modo do Desenvolvedor</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              No canto superior direito da página de extensões, ative a chave <strong>"Modo do desenvolvedor"</strong>.
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-slate-950 border border-slate-800/80 p-4 rounded-2xl space-y-2 relative">
            <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-extrabold text-xs flex items-center justify-center border border-emerald-500/30">
              4
            </span>
            <h4 className="font-bold text-slate-200 text-xs">Carregar Sem Compactação</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Clique em <strong>"Carregar sem compactação"</strong> e selecione a pasta onde você descompactou os arquivos!
            </p>
          </div>
        </div>

        {/* Connection Ping Tester */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-xs text-slate-300 font-medium">
              Endereço do Servidor do Painel para a Extensão: <strong className="text-emerald-400 font-mono">{backendUrl}</strong>
            </span>
          </div>
          <button
            onClick={handleTestPing}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-3.5 py-1.5 rounded-xl border border-slate-700 transition-colors"
          >
            Testar Conexão da Extensão
          </button>
        </div>

        {pingStatus && (
          <p className="text-xs text-emerald-400 font-medium bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
            {pingStatus}
          </p>
        )}
      </div>

      {/* Code Inspector / Source Viewer */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 bg-slate-950/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-emerald-400" />
            <h3 className="font-bold text-xs text-slate-200">Inspeção de Código da Extensão</h3>
          </div>

          <button
            onClick={handleCopyCode}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            {copiedFile ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedFile ? 'Copiado!' : 'Copiar Código'}</span>
          </button>
        </div>

        {/* File Tabs */}
        <div className="flex items-center gap-1 p-2 bg-slate-950 border-b border-slate-800/80 overflow-x-auto">
          {extensionFiles.map((file) => (
            <button
              key={file.name}
              onClick={() => setActiveFile(file.name)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all whitespace-nowrap ${
                activeFile === file.name
                  ? 'bg-slate-800 text-emerald-400 font-bold border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {file.name}
            </button>
          ))}
        </div>

        {/* File Description */}
        <div className="p-3 bg-slate-950/60 text-slate-400 text-[11px] border-b border-slate-800/60">
          📌 {selectedFileData.description}
        </div>

        {/* Code Content */}
        <div className="p-4 bg-slate-950 overflow-x-auto max-h-[450px]">
          <pre className="font-mono text-xs text-slate-300 leading-relaxed select-all">
            {selectedFileData.content}
          </pre>
        </div>
      </div>
    </div>
  );
};
