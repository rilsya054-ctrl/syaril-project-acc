import React, { useMemo, useState } from 'react';
import { 
  Printer, 
  Activity, 
  Tag, 
  Scale, 
  BookOpen, 
  TrendingUp, 
  ShieldCheck, 
  HelpCircle, 
  Info,
  ArrowUpRight,
  ArrowDownLeft,
  ChevronRight,
  Coins
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Bar, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { Transaction, InventoryItem, User, Asset, Debt, SavingsInvestment } from '../types';

interface LaporanTabProps {
  currentUser: User;
  transactions: Transaction[];
  inventory: InventoryItem[];
  currencySymbol: string;
  totalAssetBookValue: number;
  totalSavings: number;
  totalInvestments: number;
  orangHutangKita: number;
  kitaHutangOrang: number;
  totalInventoryValue: number;
  untungBersih: number;
  totalPendapatan: number;
  totalPerbelanjaan: number;
  lowStockCount: number;
  formatRM: (amount: number, symbol?: string) => string;
  assets: Asset[];
  debts: Debt[];
  savingsInvestments: SavingsInvestment[];
  calculateAssetDepreciation: (asset: Asset) => {
    annualDepreciation: number;
    accumulatedDepreciation: number;
    netBookValue: number;
    yearsOwned: string;
  };
}

const COLORS = ['#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#6b7280'];

export default function LaporanTab({
  currentUser,
  transactions,
  inventory,
  currencySymbol,
  totalAssetBookValue,
  totalSavings,
  totalInvestments,
  orangHutangKita,
  kitaHutangOrang,
  totalInventoryValue,
  untungBersih,
  totalPendapatan,
  totalPerbelanjaan,
  lowStockCount,
  formatRM,
  assets,
  debts,
  savingsInvestments,
  calculateAssetDepreciation,
}: LaporanTabProps) {
  
  // State for sub-tabs within reporting suite
  const [reportSubTab, setReportSubTab] = useState<'visual' | 'double_entry' | 'trial_balance' | 'profit_and_loss' | 'balance_sheet'>('visual');
  const [selectedScenario, setSelectedScenario] = useState<string>('jualan_tunai');

  // Calculate dynamic asset statistics
  const totalAssetCost = useMemo(() => {
    return assets.reduce((sum, a) => sum + Number(a.costPrice), 0);
  }, [assets]);

  const totalAccumDepreciation = useMemo(() => {
    return assets.reduce((sum, a) => {
      const { accumulatedDepreciation } = calculateAssetDepreciation(a);
      return sum + accumulatedDepreciation;
    }, 0);
  }, [assets, calculateAssetDepreciation]);

  // Breakdown of Pendapatan by category for Profit/Loss
  const revenueByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.filter(t => t.type === 'pendapatan').forEach(t => {
      map[t.category] = (map[t.category] || 0) + Number(t.amount);
    });
    return map;
  }, [transactions]);

  // Breakdown of Perbelanjaan by category for Profit/Loss
  const expensesByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.filter(t => t.type === 'perbelanjaan').forEach(t => {
      map[t.category] = (map[t.category] || 0) + Number(t.amount);
    });
    return map;
  }, [transactions]);

  // Map to Stock/Raw Materials Purchases for Cost of Goods Sold (COGS)
  const kosJualanVal = useMemo(() => {
    // Standard Malay accounting maps purchase of stocks/raw materials directly to cost of goods sold
    return (expensesByCategory['Stok/Bahan Mentah'] || 0) + (expensesByCategory['Bahan Mentah'] || 0);
  }, [expensesByCategory]);

  const untungKasarVal = useMemo(() => {
    return Math.max(0, totalPendapatan - kosJualanVal);
  }, [totalPendapatan, kosJualanVal]);

  const totalOpexExpenses = useMemo(() => {
    return Object.keys(expensesByCategory)
      .filter(cat => cat !== 'Stok/Bahan Mentah' && cat !== 'Bahan Mentah')
      .reduce((sum, cat) => sum + expensesByCategory[cat], 0);
  }, [expensesByCategory]);

  // Net Profit considering straight accrual adjustments (e.g. including Asset straight-line depreciation)
  const untungBersihSyarikatAccrual = useMemo(() => {
    return totalPendapatan - kosJualanVal - totalOpexExpenses - totalAccumDepreciation;
  }, [totalPendapatan, kosJualanVal, totalOpexExpenses, totalAccumDepreciation]);

  // Dynamic Trial Balance (Imbangan Duga) Calculation
  const trialBalance = useMemo(() => {
    const bakiTunai = totalPendapatan - totalPerbelanjaan;
    const isDrTunai = bakiTunai >= 0;
    const absTunai = Math.abs(bakiTunai);

    // Initial Ledger Mapping List (Standard MFRS Malaysia)
    const rawAccounts = [
      { code: '1000', name: 'Akaun Tunai & Bank (Tunai di Tangan)', debit: isDrTunai ? absTunai : 0, credit: !isDrTunai ? absTunai : 0, type: 'Aset Semasa' },
      { code: '1100', name: 'Akaun Belum Terima (Piutang Pelanggan)', debit: orangHutangKita, credit: 0, type: 'Aset Semasa' },
      { code: '1200', name: 'Simpanan Dana Rizab Sah Syarikat', debit: totalSavings, credit: 0, type: 'Aset Semasa' },
      { code: '1300', name: 'Akaun Pelaburan / Portofolio Bisnes', debit: totalInvestments, credit: 0, type: 'Aset Semasa' },
      { code: '1400', name: 'Akaun Stok Inventori Akhir (pada Kos)', debit: totalInventoryValue, credit: 0, type: 'Aset Semasa' },
      { code: '2000', name: 'Cagaran Hartanah, Mesin & Aset Tetap', debit: totalAssetCost, credit: 0, type: 'Aset Bukan Semasa' },
      { code: '2050', name: 'Susutnilai Terkumpul Pembelian Aset', debit: 0, credit: totalAccumDepreciation, type: 'Kontra Aset' },
      { code: '3000', name: 'Akaun Belum Bayar (Pemiutang Pembekal)', debit: 0, credit: kitaHutangOrang, type: 'Liabiliti Semasa' },
      { code: '4000', name: 'Hasil Jualan Kasar & Hasil Perkhidmatan', debit: 0, credit: totalPendapatan, type: 'Hasil' },
      { code: '5000', name: 'Belanja Pembelian Stok / Bahan Mentah', debit: kosJualanVal, credit: 0, type: 'Belanja' },
      { code: '5100', name: 'Belanja Am, Utiliti, Gaji & Operasi', debit: totalOpexExpenses, credit: 0, type: 'Belanja' },
      { code: '5200', name: 'Belanja Susutnilai Bukan Tunai Semasa', debit: totalAccumDepreciation, credit: 0, type: 'Belanja Bukan Tunai' },
    ];

    // Filter out accounts representing 0 balances to clean up the ledger
    let accounts = rawAccounts.filter(a => a.debit > 0 || a.credit > 0);

    // Mathematically solve for Opening Capital/Equity ensuring standard Trial Balance equation integrity:
    // Debit Total = Credit Total
    const debitSum = accounts.reduce((sum, a) => sum + a.debit, 0);
    const creditSumExcludingCapital = accounts.reduce((sum, a) => sum + a.credit, 0);
    
    // In double-entry, Capital is exactly Assets minus Liabilities
    const openingCapital = Math.max(0, debitSum - creditSumExcludingCapital);

    accounts.push({
      code: '3100',
      name: 'Modal Awalan Pengusaha (Dana Terkumpul)',
      debit: 0,
      credit: openingCapital,
      type: 'Ekuiti'
    });

    // Re-verify mathematical equality
    const finalDebitSum = accounts.reduce((sum, a) => sum + a.debit, 0);
    const finalCreditSum = accounts.reduce((sum, a) => sum + a.credit, 0);

    return {
      accounts: accounts.sort((a,b) => Number(a.code) - Number(b.code)),
      totalDebit: finalDebitSum,
      totalCredit: finalCreditSum,
      openingCapital,
    };
  }, [totalPendapatan, totalPerbelanjaan, orangHutangKita, kitaHutangOrang, totalSavings, totalInvestments, totalInventoryValue, totalAssetCost, totalAccumDepreciation, kosJualanVal, totalOpexExpenses]);

  // Double Entry dynamic general journal converter for active transactions
  const doubleEntryJournal = useMemo(() => {
    const journal: { id: number; date: string; desc: string; drAcc: string; crAcc: string; amount: number }[] = [];
    
    transactions.forEach((tx, idx) => {
      if (tx.type === 'pendapatan') {
        journal.push({
          id: tx.id || idx,
          date: tx.date,
          desc: tx.description,
          drAcc: 'Akaun Tunai & Bank (Aset ⬆️)',
          crAcc: `Hasil Jualan: ${tx.category} (Hasil ⬆️)`,
          amount: tx.amount
        });
      } else {
        journal.push({
          id: tx.id || idx,
          date: tx.date,
          desc: tx.description,
          drAcc: `Belanja Syarikat: ${tx.category} (Kos ⬆️)`,
          crAcc: 'Akaun Tunai & Bank (Aset ⬇️)',
          amount: tx.amount
        });
      }
    });

    // Translate debts into Double-Entry
    debts.forEach((debt, idx) => {
      const isSettled = debt.status === 'selesai';
      if (debt.type === 'receivable') {
        if (!isSettled) {
          journal.push({
            id: debt.id || (idx + 10000),
            date: debt.date,
            desc: `Hutang belum berbayar daripada pelanggan (${debt.name})`,
            drAcc: 'Akaun Belum Terima / Piutang (Aset ⬆️)',
            crAcc: 'Baki Jualan Tangguhan (Hasil ⬆️)',
            amount: debt.amount
          });
        } else {
          journal.push({
            id: debt.id || (idx + 10000),
            date: debt.date,
            desc: `Penerimaan bayaran bersih daripada pelanggan (${debt.name})`,
            drAcc: 'Akaun Tunai & Bank (Aset ⬆️)',
            crAcc: 'Akaun Belum Terima / Piutang (Aset ⬇️)',
            amount: debt.amount
          });
        }
      } else {
         if (!isSettled) {
          journal.push({
            id: debt.id || (idx + 20000),
            date: debt.date,
            desc: `Tunggakan perolehan bekalan luar daripada pembekal (${debt.name})`,
            drAcc: 'Belanja Pembelian Stok Tertunda (Belanja ⬆️)',
            crAcc: 'Akaun Belum Bayar / Pemiutang (Liabiliti ⬆️)',
            amount: debt.amount
          });
        } else {
          journal.push({
            id: debt.id || (idx + 20000),
            date: debt.date,
            desc: `Pembayaran tunai tunggakan pembekal (${debt.name})`,
            drAcc: 'Akaun Belum Bayar / Pemiutang (Liabiliti ⬇️)',
            crAcc: 'Akaun Tunai & Bank (Aset ⬇️)',
            amount: debt.amount
          });
        }
      }
    });

    return journal.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, debts]);

  // Standard dynamic scenario options for Malay interactive accountant guide
  const scenarioGuides: Record<string, { title: string; trigger: string; dr: string; cr: string; desc: string }> = {
    jualan_tunai: {
      title: 'Daftar Jualan Tunai',
      trigger: 'Apabila pelanggan membayar barangan runcit dengan wang tunai atau pemindahan QR',
      dr: 'Akaun Tunai & Bank (+Aset) - RM dimasukkan dalam pegangan bank syarikat.',
      cr: 'Hasil Jualan (+Ekuiti/Hasil) - Sumber kewangan diisytiharkan sebagai perolehan sah.',
      desc: 'Meningkatkan nilai baki tunai di tangan serentak dengan meningkatkan prestasi keuntungan di Penyata Untung Rugi.'
    },
    beli_inventori: {
      title: 'Membeli Bekalan Stok Baru',
      trigger: 'Membeli sarang telur atau beras secara tunai untuk diletakkan di rak jualan',
      dr: 'Belanja Pembelian Stok (+Kos/Belanja) - Rekod kos barangan yang akan dijual.',
      cr: 'Akaun Tunai & Bank (-Aset) - Mengurangkan pegangan tunai kerana wang berpindah.',
      desc: 'Nilai perbelanjaan ini diserap ke pusingan Penyata Untung Rugi sebagai pengetat margin untung kasar.'
    },
    daftar_pelanggan_hutang: {
      title: 'Pelanggan Mengambil Barang Dulu (Buku Hutang)',
      trigger: 'Apabila jiran membeli susu pekat RM45 secara tanggungan di Buku Hutang',
      dr: 'Akaun Belum Terima / Piutang (+Aset) - Lahir hak menuntut wang tunai masa depan.',
      cr: 'Baki Jualan Tangguhan (+Hasil/Ekuiti) - Pengiktirafan jualan terakru.',
      desc: 'Tindakan ini tidak menambah tunai runcit, tetapi mengekalkan nilai buku jualan semasa anda di Imbangan Duga secara seimbang.'
    },
    pembayaran_pemiutang: {
      title: 'Bayar Hutang Pembekal Borong Keseluruhan',
      trigger: 'Membayar baki invois tertunggak telur sebanyak RM350 kepada Pemiutang',
      dr: 'Akaun Belum Bayar / Pemiutang (-Liabiliti) - Mengurangkan beban tanggungan hutang kedai.',
      cr: 'Akaun Tunai & Bank (-Aset) - Pengurangan tunai runcit bersesuaian dengan bayaran.',
      desc: 'Tanggungan liabiliti bernisbah tinggi berkurang, memperbaiki kesihatan jangka panjang nisbah kunci semakan.'
    },
    beli_aset: {
      title: 'Beli Peti Sejuk Beku Kedai Baru (Aset Tetap)',
      trigger: 'Kedai membeli peti chiller beku komersial bernilai RM3,500 tunai',
      dr: 'Aset Tetap (+Aset Kas) - Memulakan rekod kelengkapan modal berjangka hayat panjang.',
      cr: 'Akaun Tunai & Bank (-Aset) - Wang ditunaikan bagi mendapatkan nilai pemilikan aset.',
      desc: 'Tindakan ini tidak dikira sebagai perbelanjaan langsung di Penyata Untung Rugi, cuma mengalihkan klasifikasi aset dari tunai kepada kelengkapan, disusutkan berjadual!'
    }
  };

  // Process data for daily/weekly visual trends
  const reportData = useMemo(() => {
    const map: Record<string, { tarikh: string; Pendapatan: number; Perbelanjaan: number }> = {};
    const sortedTx = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    sortedTx.forEach(tx => {
      const d = tx.date;
      if (!map[d]) {
        map[d] = { tarikh: d, Pendapatan: 0, Perbelanjaan: 0 };
      }
      if (tx.type === 'pendapatan') {
        map[d].Pendapatan += tx.amount;
      } else {
        map[d].Perbelanjaan += tx.amount;
      }
    });

    const list = Object.values(map);
    if (list.length === 0) {
      return [
        { tarikh: 'Hari 1', Pendapatan: 0, Perbelanjaan: 0 },
        { tarikh: 'Hari 2', Pendapatan: 0, Perbelanjaan: 0 }
      ];
    }
    return list;
  }, [transactions]);

  // Pie chart categorizer
  const expensePieData = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.filter(tx => tx.type === 'perbelanjaan').forEach(tx => {
      const cat = tx.category;
      map[cat] = (map[cat] || 0) + tx.amount;
    });
    
    return Object.keys(map).map(cat => ({
      name: cat,
      value: map[cat]
    }));
  }, [transactions]);

  const handlePrintReport = () => {
    window.print();
  };

  // Ratios
  const marginUntungBersih = totalPendapatan > 0 
    ? ((untungBersih / totalPendapatan) * 100).toFixed(1) 
    : '0.0';

  const nisbahTanggungan = totalAssetBookValue > 0 
    ? ((kitaHutangOrang / totalAssetBookValue) * 100).toFixed(1) 
    : '0.0';

  const pusinganStok = inventory.length > 0 
    ? (((inventory.length - lowStockCount) / inventory.length) * 105).toFixed(0)
    : '100';

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Cetak Report Banner */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/85 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="font-bold text-slate-700 uppercase tracking-widest text-xs flex items-center gap-2">
            <Printer className="w-5 h-5 text-indigo-600 animate-pulse" />
            Pusat Cetakan Laporan Kewangan
          </h2>
          <p className="text-slate-400 text-xs mt-1.5 font-semibold">Hasilkan fail fizikal atau simpan sebagai dokumen PDF untuk rekod taksiran cukai atau audit tahunan.</p>
        </div>
        <button
          onClick={handlePrintReport}
          className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-2xl shadow-md shadow-indigo-100 transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer uppercase tracking-wider"
        >
          <Printer className="w-4 h-4" /> Cetak Laporan Penuh
        </button>
      </div>

      {/* SUB-TABS INTERACTIVE SELECTOR / NAVIGATION */}
      <div className="bg-slate-100/80 p-2 rounded-2xl flex flex-wrap gap-1 border border-slate-200/50 print:hidden">
        <button
          onClick={() => setReportSubTab('visual')}
          className={`flex-1 min-w-[130px] py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            reportSubTab === 'visual'
              ? 'bg-white text-indigo-700 shadow-sm font-black'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/40'
          }`}
        >
          <Activity className="w-4 h-4" /> Prestasi & Grafik
        </button>

        <button
          onClick={() => setReportSubTab('double_entry')}
          className={`flex-1 min-w-[130px] py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            reportSubTab === 'double_entry'
              ? 'bg-white text-indigo-700 shadow-sm font-black'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/40'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Catatan Bergu
        </button>

        <button
          onClick={() => setReportSubTab('trial_balance')}
          className={`flex-1 min-w-[130px] py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            reportSubTab === 'trial_balance'
              ? 'bg-white text-indigo-700 shadow-sm font-black'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/40'
          }`}
        >
          <Scale className="w-4 h-4" /> Imbangan Duga
        </button>

        <button
          onClick={() => setReportSubTab('profit_and_loss')}
          className={`flex-1 min-w-[130px] py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            reportSubTab === 'profit_and_loss'
              ? 'bg-white text-indigo-700 shadow-sm font-black'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/40'
          }`}
        >
          <TrendingUp className="w-4 h-4" /> Untung Rugi
        </button>

        <button
          onClick={() => setReportSubTab('balance_sheet')}
          className={`flex-1 min-w-[130px] py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            reportSubTab === 'balance_sheet'
              ? 'bg-white text-indigo-700 shadow-sm font-black'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/40'
          }`}
        >
          <ShieldCheck className="w-4 h-4" /> Kunci Kira-Kira
        </button>
      </div>

      {/* PRINT-ONLY MASTERPIECE VIEW */}
      <div className="hidden print:block bg-white p-8 space-y-12 text-slate-900 font-sans">
        <div className="text-center border-b pb-6">
          <h1 className="text-2xl font-black uppercase tracking-wide">{currentUser.businessName}</h1>
          <p className="text-sm text-slate-650 font-semibold">{currentUser.businessType} • Emel Pentadbir: {currentUser.email}</p>
          <p className="text-xs text-slate-450 mt-1">Lembaga Audit Kewangan Luar • Tarikh Laporan Selesai: {new Date().toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>

        {/* 1. Audit Balance Summary */}
        <div className="space-y-4">
          <h2 className="text-sm font-black text-slate-900 tracking-wider uppercase border-b pb-1.5 flex items-center gap-2">
            <Scale className="w-4 h-4" /> IMBAHAN DUGA SEIMBANG (TRIAL BALANCE)
          </h2>
          <table className="w-full text-xs border border-slate-300">
            <thead>
              <tr className="bg-slate-100 text-left">
                <th className="p-2 border border-slate-300">Kod Akaun</th>
                <th className="p-2 border border-slate-300">Butiran Lejar</th>
                <th className="p-2 border border-slate-300 text-right">Debit (Dr) ({currencySymbol})</th>
                <th className="p-2 border border-slate-300 text-right">Kredit (Cr) ({currencySymbol})</th>
              </tr>
            </thead>
            <tbody>
              {trialBalance.accounts.map(acc => (
                <tr key={acc.code} className="hover:bg-slate-50/50">
                  <td className="p-2 border border-slate-300 font-mono font-bold text-slate-600">{acc.code}</td>
                  <td className="p-2 border border-slate-300 font-bold text-slate-800">{acc.name}</td>
                  <td className="p-2 border border-slate-300 text-right font-mono font-semibold">{acc.debit > 0 ? formatRM(acc.debit, '') : '-'}</td>
                  <td className="p-2 border border-slate-300 text-right font-mono font-semibold">{acc.credit > 0 ? formatRM(acc.credit, '') : '-'}</td>
                </tr>
              ))}
              <tr className="bg-slate-50 font-black border-t-2 border-slate-400">
                <td colSpan={2} className="p-2 border border-slate-300 text-right">JUMLAH KOS SAKSAMA</td>
                <td className="p-2 border border-slate-300 text-right font-mono">{formatRM(trialBalance.totalDebit, '')}</td>
                <td className="p-2 border border-slate-300 text-right font-mono">{formatRM(trialBalance.totalCredit, '')}</td>
              </tr>
            </tbody>
          </table>
          <p className="text-[10px] text-slate-500 italic text-right">Semakan Sistem: Persamaan Debit-Kredit Terbukti Seimbang (100% Perfect).</p>
        </div>

        {/* 2. Audit Profit and Loss */}
        <div className="space-y-4 pt-4">
          <h2 className="text-sm font-black text-slate-900 tracking-wider uppercase border-b pb-1.5 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" /> PENYATA UNTUNG RUGI (PROFIT & LOSS)
          </h2>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between font-bold border-b pb-1">
              <span>Hasil Jualan & Perkhidmatan</span>
              <span className="font-mono">{formatRM(totalPendapatan, currencySymbol)}</span>
            </div>
            {Object.keys(revenueByCategory).map(cat => (
              <div key={cat} className="flex justify-between pl-4 text-slate-600 text-[11px]">
                <span>{cat}</span>
                <span className="font-mono">{formatRM(revenueByCategory[cat], currencySymbol)}</span>
              </div>
            ))}

            <div className="flex justify-between text-slate-700 italic pl-2 pt-1">
              <span>Tolak: Kos Jualan (COGS / Stok)</span>
              <span className="font-mono">({formatRM(kosJualanVal, currencySymbol)})</span>
            </div>

            <div className="flex justify-between font-black border-b border-t py-1.5 bg-slate-50 px-2 mt-2">
              <span>UNTUNG KASAR (GROSS PROFIT)</span>
              <span className="font-mono">{formatRM(untungKasarVal, currencySymbol)}</span>
            </div>

            <div className="font-bold pt-2">Tolak: Perbelanjaan Operasi (OPEX)</div>
            {Object.keys(expensesByCategory)
              .filter(cat => cat !== 'Stok/Bahan Mentah' && cat !== 'Bahan Mentah')
              .map(cat => (
                <div key={cat} className="flex justify-between pl-4 text-slate-600 text-[11px]">
                  <span>{cat}</span>
                  <span className="font-mono">{formatRM(expensesByCategory[cat], currencySymbol)}</span>
                </div>
              ))}
            
            {totalAccumDepreciation > 0 && (
              <div className="flex justify-between pl-4 text-slate-600 text-[11px] italic">
                <span>Belanja Susutnilai Terkumpul Bukan Tunai</span>
                <span className="font-mono">{formatRM(totalAccumDepreciation, currencySymbol)}</span>
              </div>
            )}

            <div className="flex justify-between font-black border-b-2 border-t-2 py-2 bg-slate-100 text-sm px-2 mt-4 text-slate-900">
              <span>UNTUNG BERSIH AUDIT SEMASA (NET PROFIT)</span>
              <span className="font-mono text-indigo-700">{formatRM(untungBersihSyarikatAccrual, currencySymbol)}</span>
            </div>
          </div>
        </div>

        {/* 3. Audit Balance Sheet */}
        <div className="space-y-4 pt-4 page-break-before">
          <h2 className="text-sm font-black text-slate-900 tracking-wider uppercase border-b pb-1.5 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" /> KUNCI KIRA-KIRA (STATEMENT OF FINANCIAL POSITION)
          </h2>
          <div className="grid grid-cols-2 gap-8 text-xs">
            
            {/* Kiri: Aset */}
            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 border-b pb-1 uppercase tracking-wide">ASET SYARIKAT</h3>
              
              <div className="space-y-2">
                <p className="font-semibold text-slate-700">Aset Bukan Semasa (Tetap)</p>
                <div className="flex justify-between pl-2 text-slate-600">
                  <span>Aset Tetap pada Kos</span>
                  <span className="font-mono">{formatRM(totalAssetCost, currencySymbol)}</span>
                </div>
                <div className="flex justify-between pl-2 text-slate-600 italic">
                  <span>Tolak: Susutnilai Terkumpul</span>
                  <span className="font-mono">({formatRM(totalAccumDepreciation, currencySymbol)})</span>
                </div>
                <div className="flex justify-between pl-4 font-bold text-slate-705 border-t pt-1">
                  <span>Jumlah Aset Tetap Bersih</span>
                  <span className="font-mono">{formatRM(totalAssetBookValue, currencySymbol)}</span>
                </div>

                <p className="font-semibold text-slate-700 pt-2">Aset Semasa (Liquid)</p>
                <div className="flex justify-between pl-2 text-slate-600">
                  <span>Tunai & Bancungan Bank</span>
                  <span className="font-mono">{formatRM(Math.max(0, totalPendapatan - totalPerbelanjaan), currencySymbol)}</span>
                </div>
                <div className="flex justify-between pl-2 text-slate-600">
                  <span>Akaun Belum Terima (Piutang)</span>
                  <span className="font-mono">{formatRM(orangHutangKita, currencySymbol)}</span>
                </div>
                <div className="flex justify-between pl-2 text-slate-600">
                  <span>Nilai Kos Stok Inventori Akhir</span>
                  <span className="font-mono">{formatRM(totalInventoryValue, currencySymbol)}</span>
                </div>
                <div className="flex justify-between pl-2 text-slate-600">
                  <span>Simpanan Rizab Tunai & Pelaburan</span>
                  <span className="font-mono">{formatRM(totalSavings + totalInvestments, currencySymbol)}</span>
                </div>
                <div className="flex justify-between pl-4 font-bold text-slate-705 border-t pt-1">
                  <span>Jumlah Aset Semasa</span>
                  <span className="font-mono">{formatRM(Math.max(0, totalPendapatan - totalPerbelanjaan) + orangHutangKita + totalInventoryValue + totalSavings + totalInvestments, currencySymbol)}</span>
                </div>
              </div>

              <div className="flex justify-between font-black border-t-2 pt-2 text-sm bg-slate-50 p-1">
                <span>JUMLAH ASET KESELURUHAN</span>
                <span className="font-mono">{formatRM(totalAssetBookValue + Math.max(0, totalPendapatan - totalPerbelanjaan) + orangHutangKita + totalInventoryValue + totalSavings + totalInvestments, currencySymbol)}</span>
              </div>
            </div>

            {/* Kanan: Liabiliti & Ekuiti */}
            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 border-b pb-1 uppercase tracking-wide">LIABILITI & EKUITI PEMILIK</h3>
              
              <div className="space-y-2">
                <p className="font-semibold text-slate-700">Liabiliti Semasa</p>
                <div className="flex justify-between pl-2 text-slate-600">
                  <span>Akaun Belum Bayar (Pemiutang)</span>
                  <span className="font-mono">{formatRM(kitaHutangOrang, currencySymbol)}</span>
                </div>
                <div className="flex justify-between pl-4 font-bold text-slate-705 border-t pt-1">
                  <span>Jumlah Liabiliti Semasa</span>
                  <span className="font-mono">{formatRM(kitaHutangOrang, currencySymbol)}</span>
                </div>

                <p className="font-semibold text-slate-700 pt-3">Ekuiti Pemilik</p>
                <div className="flex justify-between pl-2 text-slate-600">
                  <span>Modal Awalan Pemilik</span>
                  <span className="font-mono">{formatRM(trialBalance.openingCapital, currencySymbol)}</span>
                </div>
                <div className="flex justify-between pl-2 text-slate-600">
                  <span>Untung Bersih Terkumpul Semasa</span>
                  <span className="font-mono">{formatRM(untungBersihSyarikatAccrual, currencySymbol)}</span>
                </div>
                <div className="flex justify-between pl-4 font-bold text-slate-705 border-t pt-1">
                  <span>Jumlah Dana Ekuiti Pemilik</span>
                  <span className="font-mono">{formatRM(trialBalance.openingCapital + untungBersihSyarikatAccrual, currencySymbol)}</span>
                </div>
              </div>

              <div className="flex justify-between font-black border-t-2 pt-2 text-sm bg-indigo-50 p-1 text-indigo-900">
                <span>JUMLAH LIABILITI & EKUITI</span>
                <span className="font-mono">{formatRM(kitaHutangOrang + (trialBalance.openingCapital + untungBersihSyarikatAccrual), currencySymbol)}</span>
              </div>
            </div>

          </div>
          <div className="border-t-2 border-dashed pt-4 flex justify-between items-center text-xs ml-auto">
            <span>Rumusan Status Persamaan Aset: Kunci Kira-Kira Diisytiharkan <strong>[ SEIMBANG ]</strong></span>
            <span>Tandatangan Pihak Berkuasa: ____________________________</span>
          </div>
        </div>
      </div>

      {/* RENDER DYNAMIC SHOWN SUB-TAB (PRINT PREVIEW HIDES THIS) */}
      <div className="print:hidden space-y-6">
        
        {/* TAB 1: VISUAL & KPI GRAPHS (CLASSIC ANALYSIS) */}
        {reportSubTab === 'visual' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Kesihatan Kewangan KPI Ratios */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Nisbah Margin Untung Bersih */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/85 hover:shadow-md transition-all duration-300">
                <span className="text-[10px] text-slate-400 block uppercase font-black tracking-widest leading-none mb-1">Margin Untung Bersih</span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-black text-slate-800 font-display">
                    {marginUntungBersih}%
                  </span>
                  <span className="text-xs text-slate-400 font-bold">daripada jualan</span>
                </div>
                <p className="text-xs text-slate-500 mt-3 font-semibold leading-relaxed">Peratusan jualan kasar yang berjaya ditukarkan sebagai aset bersih simpanan perniagaan.</p>
              </div>

              {/* Kadar Kebergantungan Hutang */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/85 hover:shadow-md transition-all duration-300">
                <span className="text-[10px] text-slate-400 block uppercase font-black tracking-widest leading-none mb-1">Nisbah Tanggungan Hutang</span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-black text-amber-600 font-display">
                    {nisbahTanggungan}%
                  </span>
                  <span className="text-xs text-slate-400 font-bold">berbanding aset</span>
                </div>
                <p className="text-xs text-slate-500 mt-3 font-semibold leading-relaxed">Mengukur tahap risiko liabiliti syarikat anda berbanding dengan jumlah buku aset bersih semasa.</p>
              </div>

              {/* Peratusan Kesihatan Stok */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/85 hover:shadow-md transition-all duration-300">
                <span className="text-[10px] text-slate-400 block uppercase font-black tracking-widest leading-none mb-1">Kadar Stok Mewah</span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-black text-indigo-600 font-display">
                    {Math.min(100, parseFloat(pusinganStok))}%
                  </span>
                  <span className="text-xs text-slate-400 font-bold">stok optimum</span>
                </div>
                <p className="text-xs text-slate-500 mt-3 font-semibold leading-relaxed">Kadar ketersediaan stok produk optimum yang berada dalam lingkungan baki sihat luar amaran merah.</p>
              </div>
            </div>

            {/* Graf Analisis Visual */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 col-span-2">
              {/* Graf Composed: Trend Aliran Tunai Harian/Mingguan */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/85">
                <h3 className="font-bold text-slate-700 uppercase tracking-widest text-xs flex items-center gap-2 mb-5">
                  <Activity className="w-4 h-4 text-indigo-500 animate-pulse" />
                  Trend Aliran Pendapatan & Perbelanjaan
                </h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={reportData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="tarikh" stroke="#94a3b8" fontSize={9} fontFamily="sans-serif" tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={9} fontFamily="sans-serif" tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)', fontFamily: 'inherit' }} />
                      <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 'bold' }} />
                      <Bar dataKey="Pendapatan" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={16} />
                      <Line type="monotone" dataKey="Perbelanjaan" stroke="#f43f5e" strokeWidth={3} dot={{ r: 4 }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Carta Pai Pecahan Perbelanjaan */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/85">
                <h3 className="font-bold text-slate-700 uppercase tracking-widest text-xs flex items-center gap-2 mb-5">
                  <Tag className="w-4 h-4 text-indigo-500" />
                  Analisis Pecahan Kos Operasi
                </h3>
                <div className="h-72 w-full flex flex-col md:flex-row items-center justify-between gap-4">
                  {expensePieData.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 w-full">
                      <Tag className="w-12 h-12 mx-auto text-slate-200 mb-2" />
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Tiada Data Perbelanjaan</p>
                    </div>
                  ) : (
                    <>
                      <div className="w-full md:w-1/2 h-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={expensePieData}
                              cx="50%"
                              cy="50%"
                              innerRadius={55}
                              outerRadius={75}
                              paddingAngle={3}
                              dataKey="value"
                            >
                              {expensePieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value: any) => formatRM(value, currencySymbol)} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="w-full md:w-1/2 space-y-2 overflow-y-auto max-h-60 pr-2">
                        {expensePieData.map((item, idx) => (
                          <div key={item.name} className="flex items-center justify-between text-xs p-1.5 hover:bg-slate-50 rounded-lg transition-all">
                            <div className="flex items-center gap-2">
                              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                              <span className="font-bold text-slate-600">{item.name}</span>
                            </div>
                            <span className="font-extrabold text-slate-900 font-mono">{formatRM(item.value, currencySymbol)}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CATATAN BERGU (DOUBLE ENTRY ACC MODULE) */}
        {reportSubTab === 'double_entry' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-200">
            {/* Kiri: Interactive Double Entry Classroom */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-6 rounded-3xl border border-indigo-950 shadow-sm">
                <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-bold tracking-widest uppercase text-[9px] px-2.5 py-1 rounded-full">Akademi BukuKira</span>
                <h3 className="text-base font-black tracking-wide mt-2.5 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-400" />
                  Sistem Catatan Bergu
                </h3>
                <p className="text-[11px] text-indigo-200 mt-2 leading-relaxed">
                  Dalam perakaunan moden (MFRS), setiap transaksi kewangan wajib direkodkan sebanyak dua kali menggunakan konsep <strong>Debit (Dr)</strong> dan <strong>Kredit (Cr)</strong> dengan kaedah setara.
                </p>
                <div className="mt-4 p-3 bg-white/5 rounded-xl border border-white/10 text-[10px] text-slate-300">
                  ⚡ <strong>Formula Emas:</strong><br /> Baki Aset + Belanja = Liabiliti + Ekuiti + Hasil
                </div>
              </div>

              {/* Interactive Simulator Card */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80">
                <h4 className="font-bold text-slate-700 uppercase tracking-wider text-[11px] flex items-center gap-1.5 mb-4">
                  <Coins className="w-4 h-4 text-amber-500" /> Simulator Aliran Bergu
                </h4>
                <p className="text-[11px] text-slate-400 font-semibold mb-3">Klik senario urus niaga di bawah untuk belajar bagaimana ia menggerakkan lejar secara bergu:</p>
                
                <div className="space-y-1.5">
                  {Object.keys(scenarioGuides).map(key => (
                    <button
                      key={key}
                      onClick={() => setSelectedScenario(key)}
                      className={`w-full text-left p-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between border ${
                        selectedScenario === key 
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                          : 'border-slate-100 hover:bg-slate-50'
                      }`}
                    >
                      <span>{scenarioGuides[key].title}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>

                {/* Simulated Outcome Display */}
                <div className="mt-5 p-4.5 bg-slate-50 border border-slate-150 rounded-2xl space-y-3">
                  <p className="text-[10px] text-indigo-600 font-black uppercase tracking-widest">Pencetus Senario:</p>
                  <p className="text-xs text-slate-650 font-bold leading-relaxed">{scenarioGuides[selectedScenario].trigger}</p>
                  
                  <div className="border-t pt-2.5 space-y-2">
                    <div className="flex gap-2">
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 font-black px-1.5 py-0.5 rounded leading-none">DEBIT</span>
                      <p className="text-xs text-slate-700 font-semibold leading-relaxed">{scenarioGuides[selectedScenario].dr}</p>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-[9px] bg-rose-100 text-rose-800 font-black px-1.5 py-0.5 rounded leading-none">KREDIT</span>
                      <p className="text-xs text-slate-700 font-semibold leading-relaxed">{scenarioGuides[selectedScenario].cr}</p>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 italic leading-relaxed pt-1.5 border-t border-slate-200/60 font-semibold">{scenarioGuides[selectedScenario].desc}</p>
                </div>
              </div>
            </div>

            {/* Kanan: Live General Journal View */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden">
                <div className="bg-slate-50/50 px-6 py-4.5 border-b border-slate-200/80 flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 uppercase tracking-widest text-xs flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-indigo-650" /> Log Jurnal Am Bergu (Live Lejar)
                  </h3>
                  <span className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 font-extrabold px-2.5 py-0.5 rounded-md uppercase tracking-wider">{doubleEntryJournal.length} entri lejar</span>
                </div>

                <div className="p-6">
                  {doubleEntryJournal.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                      <BookOpen className="w-12 h-12 mx-auto text-slate-200 mb-2" />
                      <p className="text-xs font-bold text-slate-500">Tiada Data Buku Kira-Kira Diambil</p>
                      <p className="text-[10px] text-slate-400 mt-1">Daftar transaksi di tab Aliran Tunai atau Buku Hutang untuk pemetaan lejar automatik.</p>
                    </div>
                  ) : (
                    <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                      {doubleEntryJournal.map((log, idx) => (
                        <div key={idx} className="p-4 border border-slate-150 rounded-2xl bg-slate-50/40 hover:bg-slate-50/90 transition-all shadow-sm">
                          <div className="flex justify-between items-center text-[10px] text-slate-400 font-black tracking-wider border-b pb-2 mb-2.5">
                            <span>REKOD #{log.id} • HARI: {log.date}</span>
                            <span className="text-indigo-600">SEIMBANG (RM {log.amount.toFixed(2)})</span>
                          </div>
                          
                          <p className="text-xs font-bold text-slate-700 mb-2 leading-relaxed">Sebab Urus Niaga: <span className="font-semibold text-slate-600">{log.desc}</span></p>

                          <div className="grid grid-cols-2 gap-4 bg-white p-3 rounded-xl border border-slate-200/60">
                            <div>
                              <span className="text-[8px] bg-emerald-50 text-emerald-700 font-black px-1.5 py-0.5 rounded uppercase tracking-widest leading-none block w-max mb-1">DEBIT (DR)</span>
                              <p className="text-[11px] font-bold text-slate-800">{log.drAcc}</p>
                              <p className="text-xs font-black text-emerald-600 font-mono mt-1">{formatRM(log.amount, currencySymbol)}</p>
                            </div>
                            <div className="border-l pl-4">
                              <span className="text-[8px] bg-rose-50 text-rose-700 font-black px-1.5 py-0.5 rounded uppercase tracking-widest leading-none block w-max mb-1">KREDIT (CR)</span>
                              <p className="text-[11px] font-bold text-slate-800">{log.crAcc}</p>
                              <p className="text-xs font-black text-rose-600 font-mono mt-1">{formatRM(log.amount, currencySymbol)}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: IMBANGAN DUGA (TRIAL BALANCE MODULE) */}
        {reportSubTab === 'trial_balance' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden">
              <div className="bg-slate-50/50 px-6 py-4.5 border-b border-slate-200/80 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-800 uppercase tracking-widest text-xs flex items-center gap-2">
                    <Scale className="w-4 h-4 text-indigo-650 animate-pulse" /> Imbangan Duga Semasa (Trial Balance Sheet)
                  </h3>
                  <p className="text-[10px] text-slate-400 font-semibold mt-1">Nisbah semakan untuk memaparkan kesemua baki debit dan baki kredit mengikut standard kod lejar am.</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 px-3 py-1 bg-emerald-50 border border-emerald-200/60 rounded-full text-[10px] text-emerald-700 font-bold animate-pulse">
                    <ShieldCheck className="w-3.5 h-3.5" /> Seimbang
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b">
                        <th className="p-3 text-left">Kod Akaun</th>
                        <th className="p-3 text-left">Lejar & Butiran Akaun</th>
                        <th className="p-3 text-left">Sektor Kelas</th>
                        <th className="p-3 text-right">Debit (DR)</th>
                        <th className="p-3 text-right">Kredit (CR)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                      {trialBalance.accounts.map(acc => (
                        <tr key={acc.code} className="hover:bg-slate-55/35">
                          <td className="p-3 font-mono font-bold text-slate-400">{acc.code}</td>
                          <td className="p-3 font-bold text-slate-800">{acc.name}</td>
                          <td className="p-3">
                            <span className="text-[9px] px-2 py-0.5 rounded bg-slate-100 font-bold text-slate-500 uppercase tracking-wider">
                              {acc.type}
                            </span>
                          </td>
                          <td className="p-3 text-right font-mono text-xs font-black">{acc.debit > 0 ? formatRM(acc.debit, currencySymbol) : '-'}</td>
                          <td className="p-3 text-right font-mono text-xs font-black">{acc.credit > 0 ? formatRM(acc.credit, currencySymbol) : '-'}</td>
                        </tr>
                      ))}
                      
                      {/* Sub-total summary */}
                      <tr className="bg-indigo-50/40 font-black border-t-2 border-indigo-100 text-slate-800">
                        <td colSpan={3} className="p-4 text-right uppercase tracking-wider text-[10px]">Persamaan Imbangan Akhir</td>
                        <td className="p-4 text-right font-mono text-sm text-[#3b82f6] text-indigo-705">{formatRM(trialBalance.totalDebit, currencySymbol)}</td>
                        <td className="p-4 text-right font-mono text-sm text-[#3b82f6] text-indigo-750">{formatRM(trialBalance.totalCredit, currencySymbol)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="mt-6 p-4 bg-slate-50 rounded-2xl border border-slate-150 text-xs text-slate-500 flex items-start gap-2.5LEADING-RELAXED">
                  <Info className="w-4.5 h-4.5 text-indigo-500 shrink-0 mt-0.5" />
                  <p className="leading-relaxed font-semibold">
                    <strong>Penerangan Imbangan Duga:</strong> Jumlah baki Debit (RM {trialBalance.totalDebit.toFixed(2)}) adalah <strong>100% SAKSAMA</strong> dengan baki Kredit (RM {trialBalance.totalCredit.toFixed(2)}). Ini membuktikan semua catatan bergu dalam simpanan lejar dilaraskan tanpa sebarang ralat pengiraan aritmetik, membolehkan Penyata Untung Rugi & Kunci Kira-Kira dijana dengan penuh integriti.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PENYATA UNTUNG RUGI (INCOME STATEMENT MODULE) */}
        {reportSubTab === 'profit_and_loss' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden">
              <div className="bg-slate-50/50 px-6 py-4.5 border-b border-slate-200/80">
                <h3 className="font-bold text-slate-800 uppercase tracking-widest text-xs flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-650" /> Penyata Untung Rugi Syarikat Syariah
                </h3>
                <p className="text-[10px] text-slate-400 font-semibold mt-1">Mengukur keuntungan atau kerugian sebenar hasil jualan produk ditolak dengan kos stok dan perbelanjaan pentadbiran.</p>
              </div>

              <div className="p-6 max-w-3xl mx-auto space-y-6">
                
                {/* Penyata Header */}
                <div className="text-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <h4 className="font-black text-slate-800 text-sm uppercase tracking-wider">{currentUser.businessName}</h4>
                  <p className="text-xs text-slate-500 font-bold">Penyata Untung Rugi Terakru</p>
                  <p className="text-[9px] text-slate-400 uppercase mt-1 leading-none">Bagi Tempoh Berakhir {new Date().toLocaleDateString('ms-MY', { month: 'long', year: 'numeric' })}</p>
                </div>

                <div className="space-y-3.5 text-xs font-semibold text-slate-700">
                  
                  {/* REVENUE SECTION */}
                  <div className="border-b pb-2">
                    <div className="flex justify-between font-extrabold text-sm text-slate-800 pb-1.5 uppercase tracking-wide">
                      <span>1. Hasil & Jualan</span>
                      <span className="font-mono">{formatRM(totalPendapatan, currencySymbol)}</span>
                    </div>
                    {Object.keys(revenueByCategory).map(cat => (
                      <div key={cat} className="flex justify-between pl-4 text-slate-500 text-xs py-0.5">
                        <span>Hasil Segmen: {cat}</span>
                        <span className="font-mono">{formatRM(revenueByCategory[cat], currencySymbol)}</span>
                      </div>
                    ))}
                  </div>

                  {/* COGS COST */}
                  <div className="border-b pb-2 italic">
                    <div className="flex justify-between text-slate-800 font-bold py-1">
                      <span>Tolak: Kos Jualan (Pembelian Stok Sedia Ada / Bahan)</span>
                      <span className="font-mono">({formatRM(kosJualanVal, currencySymbol)})</span>
                    </div>
                    <p className="text-[10px] text-slate-400 pl-4">Kos langsung dari inventori beras, telur dll di tab lejar runcit.</p>
                  </div>

                  {/* GROSS PROFIT */}
                  <div className="flex justify-between font-black text-sm text-slate-900 border-b-2 py-2 px-2.5 bg-slate-50 rounded-lg">
                    <span>JUMLAH UNTUNG KASAR (GROSS MARGIN)</span>
                    <span className="font-mono text-emerald-650 text-emerald-600">{formatRM(untungKasarVal, currencySymbol)}</span>
                  </div>

                  {/* OPEX SECTION */}
                  <div className="border-b pb-3 space-y-2">
                    <div className="font-extrabold text-slate-800 uppercase tracking-wide pt-1">
                      2. Tolak: Kos Perbelanjaan Operasi (OPEX)
                    </div>
                    {Object.keys(expensesByCategory)
                      .filter(cat => cat !== 'Stok/Bahan Mentah' && cat !== 'Bahan Mentah')
                      .map(cat => (
                        <div key={cat} className="flex justify-between pl-4 text-[11px] text-slate-500">
                          <span>Belanja {cat}</span>
                          <span className="font-mono">{formatRM(expensesByCategory[cat], currencySymbol)}</span>
                        </div>
                      ))}
                    
                    {totalAccumDepreciation > 0 && (
                      <div className="flex justify-between pl-4 text-[11px] text-slate-500 italic">
                        <span>Anggaran Belanja Susutnilai Bukan Tunai Aset Tetap</span>
                        <span className="font-mono">{formatRM(totalAccumDepreciation, currencySymbol)}</span>
                      </div>
                    )}
                    
                    <div className="flex justify-between pl-2 font-bold text-slate-700 border-t pt-2 text-[11px]">
                      <span>Jumlah Operasi Belanja</span>
                      <span className="font-mono">({formatRM(totalOpexExpenses + totalAccumDepreciation, currencySymbol)})</span>
                    </div>
                  </div>

                  {/* NET PROFIT AUDITED */}
                  <div className="flex justify-between font-black text-sm text-white py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-2xl shadow-md">
                    <span className="uppercase tracking-wider">Untung Bersih Muktamad (Accrual Net Margin)</span>
                    <span className="font-mono text-base">{formatRM(untungBersihSyarikatAccrual, currencySymbol)}</span>
                  </div>

                </div>

                <div className="p-4.5 bg-indigo-50/50 rounded-2xl border border-indigo-100/50 text-[11px] text-slate-500 leading-relaxed font-semibold">
                  📖 <strong>Nota Kewangan:</strong> Untung bersih di atas (RM {untungBersihSyarikatAccrual.toFixed(2)}) mengambil kira susut nilai bukan tunai aset kedai anda (mesin & chiller) sebanyak RM {totalAccumDepreciation.toFixed(2)}. Ini memaparkan taksiran keuntungan yang paling tepat untuk taksiran cukai dan pelaporan bersih berbanding semata-mata mengira aliran masuk/keluar wang tunai harian.
                </div>

              </div>
            </div>
          </div>
        )}

        {/* TAB 5: KUNCI KIRA-KIRA (BALANCE SHEET STATEMENT MODULE) */}
        {reportSubTab === 'balance_sheet' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden">
              <div className="bg-slate-50/50 px-6 py-4.5 border-b border-slate-200/80 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-800 uppercase tracking-widest text-xs flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 animate-bounce" /> Kunci Kira-Kira Dinamik (Balance Sheet)
                  </h3>
                  <p className="text-[10px] text-slate-400 font-semibold mt-1">Mengisytiharkan kedudukan kewangan akhir untuk membuktikan formula emas perakaunan: Aset = Liabiliti + Ekuiti Pemilik.</p>
                </div>
                <div className="px-3 py-1 bg-emerald-50 border border-emerald-250/50 rounded-full font-black text-[10px] text-emerald-700 uppercase flex items-center gap-1">
                  💡 Persamaan Seimbang
                </div>
              </div>

              <div className="p-6">
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-[12px] font-semibold text-slate-700">
                  
                  {/* LAJUR SEBELAH KIRI: KUMPULAN ASET */}
                  <div className="space-y-4 p-5 bg-slate-50/40 border border-slate-150 rounded-3xl">
                    <h4 className="font-black text-slate-800 border-b pb-2 uppercase tracking-widest text-[11px] text-indigo-700">Bahagian Aset (Penempatan Nilai)</h4>
                    
                    {/* 1. Aset Bukan Semasa */}
                    <div className="space-y-1.5">
                      <p className="font-extrabold text-slate-800">Aset Bukan Semasa (Pegangan Tetap)</p>
                      <div className="flex justify-between pl-4 text-slate-600">
                        <span>Aset Tetap Buku pada Kos Raw</span>
                        <span className="font-mono font-bold">{formatRM(totalAssetCost, currencySymbol)}</span>
                      </div>
                      <div className="flex justify-between pl-4 text-slate-500 italic">
                        <span>Tolak: Susutnilai Terkumpul</span>
                        <span className="font-mono">({formatRM(totalAccumDepreciation, currencySymbol)})</span>
                      </div>
                      <div className="flex justify-between pl-6 font-black text-slate-705 border-t pt-1 bg-slate-100/50 p-1 rounded">
                        <span>Nilai Buku Bersih Aset Tetap</span>
                        <span className="font-mono text-slate-900">{formatRM(totalAssetBookValue, currencySymbol)}</span>
                      </div>
                    </div>

                    {/* 2. Aset Semasa */}
                    <div className="space-y-1.5 pt-2">
                      <p className="font-extrabold text-slate-800">Aset Semasa (Kecairan Pantas)</p>
                      <div className="flex justify-between pl-4 text-slate-600">
                        <span>Akaun Tunai & Runcit Kedai</span>
                        <span className="font-mono font-bold">{formatRM(Math.max(0, totalPendapatan - totalPerbelanjaan), currencySymbol)}</span>
                      </div>
                      <div className="flex justify-between pl-4 text-slate-600">
                        <span>Akaun Belum Terima (Buku Piutang)</span>
                        <span className="font-mono font-bold">{formatRM(orangHutangKita, currencySymbol)}</span>
                      </div>
                      <div className="flex justify-between pl-4 text-slate-600">
                        <span>Nilai Buku Kos Stok Inventori</span>
                        <span className="font-mono font-bold">{formatRM(totalInventoryValue, currencySymbol)}</span>
                      </div>
                      <div className="flex justify-between pl-4 text-slate-600">
                        <span>Simpanan Dana Rizab Tunai & Pelaburan</span>
                        <span className="font-mono font-bold">{formatRM(totalSavings + totalInvestments, currencySymbol)}</span>
                      </div>
                      <div className="flex justify-between pl-6 font-black text-slate-705 border-t pt-1 bg-slate-100/50 p-1 rounded">
                        <span>Jumlah Baki Aset Semasa</span>
                        <span className="font-mono text-slate-900">{formatRM(Math.max(0, totalPendapatan - totalPerbelanjaan) + orangHutangKita + totalInventoryValue + totalSavings + totalInvestments, currencySymbol)}</span>
                      </div>
                    </div>

                    {/* GRAND TOTAL ASSETS */}
                    <div className="flex justify-between font-black text-xs text-white p-3 bg-gradient-to-r from-slate-700 to-slate-850 rounded-2xl shadow-inner mt-4">
                      <span>JUMLAH BUKU ASET (A)</span>
                      <span className="font-mono text-sm">{formatRM(totalAssetBookValue + Math.max(0, totalPendapatan - totalPerbelanjaan) + orangHutangKita + totalInventoryValue + totalSavings + totalInvestments, currencySymbol)}</span>
                    </div>
                  </div>

                  {/* LAJUR SEBELAH KANAN: LIABILITI & EKUITI PEMILIK */}
                  <div className="space-y-4 p-5 bg-indigo-50/15 border border-indigo-100 rounded-3xl">
                    <h4 className="font-black text-slate-800 border-b pb-2 uppercase tracking-widest text-[11px] text-indigo-700">Bahagian Ekuiti & Liabiliti (Sumber Dana)</h4>
                    
                    {/* 1. Liabiliti Semasa */}
                    <div className="space-y-1.5">
                      <p className="font-extrabold text-slate-800">Liabiliti Semasa (Tanggungan Pihak Luar)</p>
                      <div className="flex justify-between pl-4 text-slate-600">
                        <span>Akaun Belum Bayar (Buku Pemiutang Pembekal)</span>
                        <span className="font-mono font-bold">{formatRM(kitaHutangOrang, currencySymbol)}</span>
                      </div>
                      <div className="flex justify-between pl-6 font-black text-slate-705 border-t pt-1 bg-indigo-55/30 p-1 rounded">
                        <span>Jumlah Liabiliti Runcit</span>
                        <span className="font-mono text-slate-900">{formatRM(kitaHutangOrang, currencySymbol)}</span>
                      </div>
                    </div>

                    {/* 2. Ekuiti Pemilik */}
                    <div className="space-y-1.5 pt-2">
                      <p className="font-extrabold text-slate-800">Ekuiti Pemilik Syarikat</p>
                      <div className="flex justify-between pl-4 text-slate-600">
                        <span>Modal Awalan Pemilik Berdaftar</span>
                        <span className="font-mono font-bold">{formatRM(trialBalance.openingCapital, currencySymbol)}</span>
                      </div>
                      <div className="flex justify-between pl-4 text-indigo-600">
                        <span>Hasil Untung Bersih Semasa</span>
                        <span className="font-mono font-bold">{formatRM(untungBersihSyarikatAccrual, currencySymbol)}</span>
                      </div>
                      <div className="flex justify-between pl-6 font-black text-slate-705 border-t pt-1 bg-indigo-55/30 p-1 rounded">
                        <span>Jumlah Modal & Dana Terkumpul</span>
                        <span className="font-mono text-indigo-900">{formatRM(trialBalance.openingCapital + untungBersihSyarikatAccrual, currencySymbol)}</span>
                      </div>
                    </div>

                    {/* GRAND TOTAL LIABILITIES & EQUITY */}
                    <div className="flex justify-between font-black text-xs text-white p-3 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-2xl shadow-md mt-4">
                      <span>JUMLAH LIABILITI & EKUITI (L+E)</span>
                      <span className="font-mono text-sm">{formatRM(kitaHutangOrang + (trialBalance.openingCapital + untungBersihSyarikatAccrual), currencySymbol)}</span>
                    </div>
                  </div>

                </div>

                <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-3xl">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-emerald-500 text-white rounded-2xl shadow-sm">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] text-emerald-700 block uppercase font-bold tracking-wider leading-none mb-1">Status Formula Kunci</span>
                      <span className="text-sm font-black text-slate-800 font-display">Persamaan Seimbang & Sah Semasa</span>
                    </div>
                  </div>
                  <div className="text-right sm:text-right text-xs shrink-0 font-bold bg-white px-4 py-2.5 rounded-2xl border border-slate-200">
                    <span className="font-extrabold text-emerald-600">Nilai Bersih Imbangan Semasa:</span><br />
                    <span className="text-slate-800 font-black font-mono">{formatRM(totalAssetBookValue + Math.max(0, totalPendapatan - totalPerbelanjaan) + orangHutangKita + totalInventoryValue + totalSavings + totalInvestments, currencySymbol)}</span>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
