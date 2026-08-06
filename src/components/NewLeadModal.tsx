import React, { useState } from 'react';
import { Lead } from '../types';
import { Plus, Building } from 'lucide-react';
import { buildLead } from '../utils/lead';
import { ModalShell } from './ui/ModalShell';

interface NewLeadModalProps {
  onClose: () => void;
  onAddLead: (lead: Lead) => void;
}

export const NewLeadModal: React.FC<NewLeadModalProps> = ({ onClose, onAddLead }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Dentista / Odontologia');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('São Paulo');
  const [state, setState] = useState('SP');
  const [address, setAddress] = useState('');
  const [rating, setRating] = useState('4.8');
  const [reviewCount, setReviewCount] = useState('25');
  const [website, setWebsite] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const newLeadObj: Lead = buildLead(
      { name, category, phone, address, city, state, rating, reviewCount, website, notes, tags: ['Manual'] },
      {
        idPrefix: 'lead-manual',
        address: 'Endereço cadastrado no Google Maps',
        rating: 4.8,
        reviewCount: 10,
        notes: 'Cadastrado manualmente',
        phoneFallback: '(Sem telefone)'
      }
    );

    onAddLead(newLeadObj);
    onClose();
  };

  return (
    <ModalShell onClose={onClose}>
      <div className="flex items-center gap-3">
        <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20">
          <Building className="w-6 h-6 text-emerald-400" />
        </div>
        <div>
          <h3 className="font-extrabold text-slate-100 text-lg">Adicionar Novo Lead Manual</h3>
          <p className="text-xs text-slate-400">Cadastre um estabelecimento e seu contato de WhatsApp</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1">
            Nome do Estabelecimento: *
          </label>
          <input
            type="text"
            required
            placeholder="Ex: Clínica Odontológica Dra. Camila"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Ramo / Categoria:</label>
            <input
              type="text"
              placeholder="Ex: Dentista, Barbearia, Pet Shop"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">WhatsApp / Telefone:</label>
            <input
              type="text"
              placeholder="Ex: +55 11 98765-4321"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Cidade:</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Estado (UF):</label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1">Endereço Completo:</label>
          <input
            type="text"
            placeholder="Ex: Av. Paulista, 1500 - Bela Vista"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Nota no Google Maps:</label>
            <input
              type="number"
              step="0.1"
              min="1"
              max="5"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Website (Deixe em branco se não tiver):</label>
            <input
              type="url"
              placeholder="https://..."
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1">Observações:</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:bg-slate-800"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Salvar Lead</span>
          </button>
        </div>
      </form>
    </ModalShell>
  );
};
