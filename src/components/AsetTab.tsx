import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Layers, 
  Calendar, 
  Percent, 
  Trash2 
} from 'lucide-react';
import { Asset } from '../types';
import { ASSET_CATEGORIES } from '../data';

interface AsetTabProps {
  assets: Asset[];
  currencySymbol: string;
  formatRM: (amount: number, symbol?: string) => string;
  calculateAssetDepreciation: (asset: Asset) => {
    annualDepreciation: number;
    accumulatedDepreciation: number;
    netBookValue: number;
    yearsOwned: string;
  };
  onAddAsset: (newAsset: {
    name: string;
    purchaseDate: string;
    costPrice: number;
    depreciationRate: number;
    category: string;
  }) => void;
  onRecordDepreciation: (asset: Asset) => void;
  onDeleteAsset: (id: number) => void;
}

export default function AsetTab({
  assets,
  currencySymbol,
  formatRM,
  calculateAssetDepreciation,
  onAddAsset,
  onRecordDepreciation,
  onDeleteAsset,
}: AsetTabProps) {
  const [formData, setFormData] = useState({
    name: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    costPrice: '',
    depreciationRate: '10',
    category: ASSET_CATEGORIES[0],
  });

  const [categoryFilter, setCategoryFilter] = useState('Semua');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedCost = parseFloat(formData.costPrice);
    const parsedRate = parseFloat(formData.depreciationRate);

    if (!formData.name.trim() || isNaN(parsedCost) || parsedCost <= 0 || isNaN(parsedRate)) return;

    onAddAsset({
      name: formData.name.trim(),
      purchaseDate: formData.purchaseDate,
      costPrice: parsedCost,
      depreciationRate: parsedRate,
      category: formData.category,
    });

    setFormData({
      name: '',
      purchaseDate: new Date().toISOString().split('T')[0],
      costPrice: '',
      depreciationRate: '10',
      category: ASSET_CATEGORIES[0],
    });
  };

  const filteredAssets = useMemo(() => {
    return assets.filter(asset => {
      return categoryFilter === 'Semua' || asset.category === categoryFilter;
    });
  }, [assets, categoryFilter]);

  const summaryStats = useMemo(() => {
    let totalAssetCost = 0;
    let totalAssetBookValue = 0;
    let totalAccumDepreciation = 0;

    assets.forEach(asset => {
      const { accumulatedDepreciation, netBookValue } = calculateAssetDepreciation(asset);
      totalAssetCost += asset.costPrice;
      totalAssetBookValue += netBookValue;
      totalAccumDepreciation += accumulatedDepreciation;
    });

    return { totalAssetCost, totalAssetBookValue, totalAccumDepreciation };
  }, [assets, calculateAssetDepreciation]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 print:hidden animate-in fade-in duration-200">
      {/* Borang Tambah Rekod Aset Baru */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden sticky top-6">
          <div className="bg-slate-50/50 px-6 py-4.5 border-b border-slate-200/80">
            <h2 className="font-bold text-slate-700 uppercase tracking-widest text-xs flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-600" />
              Daftar Aset Baru
            </h2>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            
            {/* Nama Aset */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 uppercase tracking-wider">
                <Layers className="w-4 h-4 text-indigo-500" /> Nama Aset Tetap
              </label>
              <input 
                type="text" 
                required
                placeholder="Cth: Peti Sejuk Beku Chiller"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-700"
              />
            </div>

            {/* Kategori Aset */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kategori Aset</label>
              <select 
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-700 bg-white"
              >
                {ASSET_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Tarikh Pembelian & Harga Kos Asal */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 uppercase tracking-wider">
                  <Calendar className="w-3.5 h-3.5" /> Pembelian
                </label>
                <input 
                  type="date" 
                  required
                  value={formData.purchaseDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, purchaseDate: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-[#e2e8f0] border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-700"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Harga Kos (RM)</label>
                <input 
                  type="number" 
                  required
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.costPrice}
                  onChange={(e) => setFormData(prev => ({ ...prev, costPrice: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-700 font-mono"
                />
              </div>
            </div>

            {/* Kadar Susut Nilai Setahun */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 uppercase tracking-wider">
                <Percent className="w-4 h-4 text-slate-400" /> Kadar Susut Nilai (% Pasif)
              </label>
              <select 
                value={formData.depreciationRate}
                onChange={(e) => setFormData(prev => ({ ...prev, depreciationRate: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-700 bg-white"
              >
                <option value="5">5% setahun (Kadar Rendah)</option>
                <option value="10">10% setahun (Perabot / Kelengkapan Kedai)</option>
                <option value="15">15% setahun (Kadar Sederhana)</option>
                <option value="20">20% setahun (Kenderaan / Mesin Jentera)</option>
                <option value="25">25% setahun (Peralatan IT / Komputer)</option>
                <option value="33.3">33.3% setahun (Jangka Hayat 3 Tahun)</option>
              </select>
            </div>

            <button 
              type="submit" 
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-md shadow-indigo-100 transition-all flex items-center justify-center gap-2 cursor-pointer text-xs uppercase tracking-wider mt-2"
            >
              <Plus className="w-4 h-4" />
              Daftar Aset
            </button>
          </form>
        </div>
      </div>

      {/* Senarai Rekod Aset & Buku Susut Nilai */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Ringkasan Nilai Aset Mini (Bento Sub-Grid panel) */}
        <div className="grid grid-cols-3 gap-4 bg-white p-5 rounded-3xl shadow-sm border border-slate-200/85">
          <div className="text-center p-2 border-r border-slate-150">
            <span className="text-[10px] text-slate-400 block uppercase font-black tracking-widest leading-none mb-1">Anggaran Nilai Kos</span>
            <span className="text-sm sm:text-base font-extrabold text-slate-800 font-display">{formatRM(summaryStats.totalAssetCost, currencySymbol)}</span>
          </div>
          <div className="text-center p-2 border-r border-slate-150">
            <span className="text-[10px] text-slate-400 block uppercase font-black tracking-widest leading-none mb-1">Susut Nilai Terkumpul</span>
            <span className="text-sm sm:text-base font-extrabold text-rose-600 font-display">{formatRM(summaryStats.totalAccumDepreciation, currencySymbol)}</span>
          </div>
          <div className="text-center p-2">
            <span className="text-[10px] text-slate-400 block uppercase font-black tracking-widest leading-none mb-1">Nilai Buku (NBV)</span>
            <span className="text-sm sm:text-base font-extrabold text-indigo-600 font-display">
              {formatRM(summaryStats.totalAssetBookValue, currencySymbol)}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden">
          {/* Bar Filter */}
          <div className="bg-slate-50/50 px-6 py-4.5 border-b border-slate-200/80 flex items-center justify-between">
            <h2 className="font-bold text-slate-700 uppercase tracking-widest text-xs flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-500" />
              Buku Rekod Aset Tetap
            </h2>
            
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-200 rounded-xl text-xs focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none bg-white font-bold text-slate-650"
            >
              <option value="Semua">Semua Kategori</option>
              {ASSET_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Jadual Aset */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-150 bg-slate-50/50">
                  <th className="px-5 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama & Kategori</th>
                  <th className="px-5 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Beli & Kadar</th>
                  <th className="px-5 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Kos / Susut Nilai</th>
                  <th className="px-5 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Nilai NBV</th>
                  <th className="px-5 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Tindakan</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssets.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-16 text-center text-slate-400">
                      <div className="max-w-xs mx-auto text-center space-y-2">
                        <Layers className="w-10 h-10 mx-auto text-slate-300" />
                        <p className="font-semibold text-slate-550 text-slate-500">Tiada Aset Didaftarkan</p>
                        <p className="text-xs text-slate-400 mt-1">Daftar perkakasan, peranti, atau mesin operasi anda dengan borang di sebelah kiri.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredAssets.map((asset) => {
                    const { annualDepreciation, accumulatedDepreciation, netBookValue, yearsOwned } = calculateAssetDepreciation(asset);
                    
                    return (
                      <tr key={asset.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors text-xs">
                        {/* Nama & Kategori */}
                        <td className="px-5 py-4">
                          <p className="font-bold text-slate-800 text-sm leading-tight">{asset.name}</p>
                          <span className="inline-block mt-1.5 text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-md">
                            {asset.category}
                          </span>
                        </td>

                        {/* Tarikh Pembelian, Tempoh Milikan & Kadar */}
                        <td className="px-5 py-4 text-center whitespace-nowrap leading-relaxed">
                          <p className="font-bold text-slate-600">
                            {new Date(asset.purchaseDate).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                          <p className="text-slate-400 mt-0.5 font-bold text-[9px] uppercase tracking-wide">{yearsOwned} Tahun dimiliki</p>
                          <span className="inline-block mt-1.5 text-[9px] px-1.5 py-0.5 bg-amber-50 border border-amber-100 text-amber-700 rounded-md font-extrabold uppercase">
                            {asset.depreciationRate}% setahun
                          </span>
                        </td>

                        {/* Kos & Susut Nilai Terkumpul */}
                        <td className="px-5 py-4 text-right whitespace-nowrap leading-relaxed">
                          <p className="text-slate-400 font-semibold font-mono">Kos: <span className="font-bold text-slate-800">{formatRM(asset.costPrice, currencySymbol)}</span></p>
                          <p className="text-rose-600 font-extrabold mt-1 font-mono">Susut Terkumpul: -{formatRM(accumulatedDepreciation, currencySymbol)}</p>
                        </td>

                        {/* Nilai Buku Bersih (NBV) */}
                        <td className="px-5 py-4 text-right font-black text-indigo-600 text-sm whitespace-nowrap font-mono font-display">
                          {formatRM(netBookValue, currencySymbol)}
                        </td>

                        {/* Tindakan Pintas Belanja & Padam */}
                        <td className="px-5 py-4 text-center">
                          <div className="flex flex-col gap-1 inline-flex w-full items-center">
                            <button
                              type="button"
                              onClick={() => onRecordDepreciation(asset)}
                              className="w-full max-w-[90px] py-1 px-1.5 text-[9px] font-extrabold rounded-md bg-indigo-605 bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 hover:shadow flex items-center justify-center gap-1 transition-all cursor-pointer uppercase tracking-wider"
                              title="Masukkan belanja susut nilai ke dalam Aliran Tunai"
                            >
                              <Plus className="w-3 h-3" /> Catat Belanja
                            </button>
                            <button 
                              type="button"
                              onClick={() => onDeleteAsset(asset.id)}
                              className="w-full max-w-[90px] py-1 px-1.5 text-[9px] font-extrabold rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50/50 transition-all cursor-pointer uppercase tracking-wider"
                              title="Padam rekod aset"
                            >
                              Padam
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
