import React, { useState } from 'react';
import { 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  DollarSign, 
  Tag, 
  FileText, 
  Trash2, 
  Wallet 
} from 'lucide-react';
import { Transaction, TransactionType } from '../types';
import { CATEGORIES } from '../data';

interface AliranTunaiTabProps {
  transactions: Transaction[];
  currencySymbol: string;
  formatRM: (amount: number, symbol?: string) => string;
  onAddTransaction: (newTx: {
    type: TransactionType;
    amount: number;
    description: string;
    date: string;
    category: string;
  }) => void;
  onDeleteTransaction: (id: number) => void;
}

export default function AliranTunaiTab({
  transactions,
  currencySymbol,
  formatRM,
  onAddTransaction,
  onDeleteTransaction,
}: AliranTunaiTabProps) {
  const [formData, setFormData] = useState({
    type: 'pendapatan' as TransactionType,
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    category: CATEGORIES.pendapatan[0],
  });

  const handleTypeChange = (type: TransactionType) => {
    setFormData(prev => ({
      ...prev,
      type,
      category: CATEGORIES[type][0],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountVal = parseFloat(formData.amount);
    if (isNaN(amountVal) || amountVal <= 0 || !formData.description.trim()) return;

    onAddTransaction({
      type: formData.type,
      amount: amountVal,
      description: formData.description.trim(),
      date: formData.date,
      category: formData.category,
    });

    setFormData(prev => ({
      ...prev,
      amount: '',
      description: '',
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 print:hidden">
      {/* Bahagian Borang Tambah Aliran Tunai */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden sticky top-6">
          <div className="bg-slate-50/50 px-6 py-4.5 border-b border-slate-200/80">
            <h2 className="font-bold text-slate-700 uppercase tracking-widest text-xs flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-600" />
              Rekod Aliran Tunai
            </h2>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            
            {/* Jenis Transaksi */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleTypeChange('pendapatan')}
                className={`cursor-pointer border-2 rounded-2xl p-3 text-center font-bold tracking-tight text-xs transition-all flex flex-col items-center justify-center ${formData.type === 'pendapatan' ? 'border-emerald-500 bg-emerald-50/60 text-emerald-850 text-emerald-700' : 'border-slate-100 text-slate-500 hover:bg-slate-50'}`}
              >
                <TrendingUp className="w-5 h-5 mb-1.5 text-emerald-600" />
                Pendapatan
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('perbelanjaan')}
                className={`cursor-pointer border-2 rounded-2xl p-3 text-center font-bold tracking-tight text-xs transition-all flex flex-col items-center justify-center ${formData.type === 'perbelanjaan' ? 'border-rose-500 bg-rose-50/60 text-rose-850 text-rose-600' : 'border-slate-100 text-slate-500 hover:bg-slate-50'}`}
              >
                <TrendingDown className="w-5 h-5 mb-1.5 text-rose-500" />
                Perbelanjaan
              </button>
            </div>

            {/* Tarikh & Amaun */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                  <Calendar className="w-3.5 h-3.5" /> Tarikh
                </label>
                <input 
                  type="date" 
                  value={formData.date}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-700"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                  <DollarSign className="w-3.5 h-3.5" /> Amaun ({currencySymbol})
                </label>
                <input 
                  type="number" 
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-700 font-mono"
                  required
                />
              </div>
            </div>

            {/* Kategori */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                <Tag className="w-3.5 h-3.5" /> Kategori
              </label>
              <select 
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all bg-white text-xs font-semibold text-slate-705"
              >
                {CATEGORIES[formData.type].map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Butiran */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                <FileText className="w-3.5 h-3.5" /> Butiran / Nota
              </label>
              <input 
                type="text" 
                placeholder="Cth: Jualan Nasi Lemak Pagi"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-700"
                required
              />
            </div>

            <button 
              type="submit" 
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-md shadow-indigo-100 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 cursor-pointer text-xs uppercase tracking-wider"
            >
              <Plus className="w-4 h-4" />
              Simpan Transaksi
            </button>
          </form>
        </div>
      </div>

      {/* Bahagian Jadual Transaksi */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden">
          <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-200/80 flex items-center justify-between">
            <h2 className="font-bold text-slate-700 uppercase tracking-widest text-xs flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-550" />
              Sejarah Aliran Tunai
            </h2>
            <span className="bg-indigo-50 border border-indigo-100 text-indigo-650 text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-wider">
              {transactions.length} Transaksi
            </span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-150 bg-slate-50/50">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tarikh</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Butiran & Kategori</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Amaun</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Tindakan</th>
                </tr>
              </thead>
              <tbody>
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-16 text-center text-slate-400">
                      <div className="max-w-xs mx-auto text-center space-y-2">
                        <Wallet className="w-10 h-10 mx-auto text-slate-300" />
                        <p className="font-semibold text-slate-500">Tiada Transaksi Diambil</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  transactions.map((t) => (
                    <tr key={t.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 text-xs text-slate-500 whitespace-nowrap font-semibold">
                        {new Date(t.date).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-800 text-sm leading-tight">{t.description}</p>
                        <span className="inline-block mt-1 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-50 border border-slate-150 text-slate-500">
                          {t.category}
                        </span>
                      </td>
                      <td className={`px-6 py-4 font-black font-display text-right whitespace-nowrap text-base ${t.type === 'pendapatan' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {t.type === 'pendapatan' ? '+' : '-'}{formatRM(t.amount, currencySymbol).replace(currencySymbol, '').trim()}
                      </td>
                      <td className="px-6 py-4 text-center whitespace-nowrap">
                        <button 
                          onClick={() => onDeleteTransaction(t.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50/50 rounded-xl transition-all cursor-pointer"
                          title="Padam rekod"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
