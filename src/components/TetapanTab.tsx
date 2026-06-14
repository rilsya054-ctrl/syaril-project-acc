import React, { useState } from 'react';
import { 
  User, 
  Lock, 
  Settings as SettingsIcon, 
  Sliders, 
  Percent, 
  Package, 
  Calendar, 
  ShieldAlert, 
  RotateCcw 
} from 'lucide-react';
import { User as UserType, Settings as SettingsType } from '../types';

interface TetapanTabProps {
  currentUser: UserType;
  settings: SettingsType;
  onSaveProfile: (profile: { businessName: string; businessType: string; email: string; }) => void;
  onSaveSettings: (settings: {
    currencySymbol: string;
    taxRate: number;
    minStockAlert: number;
    enableAutoCashflow: boolean;
    financialYearEnd: string;
  }) => void;
  onChangePassword: (currentPass: string, newPass: string) => string | boolean;
  onResetData: (type: 'cashflow' | 'debts' | 'inventory' | 'assets' | 'everything') => void;
}

export default function TetapanTab({
  currentUser,
  settings,
  onSaveProfile,
  onSaveSettings,
  onChangePassword,
  onResetData,
}: TetapanTabProps) {
  
  // Profile Form States
  const [profileForm, setProfileForm] = useState({
    businessName: currentUser.businessName,
    businessType: currentUser.businessType,
    email: currentUser.email,
  });

  // System Settings Form States
  const [settingsForm, setSettingsForm] = useState({
    currencySymbol: settings.currencySymbol,
    taxRate: String(settings.taxRate),
    minStockAlert: String(settings.minStockAlert),
    enableAutoCashflow: settings.enableAutoCashflow,
    financialYearEnd: settings.financialYearEnd,
  });

  // Password Change Form States
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });

  const [localError, setLocalError] = useState('');
  const [localSuccess, setLocalSuccess] = useState('');

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileForm.businessName.trim() || !profileForm.email.trim()) return;
    onSaveProfile({
      businessName: profileForm.businessName.trim(),
      businessType: profileForm.businessType,
      email: profileForm.email.trim(),
    });
    triggerFeedback('Profil berjaya disimpan!');
  };

  const handleSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tax = parseFloat(settingsForm.taxRate) || 0;
    const minAlert = parseInt(settingsForm.minStockAlert) || 5;

    onSaveSettings({
      currencySymbol: settingsForm.currencySymbol,
      taxRate: tax,
      minStockAlert: minAlert,
      enableAutoCashflow: settingsForm.enableAutoCashflow,
      financialYearEnd: settingsForm.financialYearEnd,
    });
    triggerFeedback('Konfigurasi sistem dikemaskini!');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setLocalSuccess('');

    if (passwordForm.newPassword.length < 6) {
      setLocalError('Kata laluan baharu mestilah sekurang-kurangnya 6 aksara.');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setLocalError('Pengesahan kata laluan baru tidak sepadan.');
      return;
    }

    const result = onChangePassword(passwordForm.currentPassword, passwordForm.newPassword);
    if (typeof result === 'string') {
      setLocalError(result);
    } else {
      setLocalSuccess('Kata laluan telah berjaya ditukar!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    }
  };

  const triggerFeedback = (msg: string) => {
    setLocalSuccess(msg);
    setTimeout(() => setLocalSuccess(''), 4000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 print:hidden animate-in fade-in duration-200">
      
      {/* Profil Perniagaan & Maklumat Pentadbir */}
      <div className="lg:col-span-1 space-y-6">
        
        {/* Feedback Alert */}
        {(localError || localSuccess) && (
          <div className="p-4 rounded-2xl border text-xs font-semibold">
            {localError && <p className="text-red-700 bg-red-50 border-red-200 p-2.5 rounded-xl">{localError}</p>}
            {localSuccess && <p className="text-green-700 bg-green-50 border-green-200 p-2.5 rounded-xl">{localSuccess}</p>}
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden">
          <div className="bg-slate-50/50 px-6 py-4.5 border-b border-slate-200/80 flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-600" />
            <h2 className="font-bold text-slate-700 uppercase tracking-widest text-xs">Profil Syarikat</h2>
          </div>
          
          <form onSubmit={handleProfileSubmit} className="p-6 space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Bisnes</label>
              <input
                type="text"
                required
                value={profileForm.businessName}
                onChange={(e) => setProfileForm({ ...profileForm, businessName: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-bold text-slate-700"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sektor / Industri</label>
              <select
                value={profileForm.businessType}
                onChange={(e) => setProfileForm({ ...profileForm, businessType: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-bold text-slate-655"
              >
                <option value="Makanan & Minuman">Makanan & Minuman</option>
                <option value="Peruncitan">Peruncitan / Kedai</option>
                <option value="Perkhidmatan">Perkhidmatan / Servis</option>
                <option value="E-Dagang & Online">E-Dagang & Online</option>
                <option value="Pertanian & Penternakan">Pertanian & Penternakan</option>
                <option value="Lain-lain">Lain-lain Industri</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Emel Pentadbir</label>
              <input
                type="email"
                required
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-bold text-slate-700"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-2xl shadow-md shadow-indigo-100/50 transition-all cursor-pointer uppercase tracking-wider"
            >
              Simpan Profil
            </button>
          </form>
        </div>

        {/* Tukar Kata Laluan */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden">
          <div className="bg-slate-50/50 px-6 py-4.5 border-b border-slate-200/80 flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-600" />
            <h2 className="font-bold text-slate-700 uppercase tracking-widest text-xs">Kata Laluan</h2>
          </div>
          
          <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kata Laluan Semasa</label>
              <input
                type="password"
                required
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-amber-50 focus:border-amber-500 outline-none transition-all text-xs font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kata Laluan Baru (Min 6)</label>
              <input
                type="password"
                required
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-amber-50 focus:border-amber-500 outline-none transition-all text-xs font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sahkan Kata Laluan Baru</label>
              <input
                type="password"
                required
                value={passwordForm.confirmNewPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmNewPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-amber-50 focus:border-amber-500 outline-none transition-all text-xs font-bold"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-2xl shadow-md shadow-amber-150 transition-all cursor-pointer uppercase tracking-wider"
            >
              Kemas Kini Kata Laluan
            </button>
          </form>
        </div>
      </div>

      {/* Tetapan Konfigurasi Sistem global */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/85 overflow-hidden">
          <div className="bg-slate-50/50 px-6 py-4.5 border-b border-slate-200/80 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-indigo-600 animate-pulse" />
            <h2 className="font-bold text-slate-700 uppercase tracking-widest text-xs">Konfigurasi Sistem</h2>
          </div>
          
          <form onSubmit={handleSettingsSubmit} className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                  <SettingsIcon className="w-3.5 h-3.5" /> Mata Wang Tempatan
                </label>
                <select
                  value={settingsForm.currencySymbol}
                  onChange={(e) => setSettingsForm({ ...settingsForm, currencySymbol: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-bold text-slate-655"
                >
                  <option value="RM">RM (Malaysia)</option>
                  <option value="$">$ (Dolar)</option>
                  <option value="Rp">Rp (Indonesia)</option>
                  <option value="B$">B$ (Brunei)</option>
                  <option value="S$">S$ (Singapura)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                  <Percent className="w-3.5 h-3.5" /> Anggaran Cukai Bisnes (SST %)
                </label>
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={settingsForm.taxRate}
                  onChange={(e) => setSettingsForm({ ...settingsForm, taxRate: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-bold text-slate-700 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                  <Package className="w-3.5 h-3.5" /> Had Amaran Stok Rendah Global
                </label>
                <input
                  type="number"
                  min="1"
                  value={settingsForm.minStockAlert}
                  onChange={(e) => setSettingsForm({ ...settingsForm, minStockAlert: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-bold text-slate-700 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                  <Calendar className="w-3.5 h-3.5" /> Bulan Akhir Tahun Kewangan
                </label>
                <select
                  value={settingsForm.financialYearEnd}
                  onChange={(e) => setSettingsForm({ ...settingsForm, financialYearEnd: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 outline-none transition-all text-xs font-bold text-slate-655"
                >
                  <option value="Mac">Mac</option>
                  <option value="Jun">Jun</option>
                  <option value="September">September</option>
                  <option value="Disember">Disember (Kalendar Standard)</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-150 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-700 block">Swayas Aliran Tunai Automatik</span>
                <span className="text-[10px] text-slate-400 font-semibold mt-0.5">Automatik merekod simpanan/pengeluaran ke aliran tunai perniagaan.</span>
              </div>
              <button
                type="button"
                onClick={() => setSettingsForm(prev => ({ ...prev, enableAutoCashflow: !prev.enableAutoCashflow }))}
                className={`w-12 h-6 rounded-full p-1 transition-all cursor-pointer ${settingsForm.enableAutoAutoCashflow || settingsForm.enableAutoCashflow ? 'bg-emerald-500 flex justify-end' : 'bg-slate-300 flex justify-start'}`}
              >
                <div className="w-4 h-4 bg-white rounded-full shadow"></div>
              </button>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-2xl shadow-md shadow-indigo-100 transition-all cursor-pointer uppercase tracking-wider"
            >
              Simpan Tetapan Sistem
            </button>
          </form>
        </div>

        {/* Zon Bahaya & Set Semula Laporan */}
        <div className="bg-white rounded-3xl shadow-sm border border-rose-200/85 overflow-hidden">
          <div className="bg-rose-50/50 px-6 py-4.5 border-b border-rose-200/80 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            <h2 className="font-bold text-rose-800 uppercase tracking-widest text-xs">Zon Bahaya (Danger Zone)</h2>
          </div>
          
          <div className="p-6 space-y-4">
            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Sila berhati-hati sebelum memadam atau mengeset semula mana-mana data sistem. Pemadaman ini tidak boleh dikembalikan semula.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => onResetData('cashflow')}
                className="py-2.5 px-3 border border-rose-250 border-rose-200 hover:bg-rose-50/50 text-rose-700 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" /> Set Semula Aliran Tunai
              </button>

              <button
                type="button"
                onClick={() => onResetData('debts')}
                className="py-2.5 px-3 border border-rose-250 border-rose-200 hover:bg-rose-50/50 text-rose-700 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" /> Padam Semua Buku Hutang
              </button>

              <button
                type="button"
                onClick={() => onResetData('inventory')}
                className="py-2.5 px-3 border border-rose-250 border-rose-200 hover:bg-rose-50/50 text-rose-700 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" /> Kosongkan Stok Inventori
              </button>

              <button
                type="button"
                onClick={() => onResetData('assets')}
                className="py-2.5 px-3 border border-rose-250 border-rose-200 hover:bg-rose-50/50 text-rose-700 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" /> Hapus Rekod Aset Tetap
              </button>
            </div>

            <div className="pt-4 border-t border-rose-150">
              <button
                type="button"
                onClick={() => onResetData('everything')}
                className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
              >
                <ShieldAlert className="w-4 h-4" /> SET SEMULA KESELURUHAN AKAUN
              </button>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
