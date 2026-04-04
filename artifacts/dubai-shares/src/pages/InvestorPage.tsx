import { useState } from 'react';
import {
  TrendingUp, Wallet, LogOut, Eye, EyeOff, ArrowUpRight,
  Download, CheckCircle, AlertTriangle, RefreshCw, X, Info,
  ShieldCheck, History, BarChart2, MessageCircle,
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

/* ─── Bank SVG logos (inline, always visible) ─── */
function BankIcon({ id, size = 44 }: { id: string; size?: number }) {
  const logos: Record<string, JSX.Element> = {
    enbd: (
      <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#FECC02"/><text x="100" y="88" textAnchor="middle" fontWeight="900" fontSize="42" fill="#000">ENBD</text><text x="100" y="130" textAnchor="middle" fontWeight="700" fontSize="22" fill="#333">Emirates NBD</text></svg>
    ),
    fab: (
      <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#006B3F"/><text x="100" y="100" textAnchor="middle" fontWeight="900" fontSize="72" fill="#FECC02">FAB</text><text x="100" y="140" textAnchor="middle" fontWeight="600" fontSize="18" fill="#fff">First Abu Dhabi</text></svg>
    ),
    adcb: (
      <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#E31837"/><text x="100" y="100" textAnchor="middle" fontWeight="900" fontSize="62" fill="#fff">ADCB</text><text x="100" y="140" textAnchor="middle" fontWeight="600" fontSize="17" fill="#ffcdd2">Abu Dhabi Commercial</text></svg>
    ),
    rajhi: (
      <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#006C35"/><path d="M40 80 L100 40 L160 80 L140 80 L140 140 L60 140 L60 80 Z" fill="#FECC02"/><text x="100" y="175" textAnchor="middle" fontWeight="900" fontSize="18" fill="#fff">الراجحي</text></svg>
    ),
    snb: (
      <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#006540"/><text x="100" y="95" textAnchor="middle" fontWeight="900" fontSize="58" fill="#fff">SNB</text><text x="100" y="138" textAnchor="middle" fontWeight="600" fontSize="17" fill="#a8d5b5">الأهلي السعودي</text></svg>
    ),
    riyad: (
      <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#003087"/><text x="100" y="90" textAnchor="middle" fontWeight="900" fontSize="54" fill="#fff">RIYAD</text><text x="100" y="136" textAnchor="middle" fontWeight="600" fontSize="18" fill="#90b4e8">بنك الرياض</text></svg>
    ),
    alinma: (
      <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#004B8D"/><rect x="30" y="90" width="140" height="8" rx="4" fill="#38bdf8"/><text x="100" y="78" textAnchor="middle" fontWeight="900" fontSize="32" fill="#fff">ALINMA</text><text x="100" y="140" textAnchor="middle" fontWeight="600" fontSize="18" fill="#bfdbfe">مصرف الإنماء</text></svg>
    ),
    kfh: (
      <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#1A6B3C"/><text x="100" y="95" textAnchor="middle" fontWeight="900" fontSize="60" fill="#FECC02">KFH</text><text x="100" y="140" textAnchor="middle" fontWeight="600" fontSize="15" fill="#d1fae5">Kuwait Finance House</text></svg>
    ),
    nbk: (
      <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#005B8E"/><text x="100" y="95" textAnchor="middle" fontWeight="900" fontSize="62" fill="#fff">NBK</text><text x="100" y="140" textAnchor="middle" fontWeight="600" fontSize="15" fill="#bae6fd">National Bank of Kuwait</text></svg>
    ),
    qnb: (
      <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#5C2D91"/><text x="100" y="95" textAnchor="middle" fontWeight="900" fontSize="62" fill="#fff">QNB</text><text x="100" y="140" textAnchor="middle" fontWeight="600" fontSize="15" fill="#e9d5ff">Qatar National Bank</text></svg>
    ),
    bankmuscat: (
      <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#8B0000"/><text x="100" y="85" textAnchor="middle" fontWeight="900" fontSize="28" fill="#fff">Bank</text><text x="100" y="125" textAnchor="middle" fontWeight="900" fontSize="28" fill="#fca5a5">Muscat</text></svg>
    ),
  };
  return logos[id] || (
    <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#1e3a5f"/><text x="100" y="115" textAnchor="middle" fontWeight="900" fontSize="56" fill="#fff">🏦</text></svg>
  );
}

function WalletIcon({ id, size = 44 }: { id: string; size?: number }) {
  const logos: Record<string, JSX.Element> = {
    usdt_trc20: (
      <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#26A17B"/><text x="100" y="80" textAnchor="middle" fontWeight="900" fontSize="42" fill="#fff">USDT</text><rect x="40" y="92" width="120" height="4" rx="2" fill="#fff"/><text x="100" y="130" textAnchor="middle" fontWeight="700" fontSize="22" fill="#d1fae5">TRC20</text></svg>
    ),
    usdt_bep20: (
      <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#F0B90B"/><text x="100" y="80" textAnchor="middle" fontWeight="900" fontSize="42" fill="#000">USDT</text><rect x="40" y="92" width="120" height="4" rx="2" fill="#000"/><text x="100" y="130" textAnchor="middle" fontWeight="700" fontSize="22" fill="#333">BEP20</text></svg>
    ),
    bnb: (
      <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#F3BA2F"/><path d="M100 30 L120 50 L100 70 L80 50Z" fill="#000"/><path d="M50 80 L70 60 L100 90 L130 60 L150 80 L100 130Z" fill="#000"/><path d="M100 145 L80 165 L100 185 L120 165Z" fill="#000"/><text x="100" y="165" textAnchor="middle" fontWeight="900" fontSize="26" fill="#000">BNB</text></svg>
    ),
    bitcoin: (
      <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#F7931A"/><text x="106" y="148" textAnchor="middle" fontWeight="900" fontSize="120" fill="#fff">₿</text></svg>
    ),
  };
  return logos[id] || (
    <svg viewBox="0 0 200 200" width={size} height={size}><rect width="200" height="200" rx="20" fill="#064e3b"/><text x="100" y="115" textAnchor="middle" fontWeight="900" fontSize="56" fill="#fff">💎</text></svg>
  );
}

const BANKS = [
  { id: 'enbd',      nameAr: 'الإمارات دبي الوطني',    country: 'الإمارات', fields: ['fullName', 'iban', 'swift'] },
  { id: 'fab',       nameAr: 'بنك أبوظبي الأول FAB',    country: 'الإمارات', fields: ['fullName', 'iban', 'swift'] },
  { id: 'adcb',      nameAr: 'بنك أبوظبي التجاري',     country: 'الإمارات', fields: ['fullName', 'iban', 'swift'] },
  { id: 'rajhi',     nameAr: 'مصرف الراجحي',            country: 'السعودية', fields: ['fullName', 'iban'] },
  { id: 'snb',       nameAr: 'البنك الأهلي SNB',        country: 'السعودية', fields: ['fullName', 'iban'] },
  { id: 'riyad',     nameAr: 'بنك الرياض',              country: 'السعودية', fields: ['fullName', 'iban'] },
  { id: 'alinma',    nameAr: 'مصرف الإنماء',            country: 'السعودية', fields: ['fullName', 'iban'] },
  { id: 'kfh',       nameAr: 'بيت التمويل الكويتي KFH', country: 'الكويت',  fields: ['fullName', 'iban', 'swift'] },
  { id: 'nbk',       nameAr: 'بنك الكويت الوطني NBK',  country: 'الكويت',  fields: ['fullName', 'iban', 'swift'] },
  { id: 'qnb',       nameAr: 'بنك قطر الوطني QNB',     country: 'قطر',     fields: ['fullName', 'iban', 'swift'] },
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

  // Withdrawal form state
  const [wStep, setWStep] = useState<'method' | 'select' | 'form' | 'fee_rejection' | 'success'>('method');
  const [wMethod, setWMethod] = useState<'bank' | 'wallet'>('bank');
  const [wSelected, setWSelected] = useState<typeof BANKS[0] | typeof WALLETS[0] | null>(null);
  const [formData, setFormData] = useState({ fullName: '', iban: '', swift: '', walletAddress: '', notes: '' });
  const [sending, setSending] = useState(false);
  const [pdfMsg, setPdfMsg] = useState(false);

  const resetModal = () => {
    setShowWithdrawModal(false);
    setWStep('method');
    setWSelected(null);
    setFormData({ fullName: '', iban: '', swift: '', walletAddress: '', notes: '' });
  };

  const handleSubmitWithdraw = async () => {
    if (!investor) return;
    setSending(true);
    try {
      await fetch('/api/withdraw', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          investorId: investor.id,
          investorName: investor.name,
          amount: investor.totalProfit,
          currency: selectedCurrency,
          method: wMethod,
          details: wSelected?.nameAr || '',
          formData,
        })
      });
      setWStep(investor.feePaid ? 'success' : 'fee_rejection');
    } catch { /* silent */ }
    finally { setSending(false); }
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

  const isBank = (item: typeof BANKS[0] | typeof WALLETS[0] | null): item is typeof BANKS[0] => {
    return !!item && 'country' in item;
  };

  const formValid = wSelected
    ? isBank(wSelected)
      ? formData.fullName.trim() !== '' && formData.iban.trim() !== ''
      : formData.walletAddress.trim() !== ''
    : false;

  return (
    <div className="min-h-screen bg-[#020617] text-white" dir="rtl">
      {/* BG glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-15%] left-[-10%] w-[60%] h-[60%] bg-blue-600/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-15%] right-[-10%] w-[60%] h-[60%] bg-emerald-600/5 rounded-full blur-[150px]" />
      </div>

      {/* Header */}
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
                  <span className="text-slate-500 text-xs font-bold">{d.label}</span>
                  <span className={`text-sm font-black ${(d as any).color || ''}`}>{d.value}</span>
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
          <div className="bg-slate-900 border border-slate-700/50 w-full max-w-lg rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden max-h-[90vh] overflow-y-auto">

            {/* Modal Header */}
            <div className="p-5 border-b border-white/5 flex items-center justify-between sticky top-0 bg-slate-900 z-10">
              <button onClick={resetModal} className="text-slate-500 hover:text-white"><X size={22} /></button>
              <h3 className="text-lg font-black">طلب سحب الأرباح</h3>
            </div>

            <div className="p-6 text-right space-y-5">

              {/* Step 1: اختيار الطريقة */}
              {wStep === 'method' && (
                <>
                  <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5 flex items-center justify-between">
                    <div className="text-left">
                      <span className="text-3xl font-black text-emerald-400">{convert(totalProfit, selectedCurrency)}</span>
                      <span className="text-slate-500 text-sm font-bold mr-2">{selectedCurrency}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-xs">رصيد قابل للسحب</p>
                      <p className="text-slate-500 text-[10px]">جميع الأرباح المتراكمة</p>
                    </div>
                  </div>
                  <p className="text-white font-black text-sm">اختر طريقة الاستلام</p>
                  <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => { setWMethod('bank'); setWStep('select'); }}
                      className="flex flex-col items-center gap-2 p-5 rounded-2xl border-2 border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/10 transition-all">
                      <span className="text-3xl">🏦</span>
                      <span className="font-black text-white text-sm">تحويل بنكي</span>
                      <span className="text-slate-500 text-[11px]">IBAN / SWIFT</span>
                    </button>
                    <button onClick={() => { setWMethod('wallet'); setWStep('select'); }}
                      className="flex flex-col items-center gap-2 p-5 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10 transition-all">
                      <span className="text-3xl">💎</span>
                      <span className="font-black text-white text-sm">محفظة رقمية</span>
                      <span className="text-slate-500 text-[11px]">USDT / BNB / BTC</span>
                    </button>
                  </div>
                </>
              )}

              {/* Step 2: اختيار البنك/المحفظة */}
              {wStep === 'select' && (
                <>
                  <button onClick={() => setWStep('method')} className="text-slate-400 hover:text-white text-xs font-bold flex items-center gap-1">← رجوع</button>
                  <p className="text-white font-black text-sm">{wMethod === 'bank' ? 'اختر البنك' : 'اختر المحفظة'}</p>
                  <div className="grid grid-cols-1 gap-3">
                    {(wMethod === 'bank' ? BANKS : WALLETS).map(item => (
                      <button key={item.id} onClick={() => { setWSelected(item); setWStep('form'); }}
                        className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all text-right">
                        <div className="rounded-xl overflow-hidden flex-shrink-0">
                          {wMethod === 'bank'
                            ? <BankIcon id={item.id} size={48} />
                            : <WalletIcon id={item.id} size={48} />
                          }
                        </div>
                        <div className="flex-1">
                          <p className="font-black text-white text-sm">{item.nameAr}</p>
                          <p className="text-slate-500 text-xs mt-0.5">
                            {'country' in item ? item.country : (item as typeof WALLETS[0]).network}
                          </p>
                        </div>
                        <span className="text-slate-600 text-sm">←</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {/* Step 3: نموذج السحب */}
              {wStep === 'form' && wSelected && (
                <>
                  <button onClick={() => setWStep('select')} className="text-slate-400 hover:text-white text-xs font-bold flex items-center gap-1">← رجوع</button>

                  {/* selected item header */}
                  <div className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-2xl border border-white/5">
                    <div className="rounded-xl overflow-hidden flex-shrink-0">
                      {isBank(wSelected) ? <BankIcon id={wSelected.id} size={52} /> : <WalletIcon id={wSelected.id} size={52} />}
                    </div>
                    <div>
                      <p className="font-black text-white">{wSelected.nameAr}</p>
                      <p className="text-slate-400 text-xs">{'country' in wSelected ? wSelected.country : (wSelected as typeof WALLETS[0]).network}</p>
                    </div>
                  </div>

                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-3 flex items-center justify-between">
                    <span className="text-2xl font-black text-emerald-400">{convert(totalProfit, selectedCurrency)} {selectedCurrency}</span>
                    <span className="text-slate-400 text-xs">مبلغ السحب</span>
                  </div>

                  <div className="space-y-4">
                    {isBank(wSelected) ? (
                      <>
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
                        {(wSelected as typeof BANKS[0]).fields.includes('swift') && (
                          <div>
                            <label className="text-slate-300 text-xs font-bold block mb-2">رمز SWIFT (اختياري)</label>
                            <input value={formData.swift} onChange={e => setFormData(p => ({ ...p, swift: e.target.value }))}
                              className="w-full bg-slate-800/50 text-white px-4 py-3 rounded-xl border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-right placeholder:text-slate-600 text-sm font-mono"
                              placeholder="XXXXXXXX" />
                          </div>
                        )}
                      </>
                    ) : (
                      <div>
                        <label className="text-slate-300 text-xs font-bold block mb-2">عنوان المحفظة *</label>
                        <input value={formData.walletAddress} onChange={e => setFormData(p => ({ ...p, walletAddress: e.target.value }))}
                          className="w-full bg-slate-800/50 text-white px-4 py-3 rounded-xl border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-right placeholder:text-slate-600 text-sm font-mono"
                          placeholder={wSelected.id === 'bitcoin' ? '1A1zP1eP5QGefi2...' : 'TRX...أو 0x...'} />
                        <p className="text-slate-500 text-[11px] mt-1.5">
                          تأكد من صحة عنوان شبكة <strong className="text-amber-400">{'network' in wSelected ? (wSelected as typeof WALLETS[0]).network : ''}</strong>
                        </p>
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

                  <button onClick={handleSubmitWithdraw} disabled={sending || !formValid}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-500 text-[#020617] py-4 rounded-2xl font-black text-base transition-all">
                    {sending ? <RefreshCw className="animate-spin mx-auto" size={22} /> : 'إرسال طلب السحب'}
                  </button>
                  {!formValid && (
                    <p className="text-center text-slate-500 text-xs">* يرجى ملء الحقول الإلزامية أولاً</p>
                  )}
                </>
              )}

              {/* Fee Rejection */}
              {wStep === 'fee_rejection' && (
                <div className="text-center py-4 space-y-5">
                  <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto">
                    <AlertTriangle size={44} className="text-red-500" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-red-400 mb-2">تعذّر تنفيذ عملية السحب</h4>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      لا يمكن تنفيذ طلب السحب حالياً بسبب وجود <strong className="text-amber-400">رسوم أرباح مستحقة</strong> على حسابك.
                    </p>
                  </div>
                  <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5">
                    <p className="text-slate-400 text-xs mb-1">الرسوم المستحقة لتفعيل السحب</p>
                    <div className="flex items-baseline gap-2 justify-center">
                      <span className="text-4xl font-black text-red-400">{settings.globalFeeAmount.toLocaleString()}</span>
                      <span className="text-slate-400 font-bold text-lg">{settings.globalFeeCurrency}</span>
                    </div>
                    <p className="text-slate-500 text-xs mt-2">سدّد هذا المبلغ لتفعيل السحب الفوري</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button onClick={resetModal} className="py-3 rounded-2xl font-bold text-slate-400 border border-white/10 hover:bg-white/5 transition-all text-sm">إغلاق</button>
                    <a href={settings.telegramLink} target="_blank" rel="noopener noreferrer"
                      className="py-3 rounded-2xl font-black text-[#020617] bg-emerald-500 hover:bg-emerald-400 transition-all text-sm flex items-center justify-center gap-2">
                      <MessageCircle size={16} /> تواصل مع الإدارة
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
