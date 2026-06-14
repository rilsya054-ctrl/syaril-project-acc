import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  HardDrive 
} from 'lucide-react';

interface KpiSummaryProps {
  totalPendapatan: number;
  totalPerbelanjaan: number;
  untungBersih: number;
  totalSavings: number;
  totalInvestments: number;
  currencySymbol: string;
  formatRM: (amount: number, symbol?: string) => string;
}

export default function KpiSummary({
  totalPendapatan,
  totalPerbelanjaan,
  untungBersih,
  totalSavings,
  totalInvestments,
  currencySymbol,
  formatRM,
}: KpiSummaryProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 print:hidden">
      {/* 1. Pendapatan */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex items-center gap-5 hover:shadow-md transition-all">
        <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0 shadow-inner">
          <TrendingUp className="w-7 h-7" />
        </div>
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Jumlah Pendapatan</p>
          <h3 className="text-2xl font-black font-display text-slate-800 leading-none">
            {formatRM(totalPendapatan, currencySymbol)}
          </h3>
        </div>
      </div>

      {/* 2. Perbelanjaan */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex items-center gap-5 hover:shadow-md transition-all">
        <div className="w-14 h-14 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center shrink-0 shadow-inner">
          <TrendingDown className="w-7 h-7" />
        </div>
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Jumlah Perbelanjaan</p>
          <h3 className="text-2xl font-black font-display text-slate-800 leading-none">
            {formatRM(totalPerbelanjaan, currencySymbol)}
          </h3>
        </div>
      </div>

      {/* 3. Untung Bersih (Dynamic Primary/Accent Bento Card) */}
      <div className={`rounded-3xl p-6 shadow-lg flex flex-col justify-between relative overflow-hidden transition-all hover:scale-[1.01] ${
        untungBersih >= 0 
          ? 'bg-indigo-600 text-white shadow-indigo-100/40' 
          : 'bg-rose-650 bg-red-600 text-white shadow-red-100/40'
      }`}>
        <div className="absolute -right-8 -top-8 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
        <div className="flex items-center justify-between mb-4 relative z-10">
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/80">Untung Bersih / Baki</p>
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center border border-white/10 text-white">
            <Wallet className="w-4 h-4" />
          </div>
        </div>
        <div className="relative z-10">
          <h3 className="text-2xl font-black font-display tracking-tight leading-none">
            {formatRM(untungBersih, currencySymbol)}
          </h3>
          <p className="text-[9px] text-white/70 font-semibold mt-1.5 uppercase font-mono tracking-wider">
            {untungBersih >= 0 ? '● Prestasi Positif' : '● Defisit Tunai'}
          </p>
        </div>
      </div>

      {/* 4. Ringkasan Aset & Hutang (Cosmic Dark Bento Card) */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-between hover:scale-[1.01] transition-all">
        <div className="absolute -bottom-12 -right-12 w-28 h-28 bg-indigo-500 rounded-full opacity-25 blur-2xl"></div>
        
        <div className="flex justify-between items-start mb-3 relative z-10">
          <div>
            <p className="text-[10px] font-bold text-slate-450 uppercase tracking-widest mb-1 flex items-center gap-1">
              <HardDrive className="w-3.5 h-3.5 text-indigo-400" /> Pelaburan & Simpanan
            </p>
            <h4 className="text-[9px] text-slate-400 leading-tight">Agregat Dana Tersimpan</h4>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 relative z-10">
          <div className="bg-white/10 p-2.5 rounded-2xl border border-white/5">
            <span className="text-[9px] text-slate-300 block uppercase font-bold tracking-wider mb-0.5">Simpanan</span>
            <span className="font-bold text-sky-450 font-display text-sm">{formatRM(totalSavings, currencySymbol)}</span>
          </div>
          <div className="bg-white/10 p-2.5 rounded-2xl border border-white/5">
            <span className="text-[9px] text-slate-300 block uppercase font-bold tracking-wider mb-0.5">Pelaburan</span>
            <span className="font-bold text-emerald-405 text-emerald-450 text-sm font-display">{formatRM(totalInvestments, currencySymbol)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
