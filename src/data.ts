import { 
  User, 
  Transaction, 
  Debt, 
  InventoryItem, 
  Asset, 
  SavingsInvestment, 
  Settings 
} from './types';

export const INITIAL_USERS: User[] = [
  {
    id: 'user-1',
    email: 'peniaga@example.com',
    password: 'password123',
    businessName: 'Kedai Runcit Ahmad',
    businessType: 'Peruncitan'
  }
];

export const INITIAL_TRANSACTIONS: Record<string, Transaction[]> = {
  'user-1': [
    { id: 1, type: 'pendapatan', amount: 1500, description: 'Jualan Runcit Minggu 1', date: '2026-06-01', category: 'Jualan' },
    { id: 2, type: 'perbelanjaan', amount: 450, description: 'Beli Stok Kedai & Barang Basah', date: '2026-06-02', category: 'Stok/Bahan Mentah' },
    { id: 3, type: 'perbelanjaan', amount: 120, description: 'Bil Elektrik Kedai', date: '2026-06-05', category: 'Utiliti' },
    { id: 4, type: 'pendapatan', amount: 2100, description: 'Jualan Runcit Minggu 2', date: '2026-06-08', category: 'Jualan' },
    { id: 5, type: 'perbelanjaan', amount: 350, description: 'Sewa Lot Kedai Bahagian Hadapan', date: '2026-06-10', category: 'Sewa Kedai' },
    { id: 6, type: 'pendapatan', amount: 800, description: 'Jualan Hari Hujung Minggu', date: '2026-06-11', category: 'Jualan' },
    { id: 7, type: 'perbelanjaan', amount: 150, description: 'Kos Iklan Facebook Ads', date: '2026-06-12', category: 'Pemasaran' },
  ]
};

export const INITIAL_DEBTS: Record<string, Debt[]> = {
  'user-1': [
    { id: 101, name: 'Siti Aminah (Pelanggan)', amount: 85.00, type: 'receivable', date: '2026-06-10', notes: 'Ambil barang dapur belum bayar', status: 'belum_selesai' },
    { id: 102, name: 'Pembekal Borong Jaya', amount: 350.00, type: 'payable', date: '2026-06-12', notes: 'Baki pembayaran stok telur', status: 'belum_selesai' },
    { id: 103, name: 'Zulkifli (Pelanggan)', amount: 45.00, type: 'receivable', date: '2026-06-05', notes: 'Beli beras 10kg', status: 'selesai' }
  ]
};

export const INITIAL_INVENTORY: Record<string, InventoryItem[]> = {
  'user-1': [
    { id: 201, name: 'Beras Basmathi Premium 5kg', sku: 'BRS-001', stock: 12, minStock: 5, costPrice: 28.00, sellingPrice: 38.00, category: 'Bahan Mentah' },
    { id: 202, name: 'Minyak Masak Al-Safi 2kg', sku: 'MNY-002', stock: 4, minStock: 8, costPrice: 11.50, sellingPrice: 14.50, category: 'Barang Runcit' },
    { id: 203, name: 'Susu Pekat Manis Krimer', sku: 'SSU-003', stock: 0, minStock: 10, costPrice: 2.20, sellingPrice: 3.50, category: 'Barang Runcit' },
    { id: 204, name: 'Telur Gred A (Sarang 30 Biji)', sku: 'TLR-004', stock: 25, minStock: 10, costPrice: 12.00, sellingPrice: 15.50, category: 'Bahan Mentah' }
  ]
};

export const INITIAL_ASSETS: Record<string, Asset[]> = {
  'user-1': [
    { id: 301, name: 'Peti Sejuk Beku Komersial', purchaseDate: '2024-01-15', costPrice: 3500.00, depreciationRate: 10, category: 'Kelengkapan & Perabot' },
    { id: 302, name: 'Mesin Pengisar Heavy Duty', purchaseDate: '2025-03-10', costPrice: 1200.00, depreciationRate: 20, category: 'Mesin & Jentera' },
    { id: 303, name: 'Komputer Riba Kedai Asus', purchaseDate: '2025-11-20', costPrice: 2400.00, depreciationRate: 25, category: 'Komputer & IT' }
  ]
};

export const INITIAL_SAVINGS_INVESTMENTS: Record<string, SavingsInvestment[]> = {
  'user-1': [
    { id: 401, type: 'simpanan', name: 'Dana Kecemasan Syarikat (Maybank)', amount: 5000.00, target: 10000.00, returnRate: null, notes: 'Dana rizab operasi perniagaan jika ada kelembapan ekonomi.' },
    { id: 402, type: 'pelaburan', name: 'Amanah Saham Bumiputera (ASB)', amount: 15000.00, target: null, returnRate: 5.25, notes: 'Pelaburan jangka panjang syarikat menggunakan lebihan untung bersih.' },
    { id: 403, type: 'simpanan', name: 'Tabung Cukai Pendapatan Syarikat', amount: 2400.00, target: 5000.00, returnRate: null, notes: 'Menyimpan sedikit demi sedikit untuk bayaran taksiran LHDN akhir tahun.' }
  ]
};

export const INITIAL_SETTINGS: Record<string, Settings> = {
  'user-1': {
    currencySymbol: 'RM',
    taxRate: 6,
    minStockAlert: 5,
    enableAutoCashflow: true,
    financialYearEnd: 'Disember'
  }
};

export const CATEGORIES = {
  pendapatan: ['Jualan', 'Perkhidmatan', 'Komisen', 'Dividen & Pelaburan', 'Lain-lain'],
  perbelanjaan: ['Stok/Bahan Mentah', 'Gaji Pekerja', 'Sewa Kedai', 'Utiliti', 'Pengangkutan/Minyak', 'Pemasaran', 'Susut Nilai Aset', 'Simpanan/Pelaburan', 'Lain-lain']
};

export const INVENTORY_CATEGORIES = ['Barang Runcit', 'Bahan Mentah', 'Produk Siap', 'Peralatan/Aset', 'Lain-lain'];

export const ASSET_CATEGORIES = ['Kelengkapan & Perabot', 'Mesin & Jentera', 'Komputer & IT', 'Kenderaan', 'Ubah Suai Kedai', 'Lain-lain'];
