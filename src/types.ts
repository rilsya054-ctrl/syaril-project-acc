export interface User {
  id: string;
  email: string;
  password?: string;
  businessName: string;
  businessType: string;
}

export type TransactionType = 'pendapatan' | 'perbelanjaan';

export interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  description: string;
  date: string;
  category: string;
}

export type DebtType = 'receivable' | 'payable';
export type DebtStatus = 'belum_selesai' | 'selesai';

export interface Debt {
  id: number;
  name: string;
  amount: number;
  type: DebtType;
  date: string;
  notes: string;
  status: DebtStatus;
}

export interface InventoryItem {
  id: number;
  name: string;
  sku: string;
  stock: number;
  minStock: number;
  costPrice: number;
  sellingPrice: number;
  category: string;
}

export interface Asset {
  id: number;
  name: string;
  purchaseDate: string;
  costPrice: number;
  depreciationRate: number;
  category: string;
}

export type SavingsType = 'simpanan' | 'pelaburan';

export interface SavingsInvestment {
  id: number;
  type: SavingsType;
  name: string;
  amount: number;
  target: number | null;
  returnRate: number | null;
  notes: string;
}

export interface Settings {
  currencySymbol: string;
  taxRate: number;
  minStockAlert: number;
  enableAutoCashflow: boolean;
  financialYearEnd: string;
}
