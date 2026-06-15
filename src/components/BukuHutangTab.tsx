import React, { useState } from 'react';
import { 
  Plus, 
  User, 
  Calendar, 
  DollarSign, 
  FileText, 
  BookOpen, 
  Clock, 
  TrendingUp, 
  TrendingDown, 
  Check, 
  UserCheck, 
  Trash2 
} from 'lucide-react';
import { Debt, DebtType } from '../types';

interface BukuHutangTabProps {
  debts: Debt[];
  currencySymbol: string;
  formatRM: (amount: number, symbol?: string) => string;
  onAddDebt: (newDebt: {
    name: string;
    amount: number;
    type: DebtType;
    date: string;
    notes: string;
  }) => void;
  onMarkDebtAsPaid: (debt: Debt) => void;
  onMarkDebtAsUnpaid: (debt: Debt) => void;
  onDeleteDebt: (id: number) => void;
}

export default function BukuHutangTab({
  debts,
  currencySymbol,
  formatRM,
  onAddDebt,
  onMarkDebtAsPaid,
  onMarkDebtAsUnpaid,
  onDeleteDebt,
}: BukuHutangTabProps) {
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    type: 'receivable' as DebtType,
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountVal = parseFloat(formData.amount);
    if (!formData.name.trim() || isNaN(amountVal) || amountVal <= 0) return;

    onAddDebt({
      name: formData.name.trim(),
      amount: amountVal,
      type: formData.type,
      date: formData.date,
      notes: formData.notes.trim(),
    });

    setFormData(prev => ({
      ...prev,
      name: '',
      amount: '',
      notes: '',
    }));
  };

  const pendingDebtsCount = debts.filter(d => d.status === 'belum_selesai').length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 print:hidden">
      {/* Borang Tambah Rekod Hutang */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden sticky top-6">
          <div className="bg-slate-50/50 px-6 py-4.5 border-b border-slate-200/80">
            <h2 className="font-bold text-slate-700 uppercase tracking-widest text-xs flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-600" />
              Rekod Hutang Baru
            </h2>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            
            {/* Jenis Hutang */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Jenis Hutang</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, type: 'receivable' }))}
                  className={`cursor-pointer py-2.5 px-2 text-[10px] font-extrabold rounded-xl border-2 transition-all leading-tight text-center ${formData.type === 'receivable' ? 'border-emerald-500 bg-emerald-55 bg-emerald-50/60 text-emerald-800' : 'border-slate-100 text-slate-500 hover:bg-slate-50'}`}
                >
                  Orang Hutang Kita
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, type: 'payable' }))}
                  className={`cursor-pointer py-2.5 px-2 text-[10px] font-extrabold rounded-xl border-2 transition-all leading-tight text-center ${formData.type === 'payable' ? 'border-amber-500 bg-amber-50/60 text-amber-800' : 'border-slate-100 text-slate-500 hover:bg-slate-50'}`}
                >
                  Kita Hutang Orang
                </button>
              </div>
            </div>

            {/* Nama Penanggung Hutang */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                <User className="w-4 h-4 text-slate-400" /> Nama Individu / Pembekal
              </label>
              <input 
                type="text" 
                required
                placeholder="Cth: Abu Bakar"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-700"
              />
            </div>

            {/* Tarikh & Amaun */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                  <Calendar className="w-3.5 h-3.5" /> Tempoh Janji
                </label>
                <input 
                  type="date" 
                  required
                  value={formData.date}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-700"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                  <DollarSign className="w-3.5 h-3.5" /> Amaun ({currencySymbol})
                </label>
                <input 
                  type="number" 
                  required
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-700 font-mono"
                />
              </div>
            </div>

            {/* Butiran/Nota ringkas */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                <FileText className="w-3.5 h-3.5" /> Nota Hutang
              </label>
              <textarea 
                placeholder="Cth: Ambil baki beras guni"
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                rows={2}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-700 resize-none"
              ></textarea>
            </div>

            <button 
              type="submit" 
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-md shadow-indigo-100 transition-all flex items-center justify-center gap-2 cursor-pointer text-xs uppercase tracking-wider mt-2"
            >
              <Plus className="w-4 h-4" />
              Rekod Hutang
            </button>
          </form>
        </div>
      </div>

      {/* Senarai Rekod Buku Hutang */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden">
          <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-200/80 flex items-center justify-between">
            <h2 className="font-bold text-slate-700 uppercase tracking-widest text-xs flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-500" />
              Senarai Buku Hutang
            </h2>
            <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-wider">
              {pendingDebtsCount} Belum Selesai
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-150 bg-slate-50/50">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pihak & Butiran</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Jenis Hutang</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Amaun</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Status / Tindakan</th>
                </tr>
              </thead>
              <tbody>
                {debts.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-16 text-center text-slate-400">
                      <div className="max-w-xs mx-auto text-center space-y-2">
                        <BookOpen className="w-10 h-10 mx-auto text-slate-300" />
                        <p className="font-semibold text-slate-500">Tiada Hutang Direkodkan</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  debts.map((d) => (
                    <tr key={d.id} className={`border-b border-slate-100 hover:bg-slate-50/50 transition-colors ${d.status === 'selesai' ? 'opacity-60 bg-slate-50/30' : ''}`}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <p className={`font-bold text-sm ${d.status === 'selesai' ? 'line-through text-slate-400' : 'text-slate-855 text-slate-800'}`}>
                            {d.name}
                          </p>
                          {d.status === 'selesai' && (
                            <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-[9px] px-1.5 py-0.2 rounded-md font-extrabold uppercase">Selesai</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 font-medium">{d.notes || 'Tiada nota tambahan'}</p>
                        <span className="inline-flex items-center gap-1 mt-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                          <Clock className="w-3 h-3 text-slate-300" /> Tarikh Janji: {new Date(d.date).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        {d.type === 'receivable' ? (
                          <span className="px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide rounded-md bg-emerald-50 border border-emerald-150 text-emerald-850 text-emerald-700 flex items-center gap-1 w-fit">
                            <TrendingUp className="w-3 h-3 text-emerald-600" /> Orang Hutang Kita
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide rounded-md bg-amber-50 border border-amber-155 border-amber-250 border-amber-200 text-amber-850 text-amber-700 flex items-center gap-1 w-fit">
                            <TrendingDown className="w-3 h-3 text-amber-605" /> Kita Hutang Orang
                          </span>
                        )}
                      </td>
                      
                      <td className={`px-6 py-4 font-black font-display text-right whitespace-nowrap text-base ${d.type === 'receivable' ? 'text-emerald-600' : 'text-amber-600'} ${d.status === 'selesai' ? 'text-slate-400 line-through' : ''}`}>
                        {formatRM(d.amount, currencySymbol)}
                      </td>

                      <td className="px-6 py-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          {d.status === 'belum_selesai' ? (
                            <button 
                              onClick={() => onMarkDebtAsPaid(d)}
                              className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-sm cursor-pointer"
                              title="Belum dibayar. Klik untuk selesaikan."
                            >
                              <Clock className="w-3.5 h-3.5 text-amber-600 player" /> Belum Bayar
                            </button>
                          ) : (
                            <button 
                              onClick={() => onMarkDebtAsUnpaid(d)}
                              className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-sm cursor-pointer"
                              title="Dah dibayar. Klik untuk tukar status kepada Belum Bayar."
                            >
                              <Check className="w-3.5 h-3.5 text-emerald-600 font-extrabold" /> Dah Bayar
                            </button>
                          )}
                          <button 
                            onClick={() => onDeleteDebt(d.id)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50/50 rounded-xl transition-all cursor-pointer"
                            title="Padam rekod"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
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
