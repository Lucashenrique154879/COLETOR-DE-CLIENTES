import React, { useState } from 'react';
import { MessageTemplate } from '../types';
import {
  FileText,
  Plus,
  Trash2,
  Edit3,
  Check,
  Star,
  Copy,
  Sparkles
} from 'lucide-react';
import { TEMPLATE_VARIABLES } from '../utils/template';

interface TemplateManagerProps {
  templates: MessageTemplate[];
  onSaveTemplate: (template: MessageTemplate) => void;
  onDeleteTemplate: (id: string) => void;
}

export const TemplateManager: React.FC<TemplateManagerProps> = ({
  templates,
  onSaveTemplate,
  onDeleteTemplate
}) => {
  const [editingTemplate, setEditingTemplate] = useState<Partial<MessageTemplate> | null>(null);

  const handleCreateNew = () => {
    setEditingTemplate({
      id: `tpl-${Date.now()}`,
      title: '',
      category: 'Vendas',
      content: 'Olá {{nome}}! Notei seu perfil no Google Maps em {{cidade}} com nota {{nota}} ⭐...',
      isDefault: false
    });
  };

  const handleSave = () => {
    if (!editingTemplate || !editingTemplate.title || !editingTemplate.content) return;
    onSaveTemplate(editingTemplate as MessageTemplate);
    setEditingTemplate(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            Modelos de Mensagens (WhatsApp Templates)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Crie scripts reutilizáveis com variáveis automáticas do lead
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Modelo</span>
        </button>
      </div>

      {/* Editor Modal / Panel if editing */}
      {editingTemplate && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4 shadow-2xl animate-fadeIn">
          <h3 className="font-bold text-sm text-slate-100">
            {editingTemplate.id ? 'Editar Modelo de Mensagem' : 'Criar Novo Modelo'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Título do Modelo:</label>
              <input
                type="text"
                value={editingTemplate.title || ''}
                onChange={(e) => setEditingTemplate((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Ex: Pitch de Venda de Site Profissional"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Categoria:</label>
              <input
                type="text"
                value={editingTemplate.category || ''}
                onChange={(e) => setEditingTemplate((prev) => ({ ...prev, category: e.target.value }))}
                placeholder="Ex: Venda de Sites, Tráfego Pago, Bot WhatsApp"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Conteúdo com Variáveis:</label>
            <textarea
              rows={5}
              value={editingTemplate.content || ''}
              onChange={(e) => setEditingTemplate((prev) => ({ ...prev, content: e.target.value }))}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-sans leading-relaxed"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Variáveis disponíveis:{' '}
              {TEMPLATE_VARIABLES.map((variable, index) => (
                <React.Fragment key={variable}>
                  {index > 0 && ', '}
                  <code className="text-emerald-400 font-mono">{`{{${variable}}}`}</code>
                </React.Fragment>
              ))}
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setEditingTemplate(null)}
              className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs"
            >
              Salvar Modelo
            </button>
          </div>
        </div>
      )}

      {/* Templates List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3 shadow-lg flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-100 text-sm">{tpl.title}</span>
                <span className="text-[10px] bg-slate-800 text-emerald-400 font-semibold px-2 py-0.5 rounded-full">
                  {tpl.category}
                </span>
              </div>
              <p className="text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800/80 font-sans leading-relaxed whitespace-pre-wrap">
                {tpl.content}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs">
              <span className="text-slate-500 text-[10px]">
                {tpl.isDefault ? '⭐ Modelo Padrão' : 'Customizável'}
              </span>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setEditingTemplate(tpl)}
                  className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteTemplate(tpl.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
