import React, { useMemo } from 'react';
import { 
  Printer, 
  Activity, 
  Tag 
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
import { Transaction, InventoryItem, User } from '../types';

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
}

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#6b7280'];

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
}: LaporanTabProps) {
  
  // Ambil laporan harian/mingguan untuk trends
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
        { tarikh: 'H1', Pendapatan: 0, Perbelanjaan: 0 },
        { tarikh: 'H2', Pendapatan: 0, Perbelanjaan: 0 }
      ];
    }
    return list;
  }, [transactions]);

  // Pecahan perbelanjaan mengikut kategori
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

  // Nilai perkiraan nisbah kesihatan kewangan
  const marginUntungBersih = totalPendapatan > 0 
    ? ((untungBersih / totalPendapatan) * 100).toFixed(1) 
    : '0.0';

  const nisbahTanggungan = totalAssetBookValue > 0 
    ? ((kitaHutangOrang / totalAssetBookValue) * 100).toFixed(1) 
    : '0.0';

  const pusinganStok = inventory.length > 0 
    ? (((inventory.length - lowStockCount) / inventory.length) * 105).toFixed(0) // adjusted visualization range limit
    : '100';

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Cetak Report Banner */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/85 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="font-bold text-slate-700 uppercase tracking-widest text-xs flex items-center gap-2">
            <Printer className="w-5 h-5 text-indigo-650 text-indigo-600" />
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

      {/* Laporan Atas Kertas Cetakan (Tersorok kecuali sewaktu dicetak) */}
      <div className="hidden print:block bg-white p-8 rounded-none border-none text-slate-900 font-sans">
        <div className="text-center border-b pb-6 mb-6">
          <h1 className="text-2xl font-black uppercase tracking-wide">{currentUser.businessName}</h1>
          <p className="text-sm text-slate-600">Sektor Industri: {currentUser.businessType} • Emel: {currentUser.email}</p>
          <p className="text-xs text-slate-400 mt-1">Tarikh Laporan Dijana: {new Date().toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        
        <h2 className="text-lg font-bold border-b pb-2 mb-4">Ringkasan Imbangan Suku Tahunan</h2>
        <div className="grid grid-cols-2 gap-4 text-sm mb-6">
          <p>Jumlah Pendapatan Aliran Tunai: <strong className="float-right">{formatRM(totalPendapatan, currencySymbol)}</strong></p>
          <p>Jumlah Perbelanjaan Operasi: <strong className="float-right">{formatRM(totalPerbelanjaan, currencySymbol)}</strong></p>
          <p className="border-t pt-2 col-span-2 font-bold">Untung Bersih Semasa: <span className="float-right">{formatRM(untungBersih, currencySymbol)}</span></p>
        </div>

        <h2 className="text-lg font-bold border-b pb-2 mb-4 mt-8">Analisis Kedudukan Aset & Tanggungan</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <p>Jumlah Nilai Kos Inventori: <strong className="float-right">{formatRM(totalInventoryValue, currencySymbol)}</strong></p>
          <p>Jumlah Nilai Buku Bersih Aset Tetap: <strong className="float-right">{formatRM(totalAssetBookValue, currencySymbol)}</strong></p>
          <p>Jumlah Baki Simpanan Dana: <strong className="float-right">{formatRM(totalSavings, currencySymbol)}</strong></p>
          <p>Jumlah Baki Pelaburan Syarikat: <strong className="float-right">{formatRM(totalInvestments, currencySymbol)}</strong></p>
          <p>Piutang (Hutang Orang Kepada Kita): <strong className="float-right">{formatRM(orangHutangKita, currencySymbol)}</strong></p>
          <p>Pemiutang (Hutang Kita Kepada Pembekal): <strong className="float-right">{formatRM(kitaHutangOrang, currencySymbol)}</strong></p>
        </div>
        
        <div className="text-center mt-24 text-xs text-slate-400 border-t pt-6">
          <p>Laporan ini dijanakan secara automatik berasaskan data BukuKira Peniaga Pintar.</p>
        </div>
      </div>

      {/* Kesihatan Kewangan KPI Ratios */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:hidden">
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
            <span className="text-2xl font-black text-indigo-650 text-indigo-600 font-display">
              {Math.min(100, parseFloat(pusinganStok))}%
            </span>
            <span className="text-xs text-slate-400 font-bold">stok optimum</span>
          </div>
          <p className="text-xs text-slate-500 mt-3 font-semibold leading-relaxed">Kadar ketersediaan stok produk optimum yang berada dalam lingkungan baki sihat luar amaran merah.</p>
        </div>
      </div>

      {/* Graf Analisis Visual */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 print:hidden col-span-2">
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
            <Tag className="w-4 h-4 text-indigo-550 text-indigo-505" />
            Analisis Pecahan Kos Operasi
          </h3>
          <div className="h-72 w-full flex flex-col md:flex-row items-center justify-between gap-4">
            {expensePieData.length === 0 ? (
              <div className="text-center py-12 text-slate-400 w-full">
                <Tag className="w-12 h-12 mx-auto text-slate-200 mb-2" />
                <p className="text-xs">Tiada perbelanjaan direkodkan untuk pemetaan kos.</p>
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
  );
}
