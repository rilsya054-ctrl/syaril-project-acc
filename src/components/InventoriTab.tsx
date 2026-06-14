import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Package, 
  Search, 
  MinusCircle, 
  PlusCircle, 
  ShoppingCart, 
  Trash2 
} from 'lucide-react';
import { InventoryItem } from '../types';
import { INVENTORY_CATEGORIES } from '../data';

interface InventoriTabProps {
  inventory: InventoryItem[];
  globalMinStock: number;
  currencySymbol: string;
  formatRM: (amount: number, symbol?: string) => string;
  onAddInventoryItem: (newProduct: {
    name: string;
    sku: string;
    stock: number;
    minStock: number;
    costPrice: number;
    sellingPrice: number;
    category: string;
  }) => void;
  onAdjustStock: (id: number, delta: number) => void;
  onQuickSell: (item: InventoryItem) => void;
  onQuickRestock: (item: InventoryItem) => void;
  onDeleteInventoryItem: (id: number) => void;
}

export default function InventoriTab({
  inventory,
  globalMinStock,
  currencySymbol,
  formatRM,
  onAddInventoryItem,
  onAdjustStock,
  onQuickSell,
  onQuickRestock,
  onDeleteInventoryItem,
}: InventoriTabProps) {
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    stock: '',
    minStock: '',
    costPrice: '',
    sellingPrice: '',
    category: INVENTORY_CATEGORIES[0],
  });

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Semua');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedStock = parseInt(formData.stock);
    const parsedMinStock = formData.minStock ? parseInt(formData.minStock) : globalMinStock;
    const parsedCost = parseFloat(formData.costPrice);
    const parsedSelling = parseFloat(formData.sellingPrice);

    if (
      !formData.name.trim() || 
      isNaN(parsedStock) || parsedStock < 0 ||
      isNaN(parsedCost) || parsedCost <= 0 ||
      isNaN(parsedSelling) || parsedSelling <= 0
    ) return;

    onAddInventoryItem({
      name: formData.name.trim(),
      sku: formData.sku.trim() || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      stock: parsedStock,
      minStock: isNaN(parsedMinStock) ? globalMinStock : parsedMinStock,
      costPrice: parsedCost,
      sellingPrice: parsedSelling,
      category: formData.category,
    });

    setFormData({
      name: '',
      sku: '',
      stock: '',
      minStock: '',
      costPrice: '',
      sellingPrice: '',
      category: INVENTORY_CATEGORIES[0],
    });
  };

  const filteredInventory = useMemo(() => {
    return inventory.filter(item => {
      const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) || 
                          item.sku.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === 'Semua' || item.category === categoryFilter;
      return matchSearch && matchCategory;
    });
  }, [inventory, search, categoryFilter]);

  const totalCostValue = useMemo(() => {
    return inventory.reduce((acc, i) => acc + (i.stock * i.costPrice), 0);
  }, [inventory]);

  const totalPotentialSales = useMemo(() => {
    return inventory.reduce((acc, i) => acc + (i.stock * i.sellingPrice), 0);
  }, [inventory]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 print:hidden animate-in fade-in duration-200">
      {/* Borang Tambah Rekod Inventori */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden sticky top-6">
          <div className="bg-slate-50/50 px-6 py-4.5 border-b border-slate-200/80">
            <h2 className="font-bold text-slate-700 uppercase tracking-widest text-xs flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-600" />
              Daftar Inventori Baru
            </h2>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            
            {/* Nama Produk */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                <Package className="w-4 h-4 text-slate-400" /> Nama Produk / Barang
              </label>
              <input 
                type="text" 
                required
                placeholder="Cth: Beras Basmathi"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-700"
              />
            </div>

            {/* SKU & Kategori */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kod SKU</label>
                <input 
                  type="text" 
                  placeholder="Cth: BRS-01"
                  value={formData.sku}
                  onChange={(e) => setFormData(prev => ({ ...prev, sku: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-700 uppercase"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kategori</label>
                <select 
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-700 bg-white"
                >
                  {INVENTORY_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Stok Semasa & Amaran Had Minimum */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kuantiti Stok</label>
                <input 
                  type="number" 
                  required
                  min="0"
                  placeholder="0"
                  value={formData.stock}
                  onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-705"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Amaran Had Min</label>
                <input 
                  type="number" 
                  min="0"
                  placeholder={`Had: ${globalMinStock}`}
                  value={formData.minStock}
                  onChange={(e) => setFormData(prev => ({ ...prev, minStock: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-705"
                />
              </div>
            </div>

            {/* Harga Kos & Harga Jualan */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kos Seunit (RM)</label>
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
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Harga Jual (RM)</label>
                <input 
                  type="number" 
                  required
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.sellingPrice}
                  onChange={(e) => setFormData(prev => ({ ...prev, sellingPrice: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-semibold text-slate-700 font-mono"
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-md shadow-indigo-100 transition-all flex items-center justify-center gap-2 cursor-pointer text-xs uppercase tracking-wider mt-2"
            >
              <Plus className="w-4 h-4" />
              Daftar Barang
            </button>
          </form>
        </div>
      </div>

      {/* Senarai Rekod Inventori & Dashboard Stok */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Ringkasan Nilai Inventori Mini (Bento Sub-Grid panel) */}
        <div className="grid grid-cols-3 gap-4 bg-white p-5 rounded-3xl shadow-sm border border-slate-200/85">
          <div className="text-center p-2 border-r border-slate-150">
            <span className="text-[10px] text-slate-400 block uppercase font-black tracking-widest leading-none mb-1">Nilai Modal</span>
            <span className="text-base sm:text-lg font-extrabold text-slate-800 font-display">{formatRM(totalCostValue, currencySymbol)}</span>
          </div>
          <div className="text-center p-2 border-r border-slate-150">
            <span className="text-[10px] text-slate-400 block uppercase font-black tracking-widest leading-none mb-1">Potensi Jualan</span>
            <span className="text-base sm:text-lg font-extrabold text-indigo-650 text-indigo-600 font-display">{formatRM(totalPotentialSales, currencySymbol)}</span>
          </div>
          <div className="text-center p-2">
            <span className="text-[10px] text-slate-400 block uppercase font-black tracking-widest leading-none mb-1">Untung Kasar</span>
            <span className="text-base sm:text-lg font-extrabold text-emerald-650 text-emerald-600 font-display">
              {formatRM(totalPotentialSales - totalCostValue, currencySymbol)}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden">
          {/* Bar Carian & Filter */}
          <div className="bg-slate-50/50 px-6 py-4.5 border-b border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <h2 className="font-bold text-slate-700 uppercase tracking-widest text-xs flex items-center gap-2">
              <Package className="w-4 h-4 text-indigo-500" />
              Inventori Kedai
            </h2>
            
            <div className="flex flex-wrap items-center gap-2">
              {/* Input Carian */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari SKU / nama..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none w-full md:w-44 text-slate-700 font-medium"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 animate-pulse" />
              </div>

              {/* Filter Kategori */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-200 rounded-xl text-xs focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none bg-white font-bold text-slate-600"
              >
                <option value="Semua">Semua Kategori</option>
                {INVENTORY_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Jadual Inventori */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-150 bg-slate-50/50">
                  <th className="px-5 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama & SKU</th>
                  <th className="px-5 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Baki Stok</th>
                  <th className="px-5 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Kos / Jualan</th>
                  <th className="px-5 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Pintas Aliran</th>
                  <th className="px-5 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Tindakan</th>
                </tr>
              </thead>
              <tbody>
                {filteredInventory.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-16 text-center text-slate-400">
                      <div className="max-w-xs mx-auto text-center space-y-2">
                        <Package className="w-10 h-10 mx-auto text-slate-300" />
                        <p className="font-semibold text-slate-500">Tiada Item Inventori</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredInventory.map((item) => {
                    const isOutOfStock = item.stock === 0;
                    const itemsLimit = item.minStock || globalMinStock;
                    const isLowStock = item.stock <= itemsLimit && !isOutOfStock;

                    return (
                      <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                        {/* Nama & SKU */}
                        <td className="px-5 py-4">
                          <p className="font-bold text-slate-800 text-sm leading-tight">{item.name}</p>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <span className="text-[9px] font-mono font-black tracking-wider px-1.5 py-0.5 bg-slate-100 text-slate-650 rounded-md border border-slate-200">
                              {item.sku}
                            </span>
                            <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded-md border border-indigo-100">
                              {item.category}
                            </span>
                          </div>
                        </td>

                        {/* Baki Stok + Amaran */}
                        <td className="px-5 py-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button 
                              type="button"
                              onClick={() => onAdjustStock(item.id, -1)}
                              className="text-slate-400 hover:text-slate-650 hover:scale-115 transition-all cursor-pointer"
                              disabled={item.stock === 0}
                            >
                              <MinusCircle className="w-4 h-4" />
                            </button>
                            <span className={`text-base font-extrabold w-8 font-display ${isOutOfStock ? 'text-rose-650' : isLowStock ? 'text-amber-500' : 'text-slate-800'}`}>
                              {item.stock}
                            </span>
                            <button 
                              type="button"
                              onClick={() => onAdjustStock(item.id, 1)}
                              className="text-slate-400 hover:text-slate-650 hover:scale-115 transition-all cursor-pointer"
                            >
                              <PlusCircle className="w-4 h-4" />
                            </button>
                          </div>
                          {isOutOfStock ? (
                            <span className="inline-block mt-1 text-[9px] font-extrabold text-rose-600 px-1.5 py-0.2 bg-rose-50 border border-rose-100 rounded-md uppercase tracking-wider animate-pulse">Kering</span>
                          ) : isLowStock ? (
                            <span className="inline-block mt-1 text-[9px] font-extrabold text-amber-600 px-1.5 py-0.2 bg-amber-50 border border-amber-100 rounded-md uppercase tracking-wider">Kritikal</span>
                          ) : null}
                        </td>

                        {/* Harga Kos & Harga Jualan */}
                        <td className="px-5 py-4 text-right text-xs whitespace-nowrap leading-relaxed">
                          <p className="text-slate-400 font-semibold font-mono">Beli: <span className="font-extrabold text-slate-700">{formatRM(item.costPrice, currencySymbol)}</span></p>
                          <p className="text-indigo-650 text-indigo-600 font-extrabold font-mono">Jual: {formatRM(item.sellingPrice, currencySymbol)}</p>
                        </td>

                        {/* Pintas Aliran Tunai (Jual / Restock Pintas) */}
                        <td className="px-5 py-4">
                          <div className="flex flex-col gap-1 inline-flex w-full items-center">
                            <button
                              type="button"
                              onClick={() => onQuickSell(item)}
                              disabled={item.stock === 0}
                              className={`w-full max-w-[80px] py-1 px-2 text-[9px] font-extrabold rounded-md shadow-sm flex items-center justify-center gap-1 transition-all cursor-pointer uppercase tracking-wider ${item.stock === 0 ? 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300 shadow-none' : 'bg-emerald-600 hover:bg-emerald-700 text-white hover:shadow'}`}
                            >
                              <ShoppingCart className="w-3 h-3" /> Jual
                            </button>
                            <button
                              type="button"
                              onClick={() => onQuickRestock(item)}
                              className="w-full max-w-[80px] py-1 px-2 text-[9px] font-extrabold rounded-md bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow flex items-center justify-center gap-1 transition-all cursor-pointer uppercase tracking-wider"
                            >
                              <Plus className="w-3 h-3" /> Restock
                            </button>
                          </div>
                        </td>

                        {/* Padam Item */}
                        <td className="px-5 py-4 text-center whitespace-nowrap">
                          <button 
                            type="button"
                            onClick={() => onDeleteInventoryItem(item.id)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50/50 rounded-xl transition-all cursor-pointer"
                            title="Padam barang"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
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
