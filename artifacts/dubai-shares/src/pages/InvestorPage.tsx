import { useState } from 'react';
import {
  TrendingUp, Wallet, LogOut, Eye, EyeOff, ArrowUpRight,
  Download, CheckCircle, AlertTriangle, RefreshCw, X, Info,
  ShieldCheck, History, BarChart2, MessageCircle, CreditCard, DollarSign, Phone,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useSettings } from '../context/SettingsContext';

interface Investor {
  id: number; name: string; username: string; capital: number; currency: string;
  dailyProfit: number; profitFee: number; totalProfit: number;
  status: 'active' | 'stopped'; startDate: string; country: string;
  phone: string; package: string; feePaid: boolean;
  withdrawalStatus: 'ready' | 'pending_fee' | 'restricted';
  investorBankName?: string; investorIBAN?: string; investorCryptoWallet?: string;
}

function buildChartData(inv: Investor) {
  const data = [];
  const start = new Date(inv.startDate);
  for (let i = 0; i < 30; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    data.push({ day: `${d.getDate()}/${d.getMonth() + 1}`, profit: inv.dailyProfit * (i + 1) });
  }
  return data;
}

const G = (domain: string) =>
  `https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://${domain}&size=256`;

const BANK_LOGO_URLS: Record<string, string> = {
  enbd:       G('emiratesnbd.com'),
  fab:        G('bankfab.com'),
  adcb:       G('adcb.com'),
  rajhi:      G('alrajhibank.com.sa'),
  snb:        G('alahli.com'),
  riyad:      G('riyadbank.com'),
  alinma:     G('alinma.com'),
  kfh:        G('kfh.com'),
  nbk:        G('nbk.com'),
  qnb:        G('qnb.com'),
  bankmuscat: G('bankmuscat.com'),
};

const WALLET_LOGO_URLS: Record<string, { src: string; badge?: string }> = {
  usdt_trc20: { src: G('tether.to'),   badge: 'TRC20' },
  usdt_bep20: { src: G('tether.to'),   badge: 'BEP20' },
  bnb:        { src: G('bnbchain.org') },
  bitcoin:    { src: G('bitcoin.org') },
};

function BankIcon({ id, size = 44 }: { id: string; size?: number }) {
  const src = BANK_LOGO_URLS[id];
  const radius = Math.round(size * 0.22);
  if (!src) {
    return (
      <div style={{ width: size, height: size, borderRadius: radius, background: '#1e3a5f', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.45 }}>
        🏦
      </div>
    );
  }
  return (
    <div style={{ width: size, height: size, borderRadius: radius, overflow: 'hidden', flexShrink: 0, background: '#fff' }}>
      <img
        src={src}
        alt={id}
        width={size}
        height={size}
        style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', padding: '4px' }}
        onError={(e) => {
          const t = e.currentTarget;
          t.style.display = 'none';
          const parent = t.parentElement;
          if (parent) {
            parent.style.background = '#1e3a5f';
            parent.style.display = 'flex';
            parent.style.alignItems = 'center';
            parent.style.justifyContent = 'center';
            parent.style.fontSize = `${size * 0.45}px`;
            parent.textContent = '🏦';
          }
        }}
      />
    </div>
  );
}

function WalletIcon({ id, size = 44 }: { id: string; size?: number }) {
  const data = WALLET_LOGO_URLS[id];
  const radius = Math.round(size * 0.22);
  if (!data) {
    return (
      <div style={{ width: size, height: size, borderRadius: radius, background: '#064e3b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.45 }}>
        💎
      </div>
    );
  }
  return (
    <div style={{ width: size, height: size, borderRadius: radius, overflow: 'hidden', flexShrink: 0, position: 'relative', background: '#fff' }}>
      <img
        src={data.src}
        alt={id}
        width={size}
        height={size}
        style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', padding: '4px' }}
        onError={(e) => {
          const t = e.currentTarget;
          t.style.display = 'none';
          const parent = t.parentElement;
          if (parent) {
            parent.style.background = '#064e3b';
            parent.style.display = 'flex';
            parent.style.alignItems = 'center';
            parent.style.justifyContent = 'center';
            parent.style.fontSize = `${size * 0.45}px`;
            parent.textContent = '💎';
          }
        }}
      />
      {data.badge && (
        <span style={{
          position: 'absolute', bottom: 2, right: 2,
          background: 'rgba(0,0,0,0.65)', color: '#fff',
          fontSize: Math.round(size * 0.18), fontWeight: 800,
          borderRadius: 3, padding: '0 3px', lineHeight: '1.5',
          fontFamily: 'sans-serif', letterSpacing: 0,
        }}>
          {data.badge}
        </span>
      )}
    </div>
  );
}

const BANKS = [
  { id: 'enbd',       nameAr: 'الإمارات دبي الوطني',    country: 'الإمارات', fields: ['fullName', 'iban', 'swift'] },
  { id: 'fab',        nameAr: 'بنك أبوظبي الأول FAB',    country: 'الإمارات', fields: ['fullName', 'iban', 'swift'] },
  { id: 'adcb',       nameAr: 'بنك أبوظبي التجاري',     country: 'الإمارات', fields: ['fullName', 'iban', 'swift'] },
  { id: 'rajhi',      nameAr: 'مصرف الراجحي',            country: 'السعودية', fields: ['fullName', 'iban'] },
  { id: 'snb',        nameAr: 'البنك الأهلي SNB',        country: 'السعودية', fields: ['fullName', 'iban'] },
  { id: 'riyad',      nameAr: 'بنك الرياض',              country: 'السعودية', fields: ['fullName', 'iban'] },
  { id: 'alinma',     nameAr: 'مصرف الإنماء',            country: 'السعودية', fields: ['fullName', 'iban'] },
  { id: 'kfh',        nameAr: 'بيت التمويل الكويتي KFH', country: 'الكويت',  fields: ['fullName', 'iban', 'swift'] },
  { id: 'nbk',        nameAr: 'بنك الكويت الوطني NBK',  country: 'الكويت',  fields: ['fullName', 'iban', 'swift'] },
  { id: 'qnb',        nameAr: 'بنك قطر الوطني QNB',     country: 'قطر',     fields: ['fullName', 'iban', 'swift'] },
  { id: 'bankmuscat', nameAr: 'بنك مسقط',               country: 'عُمان',   fields: ['fullName', 'iban', 'swift'] },
];

const WALLETS = [
  { id: 'usdt_trc20', nameAr: 'USDT شبكة TRC20',  network: 'TRC20' },
  { id: 'usdt_bep20', nameAr: 'USDT شبكة BEP20',  network: 'BEP20 / BSC' },
  { id: 'bnb',        nameAr: 'عملة BNB بينانس',   network: 'BNB Chain' },
  { id: 'bitcoin',    nameAr: 'بيتكوين BTC',        network: 'Bitcoin Network' },
];

function InvestorLogin({ onLogin }: { onLogin: (inv: Investor) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/investors/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (response.ok) { onLogin(await response.json()); }
      else { const err = await response.json(); setError(err.error || 'فشل تسجيل الدخول'); }
    } catch { setError('حدث خطأ في الاتصال بالخادم'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center px-4 relative overflow-hidden" dir="rtl">
      <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-600/10 rounded-full blur-[120px]" />
      <div className="bg-slate-900/40 backdrop-blur-xl rounded-[2rem] p-8 w-full max-w-md border border-slate-700/50 shadow-2xl z-10">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 text-4xl shadow-[0_10px_30px_rgba(16,185,129,0.3)] rotate-3">📈</div>
          <h1 className="text-white text-3xl font-black tracking-tight">منصة المستثمر</h1>
          <p className="text-slate-400 text-sm mt-2 font-medium">مركز الإمارات المالي العالمي — DIFC</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-slate-300 text-xs font-bold uppercase tracking-widest">هوية المستثمر</label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)}
              className="w-full bg-slate-800/50 text-white px-5 py-4 rounded-2xl border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-right placeholder:text-slate-600"
              placeholder="اسم المستخدم" />
          </div>
          <div className="space-y-2">
            <label className="text-slate-300 text-xs font-bold uppercase tracking-widest">كلمة المرور الآمنة</label>
            <div className="relative">
              <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                className="w-full bg-slate-800/50 text-white px-5 py-4 rounded-2xl border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-right pr-14 placeholder:text-slate-600"
                placeholder="••••••••" autoComplete="current-password" />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute left-4 top-4 text-slate-500 hover:text-white">
                {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-xl text-center flex items-center justify-center gap-2">
              <Info size={14} /> {error}
            </div>
          )}
          <button type="submit" disabled={loading}
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white py-4 rounded-2xl font-black text-lg shadow-lg transition-all disabled:opacity-50">
            {loading ? <RefreshCw className="animate-spin mx-auto" size={24} /> : 'دخول للمنصة'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function InvestorPage() {
  const { settings, convert } = useSettings();
  const [investor, setInvestor] = useState<Investor | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  // Withdrawal multi-step state
  type WStep = 'method' | 'amount' | 'bank_choice' | 'wallet_choice' | 'bank_form' | 'wallet_form' | 'confirm' | 'fee_rejection' | 'success';
  const [wStep, setWStep] = useState<WStep>('method');
  const [wMethod, setWMethod] = useState<'bank' | 'wallet'>('bank');
  // Bank sub-choice: 'admin_bank' = use admin-saved info, 'other_bank' = different bank
  const [bankChoice, setBankChoice] = useState<'admin_bank' | 'other_bank' | null>(null);
  const [walletChoice, setWalletChoice] = useState<'admin_wallet' | 'other_wallet' | null>(null);
  const [wSelected, setWSelected] = useState<typeof BANKS[0] | typeof WALLETS[0] | null>(null);
  // Amount selection
  const [amountType, setAmountType] = useState<'all' | 'custom'>('all');
  const [customAmount, setCustomAmount] = useState('');
  const [formData, setFormData] = useState({ fullName: '', iban: '', swift: '', walletAddress: '', notes: '' });
  const [sending, setSending] = useState(false);
  const [pdfMsg, setPdfMsg] = useState(false);

  const resetModal = () => {
    setShowWithdrawModal(false);
    setWStep('method');
    setWSelected(null);
    setBankChoice(null);
    setWalletChoice(null);
    setAmountType('all');
    setCustomAmount('');
    setFormData({ fullName: '', iban: '', swift: '', walletAddress: '', notes: '' });
  };

  const getWithdrawAmount = () => {
    if (!investor) return 0;
    if (amountType === 'all') return investor.totalProfit;
    const val = parseFloat(customAmount);
    return isNaN(val) || val <= 0 ? 0 : Math.min(val, investor.totalProfit);
  };

  const isBank = (item: typeof BANKS[0] | typeof WALLETS[0] | null): item is typeof BANKS[0] => {
    return !!item && 'country' in item;
  };

  const formValid = () => {
    if (!investor) return false;
    const amount = getWithdrawAmount();
    if (amount <= 0) return false;
    if (wMethod === 'bank') {
      if (bankChoice === 'admin_bank') return true;
      return !!(wSelected && formData.fullName.trim() && formData.iban.trim());
    } else {
      if (walletChoice === 'admin_wallet') return true;
      return !!(wSelected && formData.walletAddress.trim());
    }
  };

  const handleSubmitWithdraw = async () => {
    if (!investor) return;
    setSending(true);

    // Check if withdrawal is allowed
    if (!investor.feePaid && investor.withdrawalStatus !== 'ready') {
      setSending(false);
      setWStep('fee_rejection');
      return;
    }

    const amount = getWithdrawAmount();
    let detailsStr = '';
    let bankName = '';
    let iban = '';
    let walletAddr = '';

    if (wMethod === 'bank') {
      if (bankChoice === 'admin_bank') {
        bankName = investor.investorBankName || settings.adminBankDetails || '';
        iban = investor.investorIBAN || '';
        detailsStr = `${bankName} — IBAN: ${iban}`;
      } else {
        bankName = wSelected?.nameAr || '';
        iban = formData.iban;
        detailsStr = `${bankName} — ${formData.fullName} — IBAN: ${iban}`;
      }
    } else {
      if (walletChoice === 'admin_wallet') {
        const adminWallet = investor.investorCryptoWallet || settings.adminUsdtWallet || '';
        detailsStr = `محفظة مسجلة: ${adminWallet}`;
        walletAddr = adminWallet;
      } else {
        const walletItem = wSelected as (typeof WALLETS[0] | null);
        detailsStr = `${walletItem?.nameAr || ''} — ${formData.walletAddress}`;
        walletAddr = formData.walletAddress;
      }
    }

    try {
      await fetch('/api/withdraw', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          investorId: investor.id,
          investorName: investor.name,
          amount,
          currency: selectedCurrency,
          method: wMethod,
          details: detailsStr,
          bankName,
          iban,
          walletAddress: walletAddr,
          formData,
        })
      });
      setWStep('success');
    } catch {
      setWStep('fee_rejection');
    } finally {
      setSending(false);
    }
  };

  if (!investor) return <InvestorLogin onLogin={setInvestor} />;

  const chartData = buildChartData(investor);
  const daysElapsed = Math.floor((Date.now() - new Date(investor.startDate).getTime()) / 86400000);
  const progressPct = Math.min(100, Math.round((daysElapsed / 60) * 100));
  const totalProfit = investor.totalProfit;

  const currencies = [
    { code: 'USD', label: 'دولار أمريكي', flag: '🇺🇸' },
    { code: 'SAR', label: 'ريال سعودي', flag: '🇸🇦' },
    { code: 'AED', label: 'درهم إماراتي', flag: '🇦🇪' },
    { code: 'KWD', label: 'دينار كويتي', flag: '🇰🇼' },
    { code: 'QAR', label: 'ريال قطري', flag: '🇶🇦' },
  ];

  const hasAdminBank = !!(investor.investorBankName || investor.investorIBAN);
  const hasAdminWallet = !!(investor.investorCryptoWallet);

  return (
    <div className="min-h-screen bg-[#020617] text-white" dir="rtl">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-15%] left-[-10%] w-[60%] h-[60%] bg-blue-600/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-15%] right-[-10%] w-[60%] h-[60%] bg-emerald-600/5 rounded-full blur-[150px]" />
      </div>

      <header className="sticky top-0 z-[100] bg-slate-950/60 backdrop-blur-xl border-b border-white/5 px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-gradient-to-tr from-emerald-500 to-teal-600 rounded-[0.8rem] flex items-center justify-center shadow-lg text-xl">📈</div>
          <div className="hidden sm:block text-right">
            <h1 className="font-black text-sm text-white">DIFC DUBAI SHARES</h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Financial Center Portal</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-slate-400 font-bold mb-0.5">{investor.name}</p>
            <div className="flex items-center gap-1 justify-end">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[10px] text-emerald-500 font-bold">متصل الآن</span>
            </div>
          </div>
          <button onClick={() => setInvestor(null)} className="p-2.5 bg-white/5 hover:bg-red-500/10 border border-white/5 hover:border-red-500/20 text-slate-400 hover:text-red-500 rounded-xl transition-all">
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 md:p-8 relative z-10">

        {/* Investor Welcome Banner */}
        <div className="mb-6 bg-gradient-to-l from-emerald-500/10 to-transparent border border-emerald-500/20 rounded-2xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-emerald-400 text-xs font-bold">نشط</span>
          </div>
          <div className="text-right">
            <p className="text-slate-400 text-xs font-bold">مرحباً بك في منصتك</p>
            <h2 className="text-white text-xl font-black">{investor.name}</h2>
          </div>
        </div>

        {/* Balance card + currency */}
        <div className="flex flex-col md:flex-row gap-6 mb-8">
          <div className="flex-[2] bg-gradient-to-br from-slate-900 to-slate-950 rounded-[2.5rem] p-8 border border-white/5 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-10"><Wallet size={120} /></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <span className="bg-emerald-500/10 text-emerald-400 px-4 py-1.5 rounded-full text-xs font-black flex items-center gap-2"><ShieldCheck size={14} /> استثمار مؤمن</span>
                <p className="text-slate-400 text-xs font-bold">إجمالي الأرباح</p>
              </div>
              <div className="flex items-baseline gap-3 mb-2">
                <h2 className="text-5xl md:text-6xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
                  {convert(totalProfit, selectedCurrency)}
                </h2>
                <span className="text-xl font-bold text-slate-500 uppercase">{selectedCurrency}</span>
              </div>
              <div className="flex flex-wrap gap-4 mt-6">
                <button onClick={() => { setShowWithdrawModal(true); setWStep('method'); }}
                  className="bg-emerald-500 hover:bg-emerald-400 text-[#020617] px-8 py-3.5 rounded-2xl font-black transition-all flex items-center gap-2">
                  <ArrowUpRight size={20} /> طلب سحب الأرباح
                </button>
                <div className="relative">
                  <button onClick={() => { setPdfMsg(true); setTimeout(() => setPdfMsg(false), 4000); }}
                    className="bg-white/5 hover:bg-white/10 text-white px-8 py-3.5 rounded-2xl font-black transition-all flex items-center gap-2">
                    <Download size={18} /> كشف الحساب
                  </button>
                  {pdfMsg && (
                    <div className="absolute bottom-full mb-2 right-0 bg-red-500/90 text-white text-xs font-bold px-4 py-2 rounded-xl whitespace-nowrap shadow-xl">
                      ⚠️ تواصل مع الإدارة للحصول على الكشف
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="flex-1 bg-slate-900/40 backdrop-blur-md rounded-[2.5rem] p-6 border border-white/5 flex flex-col gap-2">
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">عرض بالعملة</p>
            {currencies.map(c => (
              <button key={c.code} onClick={() => setSelectedCurrency(c.code)}
                className={`flex items-center justify-between p-3 rounded-2xl transition-all border ${selectedCurrency === c.code ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-white/5 border-transparent text-slate-400 hover:bg-white/10'}`}>
                <div className="flex items-center gap-3"><span className="text-xl">{c.flag}</span><span className="text-sm font-bold">{c.label}</span></div>
                <span className="text-xs font-mono font-bold">{c.code}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'رأس المال', value: convert(investor.capital, selectedCurrency), icon: <Wallet size={20} />, color: 'text-blue-400' },
            { label: 'ربح يومي', value: convert(investor.dailyProfit, selectedCurrency), icon: <TrendingUp size={20} />, color: 'text-emerald-400' },
            { label: 'رسوم الإدارة', value: `${investor.profitFee}%`, icon: <History size={20} />, color: 'text-amber-400' },
            { label: 'التقدم', value: `${progressPct}%`, icon: <BarChart2 size={20} />, color: 'text-purple-400' },
          ].map((s, i) => (
            <div key={i} className="bg-slate-900/40 backdrop-blur-md border border-white/5 p-5 rounded-3xl">
              <div className={`mb-3 ${s.color}`}>{s.icon}</div>
              <p className="text-slate-500 text-[10px] font-bold mb-1">{s.label}</p>
              <span className="text-lg font-black">{s.value}</span>
            </div>
          ))}
        </div>

        {/* Chart */}
        <div className="bg-slate-900/40 backdrop-blur-md rounded-[2.5rem] p-8 border border-white/5 mb-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 px-4 py-2 rounded-2xl text-xs font-black"><ArrowUpRight size={14} /> +{progressPct}% محقق</div>
            <div className="text-right">
              <h3 className="text-xl font-black">نمو المحفظة</h3>
              <p className="text-slate-500 text-xs">الأرباح التراكمية</p>
            </div>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="day" stroke="#64748b" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '1rem', color: '#fff' }} />
                <Area type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#cg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Info + History */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900/40 backdrop-blur-md rounded-[2.5rem] p-6 border border-white/5">
            <h4 className="font-black text-sm mb-4 flex items-center gap-2"><ShieldCheck size={18} className="text-emerald-400" /> معلومات الحساب</h4>
            <div className="space-y-3">
              {[
                { label: 'تاريخ الاستثمار', value: investor.startDate },
                { label: 'الباقة', value: investor.package },
                { label: 'حالة الرسوم', value: investor.feePaid ? 'تم السداد ✅' : 'غير مسددة ⏳', color: investor.feePaid ? 'text-emerald-400' : 'text-amber-400' },
              ].map((d, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-2xl">
                  <span className={`text-sm font-black ${(d as { color?: string }).color || ''}`}>{d.value}</span>
                  <span className="text-slate-500 text-xs font-bold">{d.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-slate-900/40 backdrop-blur-md rounded-[2.5rem] p-6 border border-white/5">
            <h4 className="font-black text-sm mb-4 flex items-center gap-2"><History size={18} className="text-blue-400" /> آخر الأرباح</h4>
            <div className="space-y-3">
              {['اليوم', 'أمس', 'منذ يومين'].map((day, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500"><ArrowUpRight size={14} /></div>
                    <div className="text-right"><p className="text-xs font-bold">إيداع أرباح يومية</p><p className="text-[10px] text-slate-500">{day}</p></div>
                  </div>
                  <span className="text-sm font-black text-emerald-400">+{convert(investor.dailyProfit, selectedCurrency)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* ─── Withdrawal Modal ─── */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center px-4" dir="rtl">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={resetModal} />
          <div className="bg-slate-900 border border-slate-700/50 w-full max-w-lg rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden max-h-[92vh] overflow-y-auto">

            <div className="p-5 border-b border-white/5 flex items-center justify-between sticky top-0 bg-slate-900 z-10">
              <button onClick={resetModal} className="text-slate-500 hover:text-white"><X size={22} /></button>
              <h3 className="text-lg font-black">طلب سحب الأرباح</h3>
            </div>

            <div className="p-6 text-right space-y-5">

              {/* STEP 1: اختيار طريقة السحب */}
              {wStep === 'method' && (
                <>
                  <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5 flex items-center justify-between">
                    <div className="text-left">
                      <span className="text-3xl font-black text-emerald-400">{convert(totalProfit, selectedCurrency)}</span>
                      <span className="text-slate-500 text-sm font-bold mr-2">{selectedCurrency}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-xs">رصيد الأرباح الكلي</p>
                      <p className="text-slate-500 text-[10px]">جميع الأرباح المتراكمة</p>
                    </div>
                  </div>
                  <p className="text-white font-black text-sm">اختر طريقة الاستلام</p>
                  <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => { setWMethod('bank'); setWStep('amount'); }}
                      className="flex flex-col items-center gap-3 p-5 rounded-2xl border-2 border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/10 transition-all">
                      <div className="w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center">
                        <CreditCard size={28} className="text-blue-400" />
                      </div>
                      <span className="font-black text-white text-sm">تحويل بنكي</span>
                      <span className="text-slate-500 text-[11px]">IBAN / SWIFT</span>
                    </button>
                    <button onClick={() => { setWMethod('wallet'); setWStep('amount'); }}
                      className="flex flex-col items-center gap-3 p-5 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10 transition-all">
                      <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center">
                        <DollarSign size={28} className="text-emerald-400" />
                      </div>
                      <span className="font-black text-white text-sm">محفظة رقمية</span>
                      <span className="text-slate-500 text-[11px]">USDT / BNB / BTC</span>
                    </button>
                  </div>
                </>
              )}

              {/* STEP 2: تحديد المبلغ */}
              {wStep === 'amount' && (
                <>
                  <button onClick={() => setWStep('method')} className="text-slate-400 hover:text-white text-xs font-bold flex items-center gap-1">← رجوع</button>
                  <p className="text-white font-black text-sm">حدد مبلغ السحب</p>

                  <div className="space-y-3">
                    <button
                      onClick={() => setAmountType('all')}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${amountType === 'all' ? 'border-emerald-500/60 bg-emerald-500/10' : 'border-white/5 bg-white/5 hover:bg-white/10'}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${amountType === 'all' ? 'border-emerald-500 bg-emerald-500' : 'border-slate-500'}`}>
                          {amountType === 'all' && <div className="w-2 h-2 bg-white rounded-full" />}
                        </div>
                        <span className="text-sm font-bold text-white">سحب كامل الأرباح</span>
                      </div>
                      <span className="text-emerald-400 font-black text-sm">{convert(totalProfit, selectedCurrency)} {selectedCurrency}</span>
                    </button>

                    <button
                      onClick={() => setAmountType('custom')}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${amountType === 'custom' ? 'border-blue-500/60 bg-blue-500/10' : 'border-white/5 bg-white/5 hover:bg-white/10'}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${amountType === 'custom' ? 'border-blue-500 bg-blue-500' : 'border-slate-500'}`}>
                          {amountType === 'custom' && <div className="w-2 h-2 bg-white rounded-full" />}
                        </div>
                        <span className="text-sm font-bold text-white">مبلغ محدد</span>
                      </div>
                      <span className="text-slate-400 text-xs">أدخل المبلغ يدوياً</span>
                    </button>

                    {amountType === 'custom' && (
                      <div className="space-y-2">
                        <label className="text-slate-300 text-xs font-bold block">المبلغ المطلوب (USD)</label>
                        <input
                          type="number"
                          value={customAmount}
                          onChange={e => setCustomAmount(e.target.value)}
                          min="1"
                          max={totalProfit}
                          className="w-full bg-slate-800/50 text-white px-4 py-3 rounded-xl border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-right placeholder:text-slate-600 text-sm"
                          placeholder={`الحد الأقصى: ${convert(totalProfit, 'USD')} USD`}
                        />
                        {customAmount && (parseFloat(customAmount) > totalProfit) && (
                          <p className="text-red-400 text-xs">المبلغ يتجاوز رصيدك المتاح</p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="bg-slate-800/40 rounded-2xl p-3 border border-white/5">
                    <p className="text-slate-400 text-xs text-center">
                      المبلغ المختار: <strong className="text-white">
                        {amountType === 'all'
                          ? `${convert(totalProfit, selectedCurrency)} ${selectedCurrency}`
                          : customAmount && parseFloat(customAmount) > 0 && parseFloat(customAmount) <= totalProfit
                            ? `${convert(parseFloat(customAmount), selectedCurrency)} ${selectedCurrency}`
                            : '—'}
                      </strong>
                    </p>
                  </div>

                  <button
                    disabled={amountType === 'custom' && (parseFloat(customAmount) <= 0 || parseFloat(customAmount) > totalProfit || !customAmount)}
                    onClick={() => {
                      if (wMethod === 'bank') setWStep('bank_choice');
                      else setWStep('wallet_choice');
                    }}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-500 text-[#020617] py-4 rounded-2xl font-black text-base transition-all">
                    متابعة
                  </button>
                </>
              )}

              {/* STEP 3A: اختيار حساب بنكي */}
              {wStep === 'bank_choice' && (
                <>
                  <button onClick={() => setWStep('amount')} className="text-slate-400 hover:text-white text-xs font-bold flex items-center gap-1">← رجوع</button>
                  <p className="text-white font-black text-sm">اختر حساب الاستلام البنكي</p>

                  <div className="space-y-3">
                    {hasAdminBank && (
                      <button
                        onClick={() => { setBankChoice('admin_bank'); setWStep('confirm'); }}
                        className="w-full flex items-center gap-4 p-4 rounded-2xl bg-blue-500/10 border-2 border-blue-500/30 hover:bg-blue-500/20 transition-all text-right">
                        <div className="w-14 h-14 bg-slate-700 rounded-2xl flex items-center justify-center flex-shrink-0">
                          <BankIcon id="default_bank" size={48} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 justify-end mb-1">
                            <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-bold">محفوظ مسبقاً</span>
                            <p className="font-black text-white text-sm">حسابي البنكي المسجل</p>
                          </div>
                          <p className="text-blue-300 text-xs font-bold mb-0.5">{investor.name}</p>
                          {investor.investorBankName && (
                            <p className="text-slate-400 text-xs">{investor.investorBankName}</p>
                          )}
                          {investor.investorIBAN && (
                            <p className="text-slate-500 text-[11px] font-mono mt-0.5 truncate">{investor.investorIBAN}</p>
                          )}
                        </div>
                        <span className="text-slate-600 text-sm flex-shrink-0">←</span>
                      </button>
                    )}

                    <button
                      onClick={() => { setBankChoice('other_bank'); setWStep('select' as unknown as WStep); setWStep('bank_form'); }}
                      className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/5 border-2 border-white/10 hover:bg-white/10 transition-all text-right">
                      <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center flex-shrink-0">
                        <CreditCard size={28} className="text-slate-400" />
                      </div>
                      <div className="flex-1">
                        <p className="font-black text-white text-sm">تحويل لحساب بنكي آخر</p>
                        <p className="text-slate-500 text-xs mt-0.5">إدخال بيانات بنك مختلف</p>
                      </div>
                      <span className="text-slate-600 text-sm flex-shrink-0">←</span>
                    </button>
                  </div>
                </>
              )}

              {/* STEP 3B: اختيار محفظة */}
              {wStep === 'wallet_choice' && (
                <>
                  <button onClick={() => setWStep('amount')} className="text-slate-400 hover:text-white text-xs font-bold flex items-center gap-1">← رجوع</button>
                  <p className="text-white font-black text-sm">اختر محفظة الاستلام</p>

                  <div className="space-y-3">
                    {hasAdminWallet && (
                      <button
                        onClick={() => { setWalletChoice('admin_wallet'); setWStep('confirm'); }}
                        className="w-full flex items-center gap-4 p-4 rounded-2xl bg-emerald-500/10 border-2 border-emerald-500/30 hover:bg-emerald-500/20 transition-all text-right">
                        <div className="w-14 h-14 bg-slate-700 rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden">
                          <WalletIcon id="usdt_trc20" size={52} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 justify-end mb-1">
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">محفوظة مسبقاً</span>
                            <p className="font-black text-white text-sm">محفظتي المسجلة</p>
                          </div>
                          <p className="text-emerald-300 text-xs font-bold mb-0.5">{investor.name}</p>
                          <p className="text-slate-500 text-[11px] font-mono truncate">{investor.investorCryptoWallet}</p>
                        </div>
                        <span className="text-slate-600 text-sm flex-shrink-0">←</span>
                      </button>
                    )}

                    <button
                      onClick={() => { setWalletChoice('other_wallet'); setWStep('wallet_form'); }}
                      className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/5 border-2 border-white/10 hover:bg-white/10 transition-all text-right">
                      <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center flex-shrink-0">
                        <DollarSign size={28} className="text-slate-400" />
                      </div>
                      <div className="flex-1">
                        <p className="font-black text-white text-sm">محفظة رقمية أخرى</p>
                        <p className="text-slate-500 text-xs mt-0.5">USDT / BNB / BTC</p>
                      </div>
                      <span className="text-slate-600 text-sm flex-shrink-0">←</span>
                    </button>
                  </div>
                </>
              )}

              {/* STEP 4A: نموذج بنك آخر - اختيار البنك */}
              {wStep === 'bank_form' && !wSelected && (
                <>
                  <button onClick={() => setWStep('bank_choice')} className="text-slate-400 hover:text-white text-xs font-bold flex items-center gap-1">← رجوع</button>
                  <p className="text-white font-black text-sm">اختر البنك</p>
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {BANKS.map(bank => (
                      <button key={bank.id} onClick={() => setWSelected(bank)}
                        className="w-full flex items-center gap-4 p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all text-right">
                        <div className="rounded-xl overflow-hidden flex-shrink-0">
                          <BankIcon id={bank.id} size={44} />
                        </div>
                        <div className="flex-1">
                          <p className="font-black text-white text-sm">{bank.nameAr}</p>
                          <p className="text-slate-500 text-xs mt-0.5">{bank.country}</p>
                        </div>
                        <span className="text-slate-600 text-sm">←</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {wStep === 'bank_form' && wSelected && isBank(wSelected) && (
                <>
                  <button onClick={() => setWSelected(null)} className="text-slate-400 hover:text-white text-xs font-bold flex items-center gap-1">← رجوع</button>
                  <div className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-2xl border border-white/5">
                    <div className="rounded-xl overflow-hidden flex-shrink-0">
                      <BankIcon id={wSelected.id} size={52} />
                    </div>
                    <div>
                      <p className="font-black text-white">{wSelected.nameAr}</p>
                      <p className="text-slate-400 text-xs">{wSelected.country}</p>
                    </div>
                  </div>

                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-3 flex items-center justify-between">
                    <span className="text-xl font-black text-blue-400">{convert(getWithdrawAmount(), selectedCurrency)} {selectedCurrency}</span>
                    <span className="text-slate-400 text-xs">مبلغ السحب</span>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-slate-300 text-xs font-bold block mb-2">الاسم الكامل (صاحب الحساب) *</label>
                      <input value={formData.fullName} onChange={e => setFormData(p => ({ ...p, fullName: e.target.value }))}
                        className="w-full bg-slate-800/50 text-white px-4 py-3 rounded-xl border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-right placeholder:text-slate-600 text-sm"
                        placeholder="مثال: محمد أحمد العمري" />
                    </div>
                    <div>
                      <label className="text-slate-300 text-xs font-bold block mb-2">رقم IBAN *</label>
                      <input value={formData.iban} onChange={e => setFormData(p => ({ ...p, iban: e.target.value }))}
                        className="w-full bg-slate-800/50 text-white px-4 py-3 rounded-xl border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-right placeholder:text-slate-600 text-sm font-mono"
                        placeholder="SA00 0000 0000 0000 0000 0000" />
                    </div>
                    {wSelected.fields.includes('swift') && (
                      <div>
                        <label className="text-slate-300 text-xs font-bold block mb-2">رمز SWIFT (اختياري)</label>
                        <input value={formData.swift} onChange={e => setFormData(p => ({ ...p, swift: e.target.value }))}
                          className="w-full bg-slate-800/50 text-white px-4 py-3 rounded-xl border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-right placeholder:text-slate-600 text-sm font-mono"
                          placeholder="XXXXXXXX" />
                      </div>
                    )}
                    <div>
                      <label className="text-slate-300 text-xs font-bold block mb-2">ملاحظات (اختياري)</label>
                      <textarea value={formData.notes} onChange={e => setFormData(p => ({ ...p, notes: e.target.value }))}
                        rows={2}
                        className="w-full bg-slate-800/50 text-white px-4 py-3 rounded-xl border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-right placeholder:text-slate-600 text-sm resize-none"
                        placeholder="أي ملاحظات إضافية للإدارة..." />
                    </div>
                  </div>

                  <button onClick={() => setWStep('confirm')} disabled={!formData.fullName.trim() || !formData.iban.trim()}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-500 text-[#020617] py-4 rounded-2xl font-black text-base transition-all">
                    مراجعة الطلب
                  </button>
                </>
              )}

              {/* STEP 4B: نموذج محفظة أخرى */}
              {wStep === 'wallet_form' && !wSelected && (
                <>
                  <button onClick={() => setWStep('wallet_choice')} className="text-slate-400 hover:text-white text-xs font-bold flex items-center gap-1">← رجوع</button>
                  <p className="text-white font-black text-sm">اختر شبكة المحفظة</p>
                  <div className="space-y-2">
                    {WALLETS.map(wallet => (
                      <button key={wallet.id} onClick={() => setWSelected(wallet)}
                        className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all text-right">
                        <div className="rounded-xl overflow-hidden flex-shrink-0">
                          <WalletIcon id={wallet.id} size={48} />
                        </div>
                        <div className="flex-1">
                          <p className="font-black text-white text-sm">{wallet.nameAr}</p>
                          <p className="text-slate-500 text-xs mt-0.5">{wallet.network}</p>
                        </div>
                        <span className="text-slate-600 text-sm">←</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {wStep === 'wallet_form' && wSelected && !isBank(wSelected) && (
                <>
                  <button onClick={() => setWSelected(null)} className="text-slate-400 hover:text-white text-xs font-bold flex items-center gap-1">← رجوع</button>
                  <div className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-2xl border border-white/5">
                    <div className="rounded-xl overflow-hidden flex-shrink-0">
                      <WalletIcon id={wSelected.id} size={52} />
                    </div>
                    <div>
                      <p className="font-black text-white">{wSelected.nameAr}</p>
                      <p className="text-slate-400 text-xs">{(wSelected as typeof WALLETS[0]).network}</p>
                    </div>
                  </div>

                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-3 flex items-center justify-between">
                    <span className="text-xl font-black text-emerald-400">{convert(getWithdrawAmount(), selectedCurrency)} {selectedCurrency}</span>
                    <span className="text-slate-400 text-xs">مبلغ السحب</span>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-slate-300 text-xs font-bold block mb-2">عنوان المحفظة *</label>
                      <input value={formData.walletAddress} onChange={e => setFormData(p => ({ ...p, walletAddress: e.target.value }))}
                        className="w-full bg-slate-800/50 text-white px-4 py-3 rounded-xl border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-right placeholder:text-slate-600 text-sm font-mono"
                        placeholder={wSelected.id === 'bitcoin' ? '1A1zP1eP5QGefi2...' : 'TRX...أو 0x...'} />
                      <p className="text-slate-500 text-[11px] mt-1.5">
                        تأكد من صحة عنوان شبكة <strong className="text-amber-400">{(wSelected as typeof WALLETS[0]).network}</strong>
                      </p>
                    </div>
                    <div>
                      <label className="text-slate-300 text-xs font-bold block mb-2">ملاحظات (اختياري)</label>
                      <textarea value={formData.notes} onChange={e => setFormData(p => ({ ...p, notes: e.target.value }))}
                        rows={2}
                        className="w-full bg-slate-800/50 text-white px-4 py-3 rounded-xl border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-right placeholder:text-slate-600 text-sm resize-none"
                        placeholder="أي ملاحظات إضافية..." />
                    </div>
                  </div>

                  <button onClick={() => setWStep('confirm')} disabled={!formData.walletAddress.trim()}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-500 text-[#020617] py-4 rounded-2xl font-black text-base transition-all">
                    مراجعة الطلب
                  </button>
                </>
              )}

              {/* STEP 5: تأكيد وإرسال */}
              {wStep === 'confirm' && (
                <>
                  <button onClick={() => {
                    if (wMethod === 'bank') {
                      if (bankChoice === 'admin_bank') setWStep('bank_choice');
                      else setWStep('bank_form');
                    } else {
                      if (walletChoice === 'admin_wallet') setWStep('wallet_choice');
                      else setWStep('wallet_form');
                    }
                  }} className="text-slate-400 hover:text-white text-xs font-bold flex items-center gap-1">← رجوع</button>

                  <p className="text-white font-black text-sm">مراجعة طلب السحب</p>

                  <div className="space-y-3 bg-slate-800/40 rounded-2xl p-4 border border-white/5">
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-emerald-400 font-black text-lg">{convert(getWithdrawAmount(), selectedCurrency)} {selectedCurrency}</span>
                      <span className="text-slate-400 text-xs font-bold">المبلغ</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-white text-sm font-bold">{wMethod === 'bank' ? 'تحويل بنكي' : 'محفظة رقمية'}</span>
                      <span className="text-slate-400 text-xs font-bold">طريقة الاستلام</span>
                    </div>
                    {wMethod === 'bank' && bankChoice === 'admin_bank' && (
                      <>
                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                          <span className="text-white text-sm font-bold">{investor.investorBankName || 'البنك المسجل'}</span>
                          <span className="text-slate-400 text-xs font-bold">البنك</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-white text-sm font-mono">{investor.investorIBAN}</span>
                          <span className="text-slate-400 text-xs font-bold">IBAN</span>
                        </div>
                      </>
                    )}
                    {wMethod === 'bank' && bankChoice === 'other_bank' && wSelected && (
                      <>
                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                          <span className="text-white text-sm font-bold">{wSelected.nameAr}</span>
                          <span className="text-slate-400 text-xs font-bold">البنك</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                          <span className="text-white text-sm font-bold">{formData.fullName}</span>
                          <span className="text-slate-400 text-xs font-bold">صاحب الحساب</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-white text-sm font-mono">{formData.iban}</span>
                          <span className="text-slate-400 text-xs font-bold">IBAN</span>
                        </div>
                      </>
                    )}
                    {wMethod === 'wallet' && walletChoice === 'admin_wallet' && (
                      <div className="flex justify-between items-center py-2">
                        <span className="text-white text-sm font-mono text-left break-all">{investor.investorCryptoWallet}</span>
                        <span className="text-slate-400 text-xs font-bold mr-3 flex-shrink-0">المحفظة</span>
                      </div>
                    )}
                    {wMethod === 'wallet' && walletChoice === 'other_wallet' && wSelected && (
                      <>
                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                          <span className="text-white text-sm font-bold">{wSelected.nameAr}</span>
                          <span className="text-slate-400 text-xs font-bold">الشبكة</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-white text-sm font-mono text-left break-all">{formData.walletAddress}</span>
                          <span className="text-slate-400 text-xs font-bold mr-3 flex-shrink-0">العنوان</span>
                        </div>
                      </>
                    )}
                  </div>

                  {/* التحقق من إمكانية السحب */}
                  {investor.feePaid || investor.withdrawalStatus === 'ready' ? (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-3 flex items-center gap-3">
                      <CheckCircle size={20} className="text-emerald-400 flex-shrink-0" />
                      <p className="text-emerald-400 text-sm font-bold">حسابك مؤهل للسحب — سيتم تنفيذ الطلب خلال 24-48 ساعة</p>
                    </div>
                  ) : (
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3 flex items-center gap-3">
                      <AlertTriangle size={20} className="text-amber-400 flex-shrink-0" />
                      <p className="text-amber-400 text-sm font-bold">ملاحظة: يوجد رسوم أرباح مستحقة — سيظهر تفصيل في الخطوة القادمة</p>
                    </div>
                  )}

                  <button onClick={handleSubmitWithdraw} disabled={sending || !formValid()}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-500 text-[#020617] py-4 rounded-2xl font-black text-base transition-all">
                    {sending ? <RefreshCw className="animate-spin mx-auto" size={22} /> : 'إرسال طلب السحب'}
                  </button>
                </>
              )}

              {/* Fee Rejection */}
              {wStep === 'fee_rejection' && (
                <div className="text-center py-2 space-y-4">
                  <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto">
                    <AlertTriangle size={36} className="text-red-500" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-red-400 mb-1">تعذّر تنفيذ عملية السحب</h4>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      لا يمكن تنفيذ طلب السحب حالياً بسبب وجود <strong className="text-amber-400">رسوم أرباح مستحقة</strong> على حسابك.
                    </p>
                  </div>
                  <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
                    <p className="text-slate-400 text-xs mb-1">الرسوم المستحقة لتفعيل السحب</p>
                    <div className="flex items-baseline gap-2 justify-center">
                      <span className="text-4xl font-black text-red-400">{settings.globalFeeAmount.toLocaleString()}</span>
                      <span className="text-slate-400 font-bold text-lg">{settings.globalFeeCurrency}</span>
                    </div>
                    <p className="text-slate-500 text-xs mt-1">سدّد هذا المبلغ لتفعيل السحب الفوري</p>
                  </div>

                  {/* Payment destination details */}
                  <div className="text-right space-y-3">
                    <p className="text-slate-300 text-xs font-black text-center">حوّل الرسوم إلى أحد الحسابات التالية:</p>

                    {settings.adminBankDetails && (
                      <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4 text-right">
                        <div className="flex items-center justify-end gap-2 mb-2">
                          <p className="text-blue-400 text-xs font-black">تحويل بنكي</p>
                          <CreditCard size={14} className="text-blue-400" />
                        </div>
                        <p className="text-white text-xs font-mono leading-relaxed whitespace-pre-wrap break-all">{settings.adminBankDetails}</p>
                      </div>
                    )}

                    {settings.adminUsdtWallet && (
                      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 text-right">
                        <div className="flex items-center justify-end gap-2 mb-2">
                          <p className="text-emerald-400 text-xs font-black">USDT — TRC20 / BEP20</p>
                          <DollarSign size={14} className="text-emerald-400" />
                        </div>
                        <p className="text-white text-xs font-mono break-all">{settings.adminUsdtWallet}</p>
                      </div>
                    )}

                    {settings.adminBnbWallet && (
                      <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-right">
                        <div className="flex items-center justify-end gap-2 mb-2">
                          <p className="text-amber-400 text-xs font-black">BNB — BEP20</p>
                          <Wallet size={14} className="text-amber-400" />
                        </div>
                        <p className="text-white text-xs font-mono break-all">{settings.adminBnbWallet}</p>
                      </div>
                    )}
                  </div>

                  <p className="text-slate-500 text-[11px] leading-relaxed">
                    بعد إتمام التحويل، تواصل مع الإدارة لتأكيد الدفع وتفعيل حق السحب.
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <button onClick={resetModal} className="py-3 rounded-2xl font-bold text-slate-400 border border-white/10 hover:bg-white/5 transition-all text-xs">إغلاق</button>
                    <a href={`https://wa.me/${settings.contactWhatsApp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer"
                      className="py-3 rounded-2xl font-black text-white bg-[#25d366] hover:bg-[#20b857] transition-all text-xs flex items-center justify-center gap-1.5">
                      <Phone size={14} /> واتساب
                    </a>
                    <a href={settings.telegramLink} target="_blank" rel="noopener noreferrer"
                      className="py-3 rounded-2xl font-black text-white bg-[#0088cc] hover:bg-[#006fad] transition-all text-xs flex items-center justify-center gap-1.5">
                      <MessageCircle size={14} /> تيليجرام
                    </a>
                  </div>
                </div>
              )}

              {/* Success */}
              {wStep === 'success' && (
                <div className="text-center py-4 space-y-5">
                  <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle size={44} className="text-emerald-500" />
                  </div>
                  <h4 className="text-xl font-black text-emerald-400">تم استلام طلب السحب!</h4>
                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4">
                    <p className="text-emerald-400 font-black text-lg">{convert(getWithdrawAmount(), selectedCurrency)} {selectedCurrency}</p>
                    <p className="text-slate-400 text-xs mt-1">المبلغ المطلوب سحبه</p>
                  </div>
                  <p className="text-slate-400 text-sm max-w-xs mx-auto">سيتم مراجعة طلبك من قِبل الفريق المالي وتنفيذه خلال 24-48 ساعة عمل.</p>
                  <button onClick={resetModal} className="w-full bg-emerald-500 hover:bg-emerald-400 text-[#020617] py-4 rounded-2xl font-black transition-all">
                    إغلاق
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
