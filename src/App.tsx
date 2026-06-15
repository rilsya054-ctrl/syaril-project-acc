import React, { useState, useMemo, useEffect } from 'react';
import { 
  Activity, 
  Briefcase, 
  LogOut, 
  BookOpen, 
  Package, 
  Layers, 
  PiggyBank, 
  BarChart3, 
  Settings as SettingsIcon 
} from 'lucide-react';

import { 
  User, 
  Transaction, 
  Debt, 
  InventoryItem, 
  Asset, 
  SavingsInvestment, 
  Settings, 
  TransactionType, 
  DebtType,
  SavingsType 
} from './types';

import { 
  INITIAL_USERS, 
  INITIAL_TRANSACTIONS, 
  INITIAL_DEBTS, 
  INITIAL_INVENTORY, 
  INITIAL_ASSETS, 
  INITIAL_SAVINGS_INVESTMENTS, 
  INITIAL_SETTINGS 
} from './data';

import AuthView from './components/AuthView';
import ConfirmationModal from './components/ConfirmationModal';
import KpiSummary from './components/KpiSummary';
import AliranTunaiTab from './components/AliranTunaiTab';
import BukuHutangTab from './components/BukuHutangTab';
import InventoriTab from './components/InventoriTab';
import AsetTab from './components/AsetTab';
import SimpananTab from './components/SimpananTab';
import LaporanTab from './components/LaporanTab';
import TetapanTab from './components/TetapanTab';

export default function App() {
  // Navigation & Sessions States
  const [view, setView] = useState<'auth' | 'dashboard'>('auth');
  const [activeTab, setActiveTab] = useState('aliran_tunai');
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Core Account States (Backed with clean localStorage integration!)
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('bukukira_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [allTransactions, setAllTransactions] = useState<Record<string, Transaction[]>>(() => {
    const saved = localStorage.getItem('bukukira_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [allDebts, setAllDebts] = useState<Record<string, Debt[]>>(() => {
    const saved = localStorage.getItem('bukukira_debts');
    return saved ? JSON.parse(saved) : INITIAL_DEBTS;
  });

  const [allInventory, setAllInventory] = useState<Record<string, InventoryItem[]>>(() => {
    const saved = localStorage.getItem('bukukira_inventory');
    return saved ? JSON.parse(saved) : INITIAL_INVENTORY;
  });

  const [allAssets, setAllAssets] = useState<Record<string, Asset[]>>(() => {
    const saved = localStorage.getItem('bukukira_assets');
    return saved ? JSON.parse(saved) : INITIAL_ASSETS;
  });

  const [allSavingsInvestments, setAllSavingsInvestments] = useState<Record<string, SavingsInvestment[]>>(() => {
    const saved = localStorage.getItem('bukukira_savings');
    return saved ? JSON.parse(saved) : INITIAL_SAVINGS_INVESTMENTS;
  });

  const [allSettings, setAllSettings] = useState<Record<string, Settings>>(() => {
    const saved = localStorage.getItem('bukukira_settings');
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  // Global Alerts
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('bukukira_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('bukukira_transactions', JSON.stringify(allTransactions));
  }, [allTransactions]);

  useEffect(() => {
    localStorage.setItem('bukukira_debts', JSON.stringify(allDebts));
  }, [allDebts]);

  useEffect(() => {
    localStorage.setItem('bukukira_inventory', JSON.stringify(allInventory));
  }, [allInventory]);

  useEffect(() => {
    localStorage.setItem('bukukira_assets', JSON.stringify(allAssets));
  }, [allAssets]);

  useEffect(() => {
    localStorage.setItem('bukukira_savings', JSON.stringify(allSavingsInvestments));
  }, [allSavingsInvestments]);

  useEffect(() => {
    localStorage.setItem('bukukira_settings', JSON.stringify(allSettings));
  }, [allSettings]);

  // Confirmation Modal Settings
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [modalConfirmText, setModalConfirmText] = useState('Ya, Teruskan');
  const [modalCancelText, setModalCancelText] = useState('Batal');
  const [modalOnConfirm, setModalOnConfirm] = useState<() => void>(() => {});
  const [modalOnCancel, setModalOnCancel] = useState<(() => void) | undefined>(undefined);

  const triggerConfirmation = (
    title: string,
    message: string,
    confirmCallback: () => void,
    confirmText = 'Ya, Teruskan',
    cancelText = 'Batal',
    cancelCallback?: () => void
  ) => {
    setModalTitle(title);
    setModalMessage(message);
    setModalConfirmText(confirmText);
    setModalCancelText(cancelText);
    setModalOnConfirm(() => confirmCallback);
    setModalOnCancel(() => cancelCallback);
    setModalOpen(true);
  };

  // RM Formatting Utility Method
  const formatRM = (amount: number, currencySymbol = 'RM'): string => {
    return `${currencySymbol}${Number(amount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}`;
  };

  // Active user datasets
  const transactions = useMemo(() => {
    if (!currentUser) return [];
    return allTransactions[currentUser.id] || [];
  }, [currentUser, allTransactions]);

  const debts = useMemo(() => {
    if (!currentUser) return [];
    return allDebts[currentUser.id] || [];
  }, [currentUser, allDebts]);

  const inventory = useMemo(() => {
    if (!currentUser) return [];
    return allInventory[currentUser.id] || [];
  }, [currentUser, allInventory]);

  const assets = useMemo(() => {
    if (!currentUser) return [];
    return allAssets[currentUser.id] || [];
  }, [currentUser, allAssets]);

  const savingsInvestments = useMemo(() => {
    if (!currentUser) return [];
    return allSavingsInvestments[currentUser.id] || [];
  }, [currentUser, allSavingsInvestments]);

  const settings = useMemo(() => {
    if (!currentUser) {
      return {
        currencySymbol: 'RM',
        taxRate: 6,
        minStockAlert: 5,
        enableAutoCashflow: true,
        financialYearEnd: 'Disember'
      };
    }
    return allSettings[currentUser.id] || {
      currencySymbol: 'RM',
      taxRate: 6,
      minStockAlert: 5,
      enableAutoCashflow: true,
      financialYearEnd: 'Disember'
    };
  }, [currentUser, allSettings]);

  // Asset depreciation calculation straight-line using system reference June 2026
  const calculateAssetDepreciation = (asset: Asset) => {
    const cost = Number(asset.costPrice);
    const rate = Number(asset.depreciationRate) / 100;
    const purchaseDate = new Date(asset.purchaseDate);
    const currentDate = new Date('2026-06-13'); // Reference date
    
    const diffTime = Math.max(0, currentDate.getTime() - purchaseDate.getTime());
    const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365.25);
    
    const annualDepreciation = cost * rate;
    const accumulatedDepreciation = Math.min(cost, annualDepreciation * diffYears);
    const netBookValue = Math.max(0, cost - accumulatedDepreciation);
    
    return {
      annualDepreciation,
      accumulatedDepreciation,
      netBookValue,
      yearsOwned: diffYears.toFixed(2),
    };
  };

  // Active user aggregate summary ratios
  const summary = useMemo(() => {
    const totalPendapatan = transactions
      .filter(t => t.type === 'pendapatan')
      .reduce((sum, t) => sum + Number(t.amount), 0);
      
    const totalPerbelanjaan = transactions
      .filter(t => t.type === 'perbelanjaan')
      .reduce((sum, t) => sum + Number(t.amount), 0);
      
    const untungBersih = totalPendapatan - totalPerbelanjaan;

    const orangHutangKita = debts
      .filter(d => d.type === 'receivable' && d.status === 'belum_selesai')
      .reduce((sum, d) => sum + Number(d.amount), 0);

    const kitaHutangOrang = debts
      .filter(d => d.type === 'payable' && d.status === 'belum_selesai')
      .reduce((sum, d) => sum + Number(d.amount), 0);

    const totalInventoryValue = inventory.reduce((sum, item) => sum + (Number(item.stock) * Number(item.costPrice)), 0);
    const potentialSalesValue = inventory.reduce((sum, item) => sum + (Number(item.stock) * Number(item.sellingPrice)), 0);
    const lowStockCount = inventory.filter(item => Number(item.stock) <= (item.minStock || settings.minStockAlert)).length;

    let totalAssetCost = 0;
    let totalAssetBookValue = 0;
    let totalAccumDepreciation = 0;

    assets.forEach(asset => {
      const { accumulatedDepreciation, netBookValue } = calculateAssetDepreciation(asset);
      totalAssetCost += Number(asset.costPrice);
      totalAssetBookValue += netBookValue;
      totalAccumDepreciation += accumulatedDepreciation;
    });

    const totalSavings = savingsInvestments
      .filter(item => item.type === 'simpanan')
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const totalInvestments = savingsInvestments
      .filter(item => item.type === 'pelaburan')
      .reduce((sum, item) => sum + Number(item.amount), 0);

    return { 
      totalPendapatan, 
      totalPerbelanjaan, 
      untungBersih, 
      orangHutangKita, 
      kitaHutangOrang,
      totalInventoryValue,
      potentialSalesValue,
      lowStockCount,
      totalAssetCost,
      totalAssetBookValue,
      totalAccumDepreciation,
      totalSavings,
      totalInvestments
    };
  }, [transactions, debts, inventory, assets, savingsInvestments, settings]);

  // Auth Operations
  const handleLogin = (emailInput: string, passInput: string): string | boolean => {
    const foundUser = users.find(u => u.email.toLowerCase() === emailInput.toLowerCase().trim());
    if (!foundUser) {
      return 'Emel tidak dijumpai. Sila daftar akaun baru jika belum ada.';
    }
    if (foundUser.password !== passInput) {
      return 'Kata laluan salah. Sila cuba lagi.';
    }

    // Initialize all variables to guarantee empty states for new user
    const uId = foundUser.id;
    if (!allTransactions[uId]) setAllTransactions(prev => ({ ...prev, [uId]: [] }));
    if (!allDebts[uId]) setAllDebts(prev => ({ ...prev, [uId]: [] }));
    if (!allInventory[uId]) setAllInventory(prev => ({ ...prev, [uId]: [] }));
    if (!allAssets[uId]) setAllAssets(prev => ({ ...prev, [uId]: [] }));
    if (!allSavingsInvestments[uId]) setAllSavingsInvestments(prev => ({ ...prev, [uId]: [] }));
    if (!allSettings[uId]) {
      setAllSettings(prev => ({
        ...prev,
        [uId]: {
          currencySymbol: 'RM',
          taxRate: 6,
          minStockAlert: 5,
          enableAutoCashflow: true,
          financialYearEnd: 'Disember'
        }
      }));
    }

    setCurrentUser(foundUser);
    setTimeout(() => {
      setView('dashboard');
      setActiveTab('aliran_tunai');
    }, 1200);

    return true;
  };

  const handleRegister = (
    businessName: string,
    businessType: string,
    emailInput: string,
    passInput: string
  ): string | boolean => {
    const mail = emailInput.toLowerCase().trim();
    const alreadyExists = users.some(u => u.email.toLowerCase() === mail);
    if (alreadyExists) {
      return 'Emel ini telah didaftarkan. Sila gunakan emel lain atau log masuk.';
    }

    const newUserId = `user-${Date.now()}`;
    const newUser: User = {
      id: newUserId,
      email: mail,
      password: passInput,
      businessName,
      businessType,
    };

    setUsers(prev => [...prev, newUser]);
    setAllTransactions(prev => ({ ...prev, [newUserId]: [] }));
    setAllDebts(prev => ({ ...prev, [newUserId]: [] }));
    setAllInventory(prev => ({ ...prev, [newUserId]: [] }));
    setAllAssets(prev => ({ ...prev, [newUserId]: [] }));
    setAllSavingsInvestments(prev => ({ ...prev, [newUserId]: [] }));
    setAllSettings(prev => ({
      ...prev,
      [newUserId]: {
        currencySymbol: 'RM',
        taxRate: 6,
        minStockAlert: 5,
        enableAutoCashflow: true,
        financialYearEnd: 'Disember'
      }
    }));

    return true;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('auth');
    setErrorMsg('');
    setSuccessMsg('');
  };

  // Cash Flow Handler
  const handleAddTransaction = (newTx: {
    type: TransactionType;
    amount: number;
    description: string;
    date: string;
    category: string;
  }) => {
    if (!currentUser) return;
    const tx: Transaction = {
      id: Date.now(),
      ...newTx,
    };
    setAllTransactions(prev => ({
      ...prev,
      [currentUser.id]: [tx, ...(prev[currentUser.id] || [])],
    }));
  };

  const handleDeleteTransaction = (id: number) => {
    if (!currentUser) return;
    triggerConfirmation(
      "Padam Transaksi?",
      "Adakah anda pasti mahu memadam rekod transaksi ini? Tindakan ini tidak boleh diundurkan.",
      () => {
        const userList = allTransactions[currentUser.id] || [];
        setAllTransactions(prev => ({
          ...prev,
          [currentUser.id]: userList.filter(t => t.id !== id),
        }));
      }
    );
  };

  // Debts Handler
  const handleAddDebt = (newDebt: {
    name: string;
    amount: number;
    type: DebtType;
    date: string;
    notes: string;
  }) => {
    if (!currentUser) return;
    const debt: Debt = {
      id: Date.now(),
      ...newDebt,
      status: 'belum_selesai',
    };
    setAllDebts(prev => ({
      ...prev,
      [currentUser.id]: [debt, ...(prev[currentUser.id] || [])],
    }));
  };

  const handleMarkDebtAsPaid = (debt: Debt) => {
    if (!currentUser) return;
    triggerConfirmation(
      "Selesaikan Hutang?",
      `Adakah anda mahu menandakan hutang daripada "${debt.name}" bernilai ${formatRM(debt.amount, settings.currencySymbol)} sebagai selesai?`,
      () => {
        triggerConfirmation(
          "Masukkan ke Aliran Tunai?",
          `Adakah anda ingin sistem mencatatkan bayaran ini secara automatik ke dalam rekod Aliran Tunai anda sebagai ${debt.type === 'receivable' ? 'Pendapatan' : 'Perbelanjaan'}?`,
          () => {
            const autoTransaction: Transaction = {
              id: Date.now(),
              type: debt.type === 'receivable' ? 'pendapatan' : 'perbelanjaan',
              amount: debt.amount,
              description: `[Bayaran Hutang] ${debt.name} - ${debt.notes || 'Penyelesaian'}`,
              date: new Date().toISOString().split('T')[0],
              category: debt.type === 'receivable' ? 'Jualan' : 'Lain-lain',
            };

            setAllTransactions(prev => ({
              ...prev,
              [currentUser.id]: [autoTransaction, ...(prev[currentUser.id] || [])],
            }));

            // Mark debt as Paid
            const list = allDebts[currentUser.id] || [];
            setAllDebts(prev => ({
              ...prev,
              [currentUser.id]: list.map(d => d.id === debt.id ? { ...d, status: 'selesai' } : d),
            }));
          },
          "Ya, Rekod Aliran Tunai",
          "Hanya Tanda Selesai",
          () => {
            // Cancel callback: Only mark as Paid, without creating automatic transactions!
            const list = allDebts[currentUser.id] || [];
            setAllDebts(prev => ({
              ...prev,
              [currentUser.id]: list.map(d => d.id === debt.id ? { ...d, status: 'selesai' } : d),
            }));
          }
        );
      },
      "Ya, Selesaikan"
    );
  };

  const handleMarkDebtAsUnpaid = (debt: Debt) => {
    if (!currentUser) return;
    triggerConfirmation(
      "Ubah Status Hutang Belum Bayar?",
      `Adakah anda mahu menandakan semula hutang daripada "${debt.name}" bernilai ${formatRM(debt.amount, settings.currencySymbol)} sebagai belum selesai (belum bayar)?`,
      () => {
        const list = allDebts[currentUser.id] || [];
        setAllDebts(prev => ({
          ...prev,
          [currentUser.id]: list.map(d => d.id === debt.id ? { ...d, status: 'belum_selesai' } : d),
        }));
      },
      "Ya, Set Belum Selesai"
    );
  };

  const handleDeleteDebt = (id: number) => {
    if (!currentUser) return;
    triggerConfirmation(
      "Padam Rekod Hutang?",
      "Adakah anda pasti untuk memadam terus rekod hutang ini dari sistem?",
      () => {
        const list = allDebts[currentUser.id] || [];
        setAllDebts(prev => ({
          ...prev,
          [currentUser.id]: list.filter(d => d.id !== id),
        }));
      }
    );
  };

  // Inventory Stocks logic
  const handleAddInventoryItem = (newProduct: {
    name: string;
    sku: string;
    stock: number;
    minStock: number;
    costPrice: number;
    sellingPrice: number;
    category: string;
  }) => {
    if (!currentUser) return;
    const item: InventoryItem = {
      id: Date.now(),
      ...newProduct,
    };
    setAllInventory(prev => ({
      ...prev,
      [currentUser.id]: [item, ...(prev[currentUser.id] || [])],
    }));
  };

  const handleAdjustStock = (itemId: number, delta: number) => {
    if (!currentUser) return;
    const list = allInventory[currentUser.id] || [];
    setAllInventory(prev => ({
      ...prev,
      [currentUser.id]: list.map(i => {
        if (i.id === itemId) {
          const finalStock = i.stock + delta;
          return { ...i, stock: finalStock < 0 ? 0 : finalStock };
        }
        return i;
      }),
    }));
  };

  const handleQuickSell = (item: InventoryItem) => {
    if (!currentUser || item.stock <= 0) return;
    triggerConfirmation(
      "Jualan Pintas Inventori",
      `Adakah anda ingin menjual 1 unit "${item.name}" pada harga ${formatRM(item.sellingPrice, settings.currencySymbol)}? Sistem akan mengurangkan stok sebanyak 1 unit dan merekod jualan di Aliran Tunai secara automatik.`,
      () => {
        const list = allInventory[currentUser.id] || [];
        setAllInventory(prev => ({
          ...prev,
          [currentUser.id]: list.map(i => i.id === item.id ? { ...i, stock: i.stock - 1 } : i),
        }));

        const saleTransaction: Transaction = {
          id: Date.now(),
          type: 'pendapatan',
          amount: item.sellingPrice,
          description: `[Jualan Inventori] 1x ${item.name} (${item.sku})`,
          date: new Date().toISOString().split('T')[0],
          category: 'Jualan',
        };

        setAllTransactions(prev => ({
          ...prev,
          [currentUser.id]: [saleTransaction, ...(prev[currentUser.id] || [])],
        }));
      },
      "Ya, Jual 1 Unit"
    );
  };

  const handleQuickRestock = (item: InventoryItem) => {
    if (!currentUser) return;
    triggerConfirmation(
      "Pembelian / Tambah Stok Pintas",
      `Adakah anda ingin memesan/restock 10 unit "${item.name}" dengan harga modal kos ${formatRM(item.costPrice * 10, settings.currencySymbol)}? Sistem akan menambah 10 unit ke dalam stok dan mencatatkan perbelanjaan di Aliran Tunai.`,
      () => {
        const list = allInventory[currentUser.id] || [];
        setAllInventory(prev => ({
          ...prev,
          [currentUser.id]: list.map(i => i.id === item.id ? { ...i, stock: i.stock + 10 } : i),
        }));

        const restockTx: Transaction = {
          id: Date.now(),
          type: 'perbelanjaan',
          amount: item.costPrice * 10,
          description: `[Restock Inventori] 10x ${item.name} (${item.sku})`,
          date: new Date().toISOString().split('T')[0],
          category: 'Stok/Bahan Mentah',
        };

        setAllTransactions(prev => ({
          ...prev,
          [currentUser.id]: [restockTx, ...(prev[currentUser.id] || [])],
        }));
      },
      "Ya, Tambah 10 Unit"
    );
  };

  const handleDeleteInventoryItem = (id: number) => {
    if (!currentUser) return;
    triggerConfirmation(
      "Padam Item Inventori?",
      "Adakah anda pasti mahu memadam terus barangan ini daripada rekod inventori anda?",
      () => {
        const list = allInventory[currentUser.id] || [];
        setAllInventory(prev => ({
          ...prev,
          [currentUser.id]: list.filter(i => i.id !== id),
        }));
      }
    );
  };

  // Fixed Assets Logic
  const handleAddAsset = (newAsset: {
    name: string;
    purchaseDate: string;
    costPrice: number;
    depreciationRate: number;
    category: string;
  }) => {
    if (!currentUser) return;
    const item: Asset = {
      id: Date.now(),
      ...newAsset,
    };
    setAllAssets(prev => ({
      ...prev,
      [currentUser.id]: [item, ...(prev[currentUser.id] || [])],
    }));
  };

  const handleRecordDepreciation = (asset: Asset) => {
    if (!currentUser) return;
    const { annualDepreciation } = calculateAssetDepreciation(asset);
    triggerConfirmation(
      "Rekod Belanja Susut Nilai?",
      `Adakah anda mahu merekodkan belanja susut nilai tahunan sebanyak ${formatRM(annualDepreciation, settings.currencySymbol)} bagi "${asset.name}" ke dalam Aliran Tunai perniagaan? (Ini sebagai belanja operasi bukan tunai).`,
      () => {
        const depTx: Transaction = {
          id: Date.now(),
          type: 'perbelanjaan',
          amount: annualDepreciation,
          description: `[Susut Nilai] Perbelanjaan Tahunan - ${asset.name}`,
          date: new Date().toISOString().split('T')[0],
          category: 'Susut Nilai Aset',
        };
        setAllTransactions(prev => ({
          ...prev,
          [currentUser.id]: [depTx, ...(prev[currentUser.id] || [])],
        }));
      },
      "Ya, Rekod Belanja"
    );
  };

  const handleDeleteAsset = (id: number) => {
    if (!currentUser) return;
    triggerConfirmation(
      "Hapus Rekod Aset?",
      "Adakah anda pasti mahu memadam rekod aset tetap ini? Susut nilai terkumpul berkaitan juga akan dikeluarkan daripada senarai pelaporan.",
      () => {
        const list = allAssets[currentUser.id] || [];
        setAllAssets(prev => ({
          ...prev,
          [currentUser.id]: list.filter(a => a.id !== id),
        }));
      }
    );
  };

  // Savings & Investments Logic
  const handleAddSavings = (newRecord: {
    type: SavingsType;
    name: string;
    amount: number;
    target: number | null;
    returnRate: number | null;
    notes: string;
  }) => {
    if (!currentUser) return;
    const item: SavingsInvestment = {
      id: Date.now(),
      ...newRecord,
    };
    setAllSavingsInvestments(prev => ({
      ...prev,
      [currentUser.id]: [item, ...(prev[currentUser.id] || [])],
    }));
  };

  const handleAdjustSavingsAmount = (
    item: SavingsInvestment,
    adjustAmount: number,
    adjustType: 'deposit' | 'withdraw'
  ) => {
    if (!currentUser) return;
    let finalAmount = item.amount;
    if (adjustType === 'deposit') {
      finalAmount += adjustAmount;
    } else {
      if (adjustAmount > finalAmount) {
        setErrorMsg('Had pengeluaran melebihi baki dana semasa.');
        setTimeout(() => setErrorMsg(''), 3000);
        return;
      }
      finalAmount -= adjustAmount;
    }

    const actionText = adjustType === 'deposit' ? 'Simpan Dana / Labur' : 'Keluarkan Dana';
    const cashflowType: TransactionType = adjustType === 'deposit' ? 'perbelanjaan' : 'pendapatan';

    triggerConfirmation(
      `${actionText} ${formatRM(adjustAmount, settings.currencySymbol)}?`,
      `Adakah anda pasti mahu mengemas kini rekod "${item.name}" sebanyak ${formatRM(adjustAmount, settings.currencySymbol)}?`,
      () => {
        // Sync saving balance
        const list = allSavingsInvestments[currentUser.id] || [];
        setAllSavingsInvestments(prev => ({
          ...prev,
          [currentUser.id]: list.map(s => s.id === item.id ? { ...s, amount: finalAmount } : s),
        }));

        if (settings.enableAutoCashflow) {
          triggerConfirmation(
            "Selaraskan Aliran Tunai?",
            `Adakah anda mahu merekodkan transaksi ini secara automatik dalam Aliran Tunai perniagaan sebagai [${cashflowType === 'perbelanjaan' ? 'Perbelanjaan Pemindahan' : 'Pendapatan Aliran Tunai'}]?`,
            () => {
              const transferTx: Transaction = {
                id: Date.now(),
                type: cashflowType,
                amount: adjustAmount,
                description: `[Pemindahan Dana] ${adjustType === 'deposit' ? 'Simpanan Ke' : 'Pengeluaran Dari'} ${item.name}`,
                date: new Date().toISOString().split('T')[0],
                category: cashflowType === 'perbelanjaan' ? 'Simpanan/Pelaburan' : 'Dividen & Pelaburan',
              };
              setAllTransactions(prev => ({
                ...prev,
                [currentUser.id]: [transferTx, ...(prev[currentUser.id] || [])],
              }));
            },
            "Ya, Catat Aliran Tunai",
            "Hanya Kemaskini Baki"
          );
        }
      }
    );
  };

  const handleRecordInvestmentDividend = (item: SavingsInvestment) => {
    if (!currentUser || !item.returnRate) return;
    const estimatedDividend = item.amount * (item.returnRate / 100);
    triggerConfirmation(
      "Rekod Pendapatan Dividen?",
      `Adakah anda ingin merekodkan anggaran dividen tahunan sebanyak ${formatRM(estimatedDividend, settings.currencySymbol)} bagi "${item.name}" terus sebagai Pendapatan Aliran Tunai perniagaan?`,
      () => {
        const divTx: Transaction = {
          id: Date.now(),
          type: 'pendapatan',
          amount: estimatedDividend,
          description: `[Dividen Pelaburan] Hasil Tahunan - ${item.name}`,
          date: new Date().toISOString().split('T')[0],
          category: 'Dividen & Pelaburan',
        };
        setAllTransactions(prev => ({
          ...prev,
          [currentUser.id]: [divTx, ...(prev[currentUser.id] || [])],
        }));
      },
      "Ya, Rekod Pendapatan"
    );
  };

  const handleDeleteSavings = (id: number) => {
    if (!currentUser) return;
    triggerConfirmation(
      "Padam Rekod Tabung?",
      "Adakah anda pasti mahu memadam rekod simpanan/pelaburan ini? Rekod baki dana di dalam tabung ini akan dihapuskan daripada sistem.",
      () => {
        const list = allSavingsInvestments[currentUser.id] || [];
        setAllSavingsInvestments(prev => ({
          ...prev,
          [currentUser.id]: list.filter(l => l.id !== id),
        }));
      }
    );
  };

  // Settings Handlers
  const handleSaveProfile = (profile: { businessName: string; businessType: string; email: string; }) => {
    if (!currentUser) return;
    const updatedUsers = users.map(u => {
      if (u.id === currentUser.id) {
        return {
          ...u,
          businessName: profile.businessName,
          businessType: profile.businessType,
          email: profile.email,
        };
      }
      return u;
    });

    setUsers(updatedUsers);
    setCurrentUser(prev => prev ? {
      ...prev,
      businessName: profile.businessName,
      businessType: profile.businessType,
      email: profile.email,
    } : null);
  };

  const handleSaveSettings = (configuredSettings: {
    currencySymbol: string;
    taxRate: number;
    minStockAlert: number;
    enableAutoCashflow: boolean;
    financialYearEnd: string;
  }) => {
    if (!currentUser) return;
    setAllSettings(prev => ({
      ...prev,
      [currentUser.id]: configuredSettings,
    }));
  };

  const handleChangePassword = (currentPass: string, newPass: string) => {
    if (!currentUser) return 'Akses dinafikan.';
    if (currentUser.password !== currentPass) {
      return 'Kata laluan semasa anda salah.';
    }

    setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, password: newPass } : u));
    setCurrentUser(prev => prev ? { ...prev, password: newPass } : null);
    return true;
  };

  const handleResetData = (type: 'cashflow' | 'debts' | 'inventory' | 'assets' | 'everything') => {
    if (!currentUser) return;
    let text = '';
    let clearOperation = () => {};

    switch(type) {
      case 'cashflow':
        text = "padam semua rekod Aliran Tunai perniagaan";
        clearOperation = () => setAllTransactions(prev => ({ ...prev, [currentUser.id]: [] }));
        break;
      case 'debts':
        text = "padam semua rekod Buku Hutang, pemiutang, dan piutang";
        clearOperation = () => setAllDebts(prev => ({ ...prev, [currentUser.id]: [] }));
        break;
      case 'inventory':
        text = "padam semua rekod Inventori kedai dan produk berdaftar";
        clearOperation = () => setAllInventory(prev => ({ ...prev, [currentUser.id]: [] }));
        break;
      case 'assets':
        text = "padam semua pendaftaran Aset Tetap dan rekod susut nilai";
        clearOperation = () => setAllAssets(prev => ({ ...prev, [currentUser.id]: [] }));
        break;
      case 'everything':
        text = "MENYINGKIRKAN SEMUA DATA termasuk Aliran Tunai, Buku Hutang, Stok, Aset, Simpanan, dan Pelaburan. Tindakan ini merosakkan data secara kekal!";
        clearOperation = () => {
          setAllTransactions(prev => ({ ...prev, [currentUser.id]: [] }));
          setAllDebts(prev => ({ ...prev, [currentUser.id]: [] }));
          setAllInventory(prev => ({ ...prev, [currentUser.id]: [] }));
          setAllAssets(prev => ({ ...prev, [currentUser.id]: [] }));
          setAllSavingsInvestments(prev => ({ ...prev, [currentUser.id]: [] }));
        };
        break;
    }

    triggerConfirmation(
      "Zon Bahaya: Set Semula Data?",
      `Adakah anda benar-benar pasti untuk ${text}? Tindakan ini mutlak dan tidak boleh ditarik balik.`,
      () => {
        clearOperation();
        setSuccessMsg('Data berjaya diset semula kepada asal!');
        setTimeout(() => setSuccessMsg(''), 3000);
      }
    );
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-slate-900 font-sans flex flex-col justify-between">
      <div>
        {/* Custom Confirmation Modal */}
        <ConfirmationModal 
          isOpen={modalOpen}
          title={modalTitle}
          message={modalMessage}
          confirmText={modalConfirmText}
          cancelText={modalCancelText}
          onConfirm={() => {
            setModalOpen(false);
            modalOnConfirm();
          }}
          onCancel={() => {
            setModalOpen(false);
            if (modalOnCancel) {
              modalOnCancel();
            }
          }}
        />

        {/* View Router */}
        {view === 'auth' ? (
          <AuthView 
            onLogin={handleLogin}
            onRegister={handleRegister}
            errorMsg={errorMsg}
            setErrorMsg={setErrorMsg}
            successMsg={successMsg}
            setSuccessMsg={setSuccessMsg}
          />
        ) : (
          currentUser && (
            <div className="min-h-screen bg-[#f8f9fa] text-slate-900 font-sans pb-12 animate-in fade-in duration-200">
              
              {/* Syarikat Header (Modern Bento minimal layout) */}
              <header className="bg-white border-b border-slate-200 py-4 px-4 mb-8 print:hidden shadow-sm">
                <div className="max-w-6xl mx-auto flex items-center justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 bg-indigo-650 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-indigo-150 relative overflow-hidden">
                      <span className="relative z-10">B</span>
                      <div className="absolute -bottom-3 -right-3 w-8 h-8 bg-white/20 rounded-full"></div>
                    </div>
                    <div>
                      <h1 className="text-xl font-bold tracking-tight text-slate-800 font-display">BukuKira Peniaga</h1>
                      <div className="flex items-center gap-2 text-slate-500 text-xs mt-0.5 font-semibold">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                        <span>{currentUser.businessName}</span>
                        <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg text-[9px] font-black tracking-wider uppercase">
                          {currentUser.businessType}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right hidden md:block bg-slate-50/80 border border-slate-200/50 px-3 py-1.5 rounded-2xl">
                      <p className="text-[9px] uppercase font-bold text-slate-400 tracking-widest leading-none mb-0.5">Pentadbir</p>
                      <p className="text-xs font-semibold text-slate-600 font-mono">{currentUser.email}</p>
                    </div>
                    <button 
                      onClick={handleLogout}
                      className="px-4 py-2 bg-slate-900 hover:bg-rose-600 hover:text-white text-white rounded-2xl font-bold text-xs transition-all flex items-center gap-2 cursor-pointer shadow-sm border border-slate-800"
                      title="Log keluar"
                    >
                      <LogOut className="w-4 h-4" />
                      <span className="hidden sm:inline">Log Keluar</span>
                    </button>
                  </div>
                </div>
              </header>

              <main className="max-w-6xl mx-auto px-4 mt-8">
                
                {/* Financial KPI Widgets */}
                <KpiSummary 
                  totalPendapatan={summary.totalPendapatan}
                  totalPerbelanjaan={summary.totalPerbelanjaan}
                  untungBersih={summary.untungBersih}
                  totalSavings={summary.totalSavings}
                  totalInvestments={summary.totalInvestments}
                  currencySymbol={settings.currencySymbol}
                  formatRM={formatRM}
                />

                {/* Tab controls - Pill styled Bento Selection */}
                <div className="bg-white border border-slate-200/80 p-1.5 rounded-3xl mb-8 flex gap-1.5 overflow-x-auto pb-1.5 sm:pb-1.5 font-medium print:hidden shadow-sm no-scrollbar">
                  <button
                    onClick={() => setActiveTab('aliran_tunai')}
                    className={`cursor-pointer py-2.5 px-4 sm:px-6 text-xs font-bold rounded-2xl flex items-center gap-2 transition-all whitespace-nowrap ${
                      activeTab === 'aliran_tunai' 
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200/40' 
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <Activity className="w-4 h-4" />
                    Aliran Tunai
                  </button>
                  <button
                    onClick={() => setActiveTab('buku_hutang')}
                    className={`cursor-pointer py-2.5 px-4 sm:px-6 text-xs font-bold rounded-2xl flex items-center gap-2 transition-all relative whitespace-nowrap ${
                      activeTab === 'buku_hutang' 
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200/40' 
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    Buku Hutang
                    {(summary.orangHutangKita > 0 || summary.kitaHutangOrang > 0) && (
                      <span className="w-2 h-2 bg-rose-500 rounded-full animate-pulse absolute top-2.5 right-2.5"></span>
                    )}
                  </button>
                  <button
                    onClick={() => setActiveTab('inventori')}
                    className={`cursor-pointer py-2.5 px-4 sm:px-6 text-xs font-bold rounded-2xl flex items-center gap-2 transition-all relative whitespace-nowrap ${
                      activeTab === 'inventori' 
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200/40' 
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <Package className="w-4 h-4" />
                    Inventori & Stok
                    {summary.lowStockCount > 0 && (
                      <span className="bg-rose-500 text-white text-[9px] px-1.5 py-0.2 rounded-md font-black animate-bounce ml-1 shrink-0">
                        {summary.lowStockCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => setActiveTab('aset_susutnilai')}
                    className={`cursor-pointer py-2.5 px-4 sm:px-6 text-xs font-bold rounded-2xl flex items-center gap-2 transition-all relative whitespace-nowrap ${
                      activeTab === 'aset_susutnilai' 
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200/40' 
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <Layers className="w-4 h-4" />
                    Aset & Susut Nilai
                  </button>
                  <button
                    onClick={() => setActiveTab('simpanan_pelaburan')}
                    className={`cursor-pointer py-2.5 px-4 sm:px-6 text-xs font-bold rounded-2xl flex items-center gap-2 transition-all relative whitespace-nowrap ${
                      activeTab === 'simpanan_pelaburan' 
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200/40' 
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <PiggyBank className="w-4 h-4" />
                    Simpanan & Pelaburan
                  </button>
                  <button
                    onClick={() => setActiveTab('laporan')}
                    className={`cursor-pointer py-2.5 px-4 sm:px-6 text-xs font-bold rounded-2xl flex items-center gap-2 transition-all relative whitespace-nowrap ${
                      activeTab === 'laporan' 
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200/40' 
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <BarChart3 className="w-4 h-4" />
                    Laporan & Analitis
                  </button>
                  <button
                    onClick={() => setActiveTab('tetapan')}
                    className={`cursor-pointer py-2.5 px-4 sm:px-6 text-xs font-bold rounded-2xl flex items-center gap-2 transition-all relative whitespace-nowrap ${
                      activeTab === 'tetapan' 
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200/40' 
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <SettingsIcon className="w-4 h-4" />
                    Tetapan
                  </button>
                </div>

                {/* Sub Tab Routing content */}
                {activeTab === 'aliran_tunai' && (
                  <AliranTunaiTab 
                    transactions={transactions}
                    currencySymbol={settings.currencySymbol}
                    formatRM={formatRM}
                    onAddTransaction={handleAddTransaction}
                    onDeleteTransaction={handleDeleteTransaction}
                  />
                )}

                {activeTab === 'buku_hutang' && (
                  <BukuHutangTab 
                    debts={debts}
                    currencySymbol={settings.currencySymbol}
                    formatRM={formatRM}
                    onAddDebt={handleAddDebt}
                    onMarkDebtAsPaid={handleMarkDebtAsPaid}
                    onMarkDebtAsUnpaid={handleMarkDebtAsUnpaid}
                    onDeleteDebt={handleDeleteDebt}
                  />
                )}

                {activeTab === 'inventori' && (
                  <InventoriTab 
                    inventory={inventory}
                    globalMinStock={settings.minStockAlert}
                    currencySymbol={settings.currencySymbol}
                    formatRM={formatRM}
                    onAddInventoryItem={handleAddInventoryItem}
                    onAdjustStock={handleAdjustStock}
                    onQuickSell={handleQuickSell}
                    onQuickRestock={handleQuickRestock}
                    onDeleteInventoryItem={handleDeleteInventoryItem}
                  />
                )}

                {activeTab === 'aset_susutnilai' && (
                  <AsetTab 
                    assets={assets}
                    currencySymbol={settings.currencySymbol}
                    formatRM={formatRM}
                    calculateAssetDepreciation={calculateAssetDepreciation}
                    onAddAsset={handleAddAsset}
                    onRecordDepreciation={handleRecordDepreciation}
                    onDeleteAsset={handleDeleteAsset}
                  />
                )}

                {activeTab === 'simpanan_pelaburan' && (
                  <SimpananTab 
                    savingsInvestments={savingsInvestments}
                    currencySymbol={settings.currencySymbol}
                    formatRM={formatRM}
                    onAddSavings={handleAddSavings}
                    onAdjustSavingsAmount={handleAdjustSavingsAmount}
                    onRecordInvestmentDividend={handleRecordInvestmentDividend}
                    onDeleteSavings={handleDeleteSavings}
                  />
                )}

                {activeTab === 'laporan' && (
                  <LaporanTab 
                    currentUser={currentUser!}
                    transactions={transactions}
                    inventory={inventory}
                    currencySymbol={settings.currencySymbol}
                    totalAssetBookValue={summary.totalAssetBookValue}
                    totalSavings={summary.totalSavings}
                    totalInvestments={summary.totalInvestments}
                    orangHutangKita={summary.orangHutangKita}
                    kitaHutangOrang={summary.kitaHutangOrang}
                    totalInventoryValue={summary.totalInventoryValue}
                    untungBersih={summary.untungBersih}
                    totalPendapatan={summary.totalPendapatan}
                    totalPerbelanjaan={summary.totalPerbelanjaan}
                    lowStockCount={summary.lowStockCount}
                    formatRM={formatRM}
                    assets={assets}
                    debts={debts}
                    savingsInvestments={savingsInvestments}
                    calculateAssetDepreciation={calculateAssetDepreciation}
                  />
                )}

                {activeTab === 'tetapan' && (
                  <TetapanTab 
                    currentUser={currentUser}
                    settings={settings}
                    onSaveProfile={handleSaveProfile}
                    onSaveSettings={handleSaveSettings}
                    onChangePassword={handleChangePassword}
                    onResetData={handleResetData}
                  />
                )}

              </main>
            </div>
          )
        )}

      </div>

      {/* Footer */}
      <footer className="text-center py-6 text-xs text-slate-400 border-t border-slate-150 bg-white/50 backdrop-blur-sm print:hidden">
        <p>© 2026 BukuKira Peniaga. Hak Cipta Terpelihara.</p>
      </footer>
    </div>
  );
}
