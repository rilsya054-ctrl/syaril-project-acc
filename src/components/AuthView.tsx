import React, { useState } from 'react';
import { 
  Activity, 
  CheckCircle2, 
  AlertCircle, 
  Mail, 
  Lock, 
  ArrowRight, 
  Briefcase, 
  Tag, 
  ShieldCheck, 
  User 
} from 'lucide-react';

interface AuthViewProps {
  onLogin: (email: string, pass: string) => string | boolean;
  onRegister: (businessName: string, businessType: string, email: string, pass: string) => string | boolean;
  errorMsg: string;
  setErrorMsg: (msg: string) => void;
  successMsg: string;
  setSuccessMsg: (msg: string) => void;
}

export default function AuthView({
  onLogin,
  onRegister,
  errorMsg,
  setErrorMsg,
  successMsg,
  setSuccessMsg,
}: AuthViewProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  
  // Login Form States
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register Form States
  const [registerForm, setRegisterForm] = useState({
    businessName: '',
    businessType: 'Makanan & Minuman',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const res = onLogin(loginEmail, loginPassword);
    if (typeof res === 'string') {
      setErrorMsg(res);
    } else {
      setSuccessMsg('Log masuk berjaya! Membuka Papan Pemuka...');
      setTimeout(() => {
        setLoginEmail('');
        setLoginPassword('');
        setSuccessMsg('');
      }, 1200);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (
      !registerForm.businessName.trim() || 
      !registerForm.email.trim() || 
      !registerForm.password || 
      !registerForm.confirmPassword
    ) {
      setErrorMsg('Sila isi semua ruangan yang diperlukan.');
      return;
    }

    if (registerForm.password.length < 6) {
      setErrorMsg('Kata laluan mestilah sekurang-kurangnya 6 aksara.');
      return;
    }

    if (registerForm.password !== registerForm.confirmPassword) {
      setErrorMsg('Kata laluan dan pengesahan kata laluan tidak sepadan.');
      return;
    }

    const res = onRegister(
      registerForm.businessName.trim(),
      registerForm.businessType,
      registerForm.email.trim(),
      registerForm.password
    );

    if (typeof res === 'string') {
      setErrorMsg(res);
    } else {
      setSuccessMsg('Pendaftaran berjaya! Sila log masuk dengan emel anda.');
      setAuthMode('login');
      setLoginEmail(registerForm.email.trim());
      setRegisterForm({
        businessName: '',
        businessType: 'Makanan & Minuman',
        email: '',
        password: '',
        confirmPassword: ''
      });
    }
  };

  const changeMode = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setErrorMsg('');
    setSuccessMsg('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-800 font-sans">
      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        
        {/* Kolom Kiri: Branding & Info */}
        <div className="bg-blue-950 p-8 md:p-12 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-800/40 via-transparent to-transparent"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-8 animate-pulse">
              <Activity className="w-8 h-8 text-blue-400" />
              <span className="text-xl font-bold tracking-wider uppercase">BukuKira Peniaga</span>
            </div>
            
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight mb-4">
              Aliran Tunai, Buku Hutang, Stok & Aset di Satu Tempat.
            </h2>
            <p className="text-blue-200 text-sm md:text-base mb-8 font-medium">
              Pantau nilai aset perniagaan dan kirakan belanja susut nilai tahunan secara sistematik untuk peniaga pintar.
            </p>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-1 bg-blue-900/80 rounded-lg text-blue-300 mt-1 shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <p className="text-xs text-blue-100 font-medium">Rekod kewangan tersusun mengikut standard perakaunan mikro.</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-1 bg-blue-900/80 rounded-lg text-blue-300 mt-1 shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <p className="text-xs text-blue-100 font-medium">Kawalan stok inventori dengan amaran stok sifar & rendah.</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-1 bg-blue-900/80 rounded-lg text-blue-300 mt-1 shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <p className="text-xs text-blue-100 font-medium">Modul Aset & Susut Nilai premium bagi pendaftaran perkakasan operasi.</p>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-12 pt-6 border-t border-blue-900 text-xs text-blue-300/80 font-mono">
            Sistem BukuKira Peniaga v4.5 • Edisi Laporan Interaktif & Tetapan
          </div>
        </div>

        {/* Kolom Kanan: Borang Dinamik */}
        <div className="p-8 md:p-12 flex flex-col justify-center">
          
          {/* Tukar Tab */}
          <div className="flex bg-slate-100 p-1 rounded-xl mb-8">
            <button 
              onClick={() => changeMode('login')}
              type="button"
              className={`cursor-pointer flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${authMode === 'login' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Log Masuk
            </button>
            <button 
              onClick={() => changeMode('register')}
              type="button"
              className={`cursor-pointer flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${authMode === 'register' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Daftar Akaun
            </button>
          </div>

          {/* Status Mesej */}
          {errorMsg && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-750 rounded-r-lg text-xs font-semibold flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}
          {successMsg && (
            <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-750 rounded-r-lg text-xs font-semibold flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-green-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* FORM: LOG MASUK */}
          {authMode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div>
                <h3 className="text-2xl font-black text-slate-800 mb-1">Selamat Kembali</h3>
                <p className="text-slate-400 text-sm mb-6 font-semibold">Sila log masuk untuk mengakses sistem BukuKira anda.</p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                  <Mail className="w-4 h-4 text-slate-400" /> Emel Perniagaan
                </label>
                <input 
                  type="email" 
                  required
                  placeholder="contoh@gmail.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                  <Lock className="w-4 h-4 text-slate-400" /> Kata Laluan
                </label>
                <input 
                  type="password" 
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm font-medium"
                />
              </div>

              <button 
                type="submit" 
                className="cursor-pointer w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 mt-4"
              >
                <span>Masuk ke Akaun</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center mt-6">
                <p className="text-[11px] text-slate-400 font-semibold leading-relaxed">
                  Uji log masuk pantas dengan emel sedia ada:<br/>
                  <span className="font-extrabold text-slate-500">peniaga@example.com</span> / kata laluan: <span className="font-extrabold text-slate-500">password123</span>
                </p>
              </div>
            </form>
          ) : (
            /* FORM: PENDAFTARAN BARU */
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <h3 className="text-2xl font-black text-slate-800 mb-1">Daftar Bisnes Baru</h3>
                <p className="text-slate-400 text-xs mb-4 font-semibold">Mulakan pengurusan kewangan tersusun anda sekarang.</p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                  <Briefcase className="w-4 h-4 text-slate-400" /> Nama Perniagaan / Syarikat
                </label>
                <input 
                  type="text" 
                  required
                  placeholder="Cth: Kedai Runcit Ahmad"
                  value={registerForm.businessName}
                  onChange={(e) => setRegisterForm({...registerForm, businessName: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                  <Tag className="w-4 h-4 text-slate-400" /> Jenis Industri
                </label>
                <select 
                  value={registerForm.businessType}
                  onChange={(e) => setRegisterForm({...registerForm, businessType: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white focus:border-blue-500 outline-none transition-all text-sm font-medium"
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
                <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                  <Mail className="w-4 h-4 text-slate-400" /> Emel Pentadbir
                </label>
                <input 
                  type="email" 
                  required
                  placeholder="emel@syarikat.com"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({...registerForm, email: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                    <Lock className="w-4 h-4 text-slate-400" /> Kata Laluan
                  </label>
                  <input 
                    type="password" 
                    required
                    placeholder="Min 6 aksara"
                    value={registerForm.password}
                    onChange={(e) => setRegisterForm({...registerForm, password: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm font-medium"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                    <ShieldCheck className="w-4 h-4 text-slate-400" /> Sah Kata Laluan
                  </label>
                  <input 
                    type="password" 
                    required
                    placeholder="Taip semula"
                    value={registerForm.confirmPassword}
                    onChange={(e) => setRegisterForm({...registerForm, confirmPassword: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-550 focus:border-blue-550 outline-none transition-all text-sm font-medium"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="cursor-pointer w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 mt-4 text-sm"
              >
                <User className="w-4 h-4" />
                <span>Daftar Sekarang</span>
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
