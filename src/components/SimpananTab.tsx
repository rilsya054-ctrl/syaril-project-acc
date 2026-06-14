import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  PiggyBank, 
  Coins, 
  Briefcase, 
  Percent, 
  MinusCircle, 
  Trash2 
} from 'lucide-react';
import { SavingsInvestment, SavingsType } from '../types';

interface SimpananTabProps {
  savingsInvestments: SavingsInvestment[];
  currencySymbol: string;
  formatRM: (amount: number, symbol?: string) => string;
  onAddSavings: (newRecord: {
    type: SavingsType;
    name: string;
    amount: number;
    target: number | null;
    returnRate: number | null;
    notes: string;
  }) => void;
  onAdjustSavingsAmount: (item: SavingsInvestment, adjustAmount: number, adjustType: 'deposit' | 'withdraw') => void;
  onRecordInvestmentDividend: (item: SavingsInvestment) => void;
  onDeleteSavings: (id: number) => void;
}

export default function SimpananTab({
  savingsInvestments,
  currencySymbol,
  formatRM,
  onAddSavings,
  onAdjustSavingsAmount,
  onRecordInvestmentDividend,
  onDeleteSavings,
}: SimpananTabProps) {
  const [formData, setFormData] = useState({
    type: 'simpanan' as SavingsType,
    name: '',
    amount: '',
    target: '',
    returnRate: '',
    notes: '',
  });

  const [filterType, setFilterType] = useState('Semua');
  const [quickAmountInputs, setQuickAmountInputs] = useState<Record<number, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(formData.amount);
    const parsedTarget = formData.target ? parseFloat(formData.target) : null;
    const parsedRate = formData.returnRate ? parseFloat(formData.returnRate) : null;

    if (!formData.name.trim() || isNaN(parsedAmount) || parsedAmount < 0) return;

    onAddSavings({
      type: formData.type,
      name: formData.name.trim(),
      amount: parsedAmount,
      target: formData.type === 'simpanan' ? parsedTarget : null,
      returnRate: formData.type === 'pelaburan' ? parsedRate : null,
      notes: formData.notes.trim(),
    });

    setFormData({
      type: 'simpanan',
      name: '',
      amount: '',
      target: '',
      returnRate: '',
      notes: '',
    });
  };

  const filteredItems = useMemo(() => {
    return savingsInvestments.filter(item => {
      return filterType === 'Semua' || item.type === filterType;
    });
  }, [savingsInvestments, filterType]);

  const stats = useMemo(() => {
    const totalSavings = savingsInvestments
      .filter(item => item.type === 'simpanan')
      .reduce((sum, item) => sum + item.amount, 0);

    const totalInvestments = savingsInvestments
      .filter(item => item.type === 'pelaburan')
      .reduce((sum, item) => sum + item.amount, 0);

    return { totalSavings, totalInvestments };
  }, [savingsInvestments]);

  const handleAdjustClick = (item: SavingsInvestment, adjustType: 'deposit' | 'withdraw') => {
    const inputVal = quickAmountInputs[item.id];
    const parsedAmount = parseFloat(inputVal);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;

    onAdjustSavingsAmount(item, parsedAmount, adjustType);

    setQuickAmountInputs(prev => ({
      ...prev,
      [item.id]: '',
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 print:hidden animate-in fade-in duration-200">
      {/* Borang Tambah Rekod Simpanan / Pelaburan */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden sticky top-6">
          <div className="bg-slate-50/50 px-6 py-4.5 border-b border-slate-200/80">
            <h2 className="font-bold text-slate-700 uppercase tracking-widest text-xs flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-600" />
              Daftar Portfolio Baru
            </h2>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            
            {/* Jenis Tabung */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Jenis Portfolio</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, type: 'simpanan' }))}
                  className={`cursor-pointer py-2 text-xs font-bold rounded-xl border-2 transition-all flex items-center justify-center gap-1 ${formData.type === 'simpanan' ? 'border-emerald-500 bg-emerald-50 text-emerald-700 font-extrabold' : 'border-slate-100 text-slate-500 hover:bg-slate-50'}`}
                >
                  <PiggyBank className="w-3.5 h-3.5" /> Simpanan
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, type: 'pelaburan' }))}
                  className={`cursor-pointer py-2 text-xs font-bold rounded-xl border-2 transition-all flex items-center justify-center gap-1 ${formData.type === 'pelaburan' ? 'border-indigo-500 bg-indigo-50/50 text-indigo-700 font-extrabold' : 'border-slate-100 text-slate-500 hover:bg-slate-50'}`}
                >
                  <Coins className="w-3.5 h-3.5" /> Pelaburan
                </button>
              </div>
            </div>

            {/* Nama Institusi / Akaun */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                <Briefcase className="w-4 h-4 text-slate-400" /> Nama Dana / Tempat
              </label>
              <input 
                type="text" 
                required
                placeholder="Cth: ASB Bumiputera / Tabung Haji"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-600 outline-none transition-all text-xs font-semibold text-slate-700"
              />
            </div>

            {/* Jumlah Baki Pembukaan */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Baki Pembukaan (RM)</label>
              <input 
                type="number" 
                required
                min="0.00"
                step="0.01"
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-600 outline-none transition-all text-xs font-semibold text-slate-700 font-mono"
              />
            </div>

            {/* Medan Dinamik berdasarkan jenis */}
            {formData.type === 'simpanan' ? (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Jumlah Sasaran Matlamat (RM)</label>
                <input 
                  type="number" 
                  min="1"
                  placeholder="Cth: 10000"
                  value={formData.target}
                  onChange={(e) => setFormData(prev => ({ ...prev, target: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-600 outline-none transition-all text-xs font-semibold text-slate-700 font-mono"
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Unjuran Pulangan (% Setahun)</label>
                <input 
                  type="number" 
                  min="0"
                  step="0.01"
                  placeholder="Cth: 5.25"
                  value={formData.returnRate}
                  onChange={(e) => setFormData(prev => ({ ...prev, returnRate: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-600 outline-none transition-all text-xs font-semibold text-slate-700 font-mono"
                />
              </div>
            )}

            {/* Nota Ringkas */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nota Tambahan</label>
              <textarea 
                placeholder="Tulis maklumat tambahan jika perlu..."
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                rows={2}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-600 outline-none transition-all text-xs font-semibold text-slate-700 resize-none"
              ></textarea>
            </div>

            <button 
              type="submit" 
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-md shadow-emerald-100 transition-all flex items-center justify-center gap-2 cursor-pointer text-xs uppercase tracking-wider mt-2"
            >
              <Plus className="w-4 h-4" />
              Daftar Dana
            </button>
          </form>
        </div>
      </div>

      {/* Senarai Rekod Simpanan & Pelaburan */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Ringkasan Portfolio (Bento Grid Mini Style) */}
        <div className="grid grid-cols-2 gap-4 bg-white p-5 rounded-3xl shadow-sm border border-slate-200/85">
          <div className="flex items-center gap-3.5 border-r border-slate-150 pr-2">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
              <PiggyBank className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-black tracking-widest leading-none mb-1">Jumlah Simpanan</span>
              <span className="text-sm sm:text-base font-extrabold text-slate-800 font-display">{formatRM(stats.totalSavings, currencySymbol)}</span>
            </div>
          </div>
          <div className="flex items-center gap-3.5 pl-2">
            <div className="p-3 bg-indigo-50 border border-indigo-100/40 text-indigo-600 rounded-2xl animate-pulse">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-black tracking-widest leading-none mb-1">Jumlah Pelaburan</span>
              <span className="text-sm sm:text-base font-extrabold text-[#3b82f6] text-indigo-650 font-display">{formatRM(stats.totalInvestments, currencySymbol)}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden">
          {/* Bar Filter */}
          <div className="bg-slate-50/50 px-6 py-4.5 border-b border-slate-200/80 flex items-center justify-between">
            <h2 className="font-bold text-slate-700 uppercase tracking-widest text-xs flex items-center gap-2">
              <PiggyBank className="w-4 h-4 text-emerald-600" />
              Rekod Simpanan & Pelaburan Syarikat
            </h2>
            
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-200 rounded-xl text-xs focus:ring-4 focus:ring-emerald-100 focus:border-emerald-600 outline-none bg-white font-bold text-slate-655"
            >
              <option value="Semua">Semua Portfolio</option>
              <option value="simpanan">Simpanan Sahaja</option>
              <option value="pelaburan">Pelaburan Sahaja</option>
            </select>
          </div>

          {/* Penyenaraian Kad Simpanan & Pelaburan */}
          <div className="p-6 space-y-4">
            {filteredItems.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <PiggyBank className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                <p className="font-semibold text-slate-500">Tiada Dana Didaftarkan</p>
                <p className="text-xs text-slate-400 mt-1">Daftar tabung simpanan kecemasan atau akaun pelaburan bisnes menggunakan borang di sebelah kiri.</p>
              </div>
            ) : (
              filteredItems.map((item) => {
                const isSaving = item.type === 'simpanan';
                
                // Pengiraan kemajuan sasaran (untuk simpanan)
                const progressPercentage = isSaving && item.target
                  ? Math.min(100, (item.amount / item.target) * 100)
                  : 0;

                // Anggaran hasil dividen tahunan (untuk pelaburan)
                const estimatedReturn = !isSaving && item.returnRate
                  ? item.amount * (item.returnRate / 100)
                  : 0;

                const quickAdjustValue = quickAmountInputs[item.id] || '';

                return (
                  <div key={item.id} className="p-5 border border-slate-150 rounded-2xl bg-slate-50/40 hover:bg-slate-50/90 transition-all shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-800 text-sm leading-none">{item.name}</h3>
                          <span className={`text-[9px] px-2.5 py-0.5 rounded-md font-bold uppercase tracking-wider ${isSaving ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-indigo-50 text-indigo-700 border border-indigo-100'}`}>
                            {isSaving ? 'Simpanan' : 'Pelaburan'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-2 font-semibold">{item.notes || 'Tiada nota penerangan.'}</p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[10px] uppercase text-slate-400 block font-black tracking-widest leading-none mb-1">Baki Semasa</span>
                        <span className="text-lg font-black text-slate-900 font-mono font-display">{formatRM(item.amount, currencySymbol)}</span>
                      </div>
                    </div>

                    {/* Perincian Dinamik */}
                    <div className="mt-4 pt-4 border-t border-slate-150">
                      {isSaving ? (
                        /* Sekiranya Simpanan: Tunjuk progress bar */
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[10px] text-slate-400 uppercase tracking-wider">
                            <span className="font-bold">Sasaran: <span className="font-black text-slate-700">{formatRM(item.target || 0, currencySymbol)}</span></span>
                            <span className="font-black text-emerald-600">{progressPercentage.toFixed(0)}%</span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                            <div 
                              className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                              style={{ width: `${progressPercentage}%` }}
                            ></div>
                          </div>
                        </div>
                      ) : (
                        /* Sekiranya Pelaburan: Tunjuk unjuran dividen */
                        <div className="flex justify-between items-center text-xs bg-indigo-50/50 p-2.5 rounded-xl border border-indigo-100/50">
                          <div className="flex items-center gap-1.5 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                            <Percent className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                            <span>Kadar dividen: <span className="font-black text-slate-800">{item.returnRate}% setahun</span></span>
                          </div>
                          <div className="text-right">
                            <span className="text-slate-400 block text-[9px] uppercase font-black tracking-widest mb-0.5">Est. Dividen Tahunan</span>
                            <span className="font-black text-indigo-700 font-mono">{formatRM(estimatedReturn, currencySymbol)}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Seksyen Tindakan Cepat (Tambah/Tarik Dana & Rekod Untung) */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm">
                      {/* Input Jumlah Pelarasan Pintas */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Amaun (RM)</span>
                        <input 
                          type="number"
                          placeholder="0.00"
                          value={quickAdjustValue}
                          onChange={(e) => setQuickAmountInputs(prev => ({ ...prev, [item.id]: e.target.value }))}
                          className="w-24 px-2.5 py-1 bg-slate-50/50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-4 focus:ring-emerald-50 font-bold text-slate-700"
                        />
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {/* Tambah baki */}
                        <button
                          type="button"
                          onClick={() => handleAdjustClick(item, 'deposit')}
                          className="py-1 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] font-extrabold rounded-md shadow-sm transition-all cursor-pointer uppercase tracking-wider"
                        >
                          <Plus className="w-3 h-3" /> Tambah
                        </button>

                        {/* Tarik baki */}
                        <button
                          type="button"
                          onClick={() => handleAdjustClick(item, 'withdraw')}
                          className="py-1 px-3 bg-slate-600 hover:bg-slate-700 text-white text-[9px] font-extrabold rounded-md shadow-sm transition-all cursor-pointer uppercase tracking-wider"
                        >
                          <MinusCircle className="w-3 h-3" /> Tarik
                        </button>

                        {/* Rekod Keuntungan (Jika pelaburan) */}
                        {!isSaving && (
                          <button
                            type="button"
                            onClick={() => onRecordInvestmentDividend(item)}
                            className="py-1 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-[9px] font-extrabold rounded-md shadow-sm transition-all cursor-pointer uppercase tracking-wider"
                            title="Rekod anggaran dividen tahunan terus ke Aliran Tunai"
                          >
                            <Coins className="w-3 h-3" /> Rekod Untung
                          </button>
                        )}

                        <button 
                          type="button"
                          onClick={() => onDeleteSavings(item.id)}
                          className="p-1 px-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50/50 rounded-md transition-all cursor-pointer text-[10px] font-bold"
                          title="Padam tabung"
                        >
                          Padam
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
