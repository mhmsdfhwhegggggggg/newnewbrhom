import { useState, useEffect } from 'react';
import {
  TrendingUp, Wallet, FileText, LogOut, Eye, EyeOff, DollarSign,
  Calendar, BarChart2, CheckCircle, XCircle, ArrowRightLeft,
  ShieldCheck, History, ArrowUpRight, Download, CreditCard,
  MessageCircle, Info, ExternalLink, RefreshCw, X, Building2, UserPlus, AlertTriangle
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useSettings } from '../context/SettingsContext';

interface Investor {
  id: number;
  name: string;
  username: string;
  capital: number;
  currency: string;
  dailyProfit: number;
  profitFee: number;
  totalProfit: number;
  status: 'active' | 'stopped';
  startDate: string;
  country: string;
  phone: string;
  package: string;
  feePaid: boolean;
  withdrawalStatus: 'ready' | 'pending_fee' | 'restricted';
  investorBankName?: string;
  investorIBAN?: string;
  investorCryptoWallet?: string;
}

function buildChartData(inv: Investor) {
  const data = [];
  const start = new Date(inv.startDate);
  for (let i = 0; i < 30; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    data.push({
      day: `${d.getDate()}/${d.getMonth() + 1}`,
      profit: inv.dailyProfit * (i + 1),
      daily: inv.dailyProfit,
    });
  }
  return data;
}

const BANKS = [
  {
    id: 'enbd',
    name: 'Emirates NBD',
    nameAr: 'الإمارات دبي الوطني',
    country: 'الإمارات',
    logo: 'https://logo.clearbit.com/emiratesnbd.com',
    color: '#FECC02',
    steps: [
      'افتح تطبيق Emirates NBD على جهازك',
      'اختر "التحويلات" ثم "تحويل دولي جديد"',
      'أدخل رقم IBAN الخاص بك في الحقل المطلوب',
      'أدخل المبلغ والعملة (USD/AED)',
      'في خانة "سبب التحويل" اكتب: Profit Withdrawal - DIFC',
      'راجع التفاصيل وأكد التحويل برمز OTP',
      'احتفظ برقم المرجع لمتابعة العملية',
    ],
  },
  {
    id: 'fab',
    name: 'First Abu Dhabi Bank',
    nameAr: 'بنك أبوظبي الأول FAB',
    country: 'الإمارات',
    logo: 'https://logo.clearbit.com/bankfab.com',
    color: '#006B3F',
    steps: [
      'سجّل دخولك إلى تطبيق FAB Mobile',
      'اضغط على "الدفع والتحويل"',
      'اختر "تحويل خارجي دولي SWIFT"',
      'أدخل بيانات المستفيد: الاسم، البنك، IBAN',
      'حدد المبلغ والعملة',
      'أضف الملاحظة: Investment Profit – DIFC Dubai',
      'أكد العملية بالبصمة أو رمز PIN',
    ],
  },
  {
    id: 'adcb',
    name: 'ADCB',
    nameAr: 'بنك أبوظبي التجاري',
    country: 'الإمارات',
    logo: 'https://logo.clearbit.com/adcb.com',
    color: '#E31837',
    steps: [
      'افتح تطبيق ADCB Mobile Banking',
      'انتقل إلى "التحويلات الدولية"',
      'أدخل رمز SWIFT/BIC الخاص ببنك المستفيد',
      'أدخل رقم IBAN والمبلغ المطلوب',
      'اختر عملة التحويل',
      'راجع الرسوم وأكد التحويل',
      'سيصل إشعار التأكيد فور الإرسال',
    ],
  },
  {
    id: 'rajhi',
    name: 'Al Rajhi Bank',
    nameAr: 'مصرف الراجحي',
    country: 'السعودية',
    logo: 'https://logo.clearbit.com/alrajhibank.com.sa',
    color: '#006C35',
    steps: [
      'افتح تطبيق الراجحي Al Rajhi Mobile',
      'اختر "التحويلات" من القائمة الرئيسية',
      'اضغط "تحويل خارجي (SWIFT)"',
      'أدخل IBAN الخاص بحسابك لدى المنصة',
      'اختر المبلغ وعملة التحويل (USD)',
      'في حقل الغرض: اكتب "إيرادات استثمار – DIFC"',
      'أكد التحويل بكلمة المرور أو رمز OTP',
    ],
  },
  {
    id: 'snb',
    name: 'Saudi National Bank',
    nameAr: 'البنك الأهلي SNB',
    country: 'السعودية',
    logo: 'https://logo.clearbit.com/alahli.com',
    color: '#006540',
    steps: [
      'افتح تطبيق الأهلي SNB Mobile',
      'من القائمة اختر "التحويل الدولي"',
      'أدخل معلومات المستفيد كاملة',
      'حدد المبلغ بالدولار الأمريكي',
      'أضف سبب التحويل: Profit Withdrawal',
      'راجع الرسوم البنكية',
      'أكد العملية برمز المصادقة الثنائية',
    ],
  },
  {
    id: 'riyad',
    name: 'Riyad Bank',
    nameAr: 'بنك الرياض',
    country: 'السعودية',
    logo: 'https://logo.clearbit.com/riyadbank.com',
    color: '#003087',
    steps: [
      'ادخل إلى تطبيق بنك الرياض',
      'اختر "التحويلات الدولية"',
      'أدخل رقم IBAN الخاص بك',
      'حدد المبلغ والعملة المطلوبة',
      'اذكر سبب التحويل: Profit – DIFC Shares',
      'ادفع رسوم التحويل المحددة',
      'أكد العملية عبر رمز OTP',
    ],
  },
  {
    id: 'alinma',
    name: 'Alinma Bank',
    nameAr: 'مصرف الإنماء',
    country: 'السعودية',
    logo: 'https://logo.clearbit.com/alinma.com',
    color: '#004B8D',
    steps: [
      'افتح تطبيق الإنماء Alinma Mobile',
      'انتقل إلى خدمة "التحويل الخارجي"',
      'أدخل بيانات المستفيد الكاملة',
      'حدد المبلغ المراد تحويله',
      'اختر عملة التحويل',
      'أضف ملاحظة: Profit Distribution – DIFC',
      'أكد التحويل بالبصمة أو PIN',
    ],
  },
  {
    id: 'kfh',
    name: 'Kuwait Finance House',
    nameAr: 'بيت التمويل الكويتي KFH',
    country: 'الكويت',
    logo: 'https://logo.clearbit.com/kfh.com',
    color: '#1A6B3C',
    steps: [
      'افتح تطبيق KFH Online',
      'اختر "التحويلات الدولية"',
      'أدخل IBAN ومعلومات البنك المستفيد',
      'حدد مبلغ السحب',
      'اذكر الغرض: Profit Withdrawal – DIFC',
      'قبل التأكيد راجع رسوم التحويل',
      'أكد بكلمة المرور أو رمز OTP',
    ],
  },
  {
    id: 'nbk',
    name: 'National Bank of Kuwait',
    nameAr: 'بنك الكويت الوطني NBK',
    country: 'الكويت',
    logo: 'https://logo.clearbit.com/nbk.com',
    color: '#005B8E',
    steps: [
      'ادخل إلى تطبيق NBK Mobile',
      'اضغط "تحويل دولي – SWIFT"',
      'أدخل رمز SWIFT وIBAN المستفيد',
      'حدد المبلغ بالدولار الأمريكي',
      'اذكر سبب التحويل: Investment Returns',
      'راجع الرسوم والوقت المتوقع للتنفيذ',
      'أكد العملية برمز التحقق المرسل لجوالك',
    ],
  },
  {
    id: 'qnb',
    name: 'Qatar National Bank',
    nameAr: 'بنك قطر الوطني QNB',
    country: 'قطر',
    logo: 'https://logo.clearbit.com/qnb.com',
    color: '#5C2D91',
    steps: [
      'افتح تطبيق QNB Mobile',
      'اختر "تحويل دولي" من قائمة الخدمات',
      'أدخل بيانات المستفيد والبنك',
      'اكتب المبلغ المطلوب سحبه',
      'اختر عملة التحويل (USD/QAR)',
      'أضف سبب التحويل: DIFC Profit',
      'أكد العملية بمعرّف المرور',
    ],
  },
  {
    id: 'bankmuscat',
    name: 'Bank Muscat',
    nameAr: 'بنك مسقط',
    country: 'عُمان',
    logo: 'https://logo.clearbit.com/bankmuscat.com',
    color: '#8B0000',
    steps: [
      'افتح تطبيق Bank Muscat Mobile',
      'اختر "تحويل دولي SWIFT"',
      'أدخل IBAN وبيانات المستفيد',
      'حدد مبلغ السحب والعملة',
      'اذكر سبب التحويل: Profit Returns – DIFC',
      'راجع جميع المعلومات قبل الإرسال',
      'أكد العملية بالرمز المرسل لجوالك',
    ],
  },
];

const WALLETS = [
  {
    id: 'usdt_trc20',
    name: 'USDT TRC20',
    nameAr: 'محفظة USDT (شبكة TRC20)',
    logo: 'https://logo.clearbit.com/tether.to',
    color: '#26A17B',
    steps: [
      'افتح محفظتك الرقمية (Binance / Trust Wallet / OKX)',
      'انتقل إلى قسم "السحب" أو "الإرسال"',
      'اختر عملة USDT وشبكة TRC20',
      'انسخ عنوان المحفظة الذي ستظهر لك من لوحة التحكم',
      'أدخل المبلغ المراد سحبه',
      'تأكد أن الشبكة هي TRC20 وليس ERC20 أو BEP20',
      'أكد العملية ورمز التحقق ثنائي العامل 2FA',
      'احتفظ بمعرف المعاملة (TXID) للمتابعة',
    ],
  },
  {
    id: 'usdt_bep20',
    name: 'USDT BEP20',
    nameAr: 'محفظة USDT (شبكة BEP20)',
    logo: 'https://logo.clearbit.com/binance.com',
    color: '#F0B90B',
    steps: [
      'افتح تطبيق Binance أو Trust Wallet',
      'اختر USDT وشبكة BEP20 (BSC)',
      'انسخ عنوان المحفظة المخصصة للسحب',
      'أدخل مبلغ السحب',
      'راجع رسوم الشبكة (Gas Fee)',
      'أكد الإرسال برمز 2FA',
      'انتظر تأكيد المعاملة على البلوكتشين',
    ],
  },
  {
    id: 'bnb',
    name: 'BNB',
    nameAr: 'عملة BNB بينانس',
    logo: 'https://logo.clearbit.com/binance.com',
    color: '#F3BA2F',
    steps: [
      'افتح تطبيق Binance',
      'انتقل إلى "Wallet" ثم اختر BNB',
      'اضغط "Withdraw"',
      'أدخل عنوان المحفظة الخاصة بك',
      'اختر الشبكة BNB Chain',
      'أدخل المبلغ المراد سحبه',
      'أكد بمصادقة SMS + 2FA',
    ],
  },
  {
    id: 'bitcoin',
    name: 'Bitcoin',
    nameAr: 'بيتكوين BTC',
    logo: 'https://logo.clearbit.com/bitcoin.org',
    color: '#F7931A',
    steps: [
      'افتح محفظة Bitcoin الخاصة بك',
      'اضغط "إرسال" أو "Send"',
      'أدخل عنوان محفظة المستلم بدقة',
      'حدد المبلغ بالساتوشي أو BTC',
      'تحقق من رسوم الشبكة (Mining Fee)',
      'أكد العملية',
      'انتظر 3-6 تأكيدات على البلوكتشين',
    ],
  },
];

function LogoImg({ src, name, size = 40 }: { src: string; name: string; size?: number }) {
  const [error, setError] = useState(false);
  if (error) {
    return (
      <div
        className="flex items-center justify-center rounded-xl font-black text-white text-xs"
        style={{ width: size, height: size, background: 'linear-gradient(135deg,#10b981,#0f4c75)', flexShrink: 0 }}
      >
        {name.slice(0, 2).toUpperCase()}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={name}
      width={size}
      height={size}
      className="rounded-xl object-contain bg-white"
      style={{ width: size, height: size, flexShrink: 0 }}
      onError={() => setError(true)}
    />
  );
}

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
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (response.ok) {
        const data = await response.json();
        onLogin(data);
      } else {
        const err = await response.json();
        setError(err.error || 'فشل تسجيل الدخول');
      }
    } catch {
      setError('حدث خطأ في الاتصال بالخادم');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center px-4 relative overflow-hidden" dir="rtl">
      <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-600/10 rounded-full blur-[120px]" />
      <div className="bg-slate-900/40 backdrop-blur-xl rounded-[2rem] p-8 w-full max-w-md border border-slate-700/50 shadow-[0_0_50px_rgba(0,0,0,0.5)] z-10">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 text-4xl shadow-[0_10px_30px_rgba(16,185,129,0.3)] rotate-3">📈</div>
          <h1 className="text-white text-3xl font-black tracking-tight">منصة المستثمر</h1>
          <p className="text-slate-400 text-sm mt-2 font-medium">مركز الإمارات المالي العالمي — DIFC</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-slate-300 text-xs font-bold uppercase tracking-widest">هوية المستثمر</label>
            <input
              type="text" value={username} onChange={e => setUsername(e.target.value)}
              className="w-full bg-slate-800/50 text-white px-5 py-4 rounded-2xl border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-right placeholder:text-slate-600"
              placeholder="اسم المستخدم"
            />
          </div>
          <div className="space-y-2">
            <label className="text-slate-300 text-xs font-bold uppercase tracking-widest">كلمة المرور الآمنة</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                className="w-full bg-slate-800/50 text-white px-5 py-4 rounded-2xl border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-right pr-14 placeholder:text-slate-600"
                placeholder="••••••••"
              />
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
          <button
            type="submit" disabled={loading}
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white py-4 rounded-2xl font-black text-lg shadow-[0_10px_25px_rgba(16,185,129,0.2)] transition-all disabled:opacity-50"
          >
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
  const [withdrawMethod, setWithdrawMethod] = useState<'bank' | 'wallet'>('bank');
  const [withdrawStep, setWithdrawStep] = useState<'method' | 'select' | 'steps' | 'review' | 'fee_rejection' | 'success'>('method');
  const [selectedItem, setSelectedItem] = useState<(typeof BANKS[0] | typeof WALLETS[0]) | null>(null);
  const [sending, setSending] = useState(false);
  const [pdfMsg, setPdfMsg] = useState(false);

  const handleWithdrawRequest = async () => {
    if (!investor) return;
    setSending(true);
    try {
      const res = await fetch('/api/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          investorId: investor.id,
          investorName: investor.name,
          amount: investor.totalProfit,
          currency: selectedCurrency,
          method: withdrawMethod,
          details: selectedItem?.name || '',
        })
      });
      if (res.ok) {
        if (!investor.feePaid) {
          setWithdrawStep('fee_rejection');
        } else {
          setWithdrawStep('success');
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSending(false);
    }
  };

  const resetModal = () => {
    setShowWithdrawModal(false);
    setWithdrawStep('method');
    setSelectedItem(null);
  };

  if (!investor) return <InvestorLogin onLogin={setInvestor} />;

  const chartData = buildChartData(investor);
  const daysElapsed = Math.floor((Date.now() - new Date(investor.startDate).getTime()) / (1000 * 60 * 60 * 24));
  const progressPct = Math.min(100, Math.round((daysElapsed / 60) * 100));
  const totalProfit = investor.totalProfit;

  const currencies = [
    { code: 'USD', label: 'دولار أمريكي', flag: '🇺🇸' },
    { code: 'SAR', label: 'ريال سعودي', flag: '🇸🇦' },
    { code: 'AED', label: 'درهم إماراتي', flag: '🇦🇪' },
    { code: 'KWD', label: 'دينار كويتي', flag: '🇰🇼' },
    { code: 'QAR', label: 'ريال قطري', flag: '🇶🇦' },
  ];

  const items = withdrawMethod === 'bank' ? BANKS : WALLETS;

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
        <div className="flex flex-col md:flex-row gap-6 mb-8">
          <div className="flex-[2] bg-gradient-to-br from-slate-900 to-slate-950 rounded-[2.5rem] p-8 border border-white/5 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Wallet size={120} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <span className="bg-emerald-500/10 text-emerald-400 px-4 py-1.5 rounded-full text-xs font-black flex items-center gap-2">
                  <ShieldCheck size={14} /> استثمار مؤمن بالكامل
                </span>
                <p className="text-slate-400 text-xs font-bold">إجمالي صافي الأرباح</p>
              </div>
              <div className="flex items-baseline gap-3 mb-2">
                <h2 className="text-5xl md:text-6xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
                  {convert(totalProfit, selectedCurrency)}
                </h2>
                <span className="text-xl font-bold text-slate-500 uppercase">{selectedCurrency}</span>
              </div>
              <div className="flex flex-wrap gap-4 mt-6">
                <button
                  onClick={() => { setShowWithdrawModal(true); setWithdrawStep('method'); }}
                  className="bg-emerald-500 hover:bg-emerald-400 text-[#020617] px-8 py-3.5 rounded-2xl font-black transition-all flex items-center gap-2"
                >
                  <ArrowUpRight size={20} /> سحب الأرباح الآن
                </button>
                <div className="relative">
                  <button
                    onClick={() => { setPdfMsg(true); setTimeout(() => setPdfMsg(false), 4000); }}
                    className="bg-white/5 hover:bg-white/10 text-white px-8 py-3.5 rounded-2xl font-black transition-all flex items-center gap-2"
                  >
                    <Download size={18} /> كشف حساب PDF
                  </button>
                  {pdfMsg && (
                    <div className="absolute bottom-full mb-2 right-0 bg-red-500/90 text-white text-xs font-bold px-4 py-2 rounded-xl whitespace-nowrap shadow-xl">
                      ⚠️ هذه العملية غير متاحة حالياً — تواصل مع الإدارة
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="flex-1 bg-slate-900/40 backdrop-blur-md rounded-[2.5rem] p-6 border border-white/5 flex flex-col gap-3">
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">مركز صرف العملات الدولي</p>
            <div className="grid grid-cols-1 gap-2">
              {currencies.map(c => (
                <button
                  key={c.code}
                  onClick={() => setSelectedCurrency(c.code)}
                  className={`flex items-center justify-between p-3 rounded-2xl transition-all border ${selectedCurrency === c.code ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-white/5 border-transparent text-slate-400 hover:bg-white/10'}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{c.flag}</span>
                    <span className="text-sm font-bold">{c.label}</span>
                  </div>
                  <span className="text-xs font-mono font-bold">{c.code}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'رأس المال المودع', value: convert(investor.capital, selectedCurrency), icon: <Wallet size={20} />, color: 'text-blue-400' },
            { label: 'الربح اليومي الحالي', value: convert(investor.dailyProfit, selectedCurrency), icon: <TrendingUp size={20} />, color: 'text-emerald-400' },
            { label: 'رسوم الإدارة', value: `${investor.profitFee}%`, icon: <History size={20} />, color: 'text-amber-400' },
            { label: 'معدل النمو', value: `${((investor.dailyProfit / investor.capital) * 100).toFixed(1)}%`, icon: <BarChart2 size={20} />, color: 'text-purple-400' },
          ].map((stat, i) => (
            <div key={i} className="bg-slate-900/40 backdrop-blur-md border border-white/5 p-5 rounded-3xl hover:border-white/10 transition-all">
              <div className={`mb-3 ${stat.color}`}>{stat.icon}</div>
              <p className="text-slate-500 text-[10px] font-bold mb-1">{stat.label}</p>
              <span className="text-lg font-black">{stat.value}</span>
            </div>
          ))}
        </div>

        <div className="bg-slate-900/40 backdrop-blur-md rounded-[2.5rem] p-8 border border-white/5 mb-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 px-4 py-2 rounded-2xl text-xs font-black">
              <ArrowUpRight size={14} /> +{progressPct}% محقق
            </div>
            <div className="text-right">
              <h3 className="text-xl font-black">تحليل الأداء التراكمي</h3>
              <p className="text-slate-500 text-xs">نمو المحفظة خلال الـ 30 يوماً الماضية</p>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="day" stroke="#64748b" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} hide />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '1rem', color: '#fff' }} itemStyle={{ color: '#10b981', fontWeight: 'bold' }} />
                <Area type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorProfit)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900/40 backdrop-blur-md rounded-[2.5rem] p-6 border border-white/5">
            <h4 className="font-black text-sm mb-4 flex items-center gap-2">
              <ShieldCheck size={18} className="text-emerald-400" /> معلومات الحساب والبنك
            </h4>
            <div className="space-y-3">
              {[
                { label: 'تاريخ بدء الاستثمار', value: investor.startDate },
                { label: 'الباقة المختارة', value: investor.package },
                { label: 'البنك المسجل', value: investor.investorBankName || 'راجحي' },
                { label: 'حالة الرسوم', value: investor.feePaid ? 'تم السداد ✅' : 'قيد السداد ⏳', color: investor.feePaid ? 'text-emerald-400' : 'text-amber-400' },
              ].map((d, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-2xl">
                  <span className="text-slate-500 text-xs font-bold">{d.label}</span>
                  <span className={`text-sm font-black ${(d as any).color || 'text-white'}`}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-slate-900/40 backdrop-blur-md rounded-[2.5rem] p-6 border border-white/5">
            <h4 className="font-black text-sm mb-4 flex items-center gap-2">
              <History size={18} className="text-blue-400" /> سجل الأرباح الأخيرة
            </h4>
            <div className="space-y-3">
              {[
                { type: 'إيداع أرباح يومية', date: 'اليوم', amount: convert(investor.dailyProfit, selectedCurrency) },
                { type: 'إيداع أرباح يومية', date: 'أمس', amount: convert(investor.dailyProfit, selectedCurrency) },
                { type: 'إيداع أرباح يومية', date: 'منذ يومين', amount: convert(investor.dailyProfit, selectedCurrency) },
              ].map((h, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500"><ArrowUpRight size={14} /></div>
                    <div className="text-right">
                      <p className="text-xs font-bold">{h.type}</p>
                      <p className="text-[10px] text-slate-500">{h.date}</p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-emerald-400">+{h.amount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* --- Withdrawal Modal --- */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center px-4" dir="rtl">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={resetModal} />
          <div className="bg-slate-900 border border-slate-700/50 w-full max-w-2xl rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/5 flex items-center justify-between sticky top-0 bg-slate-900 z-10">
              <button onClick={resetModal} className="text-slate-500 hover:text-white transition-colors"><X size={24} /></button>
              <div className="text-right">
                <h3 className="text-xl font-black text-white">طلب سحب الأرباح</h3>
                <p className="text-slate-400 text-xs">نظام التحويل البنكي والرقمي الدولي</p>
              </div>
            </div>

            <div className="p-6 text-right space-y-6">

              {/* Step 1: اختر الطريقة */}
              {withdrawStep === 'method' && (
                <div className="space-y-4">
                  <div className="bg-slate-800/50 p-5 rounded-3xl border border-white/5">
                    <p className="text-slate-400 text-xs mb-2">إجمالي الرصيد القابل للسحب</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-black text-emerald-400">{convert(totalProfit, selectedCurrency)}</span>
                      <span className="text-slate-500 font-bold uppercase">{selectedCurrency}</span>
                    </div>
                  </div>
                  <p className="text-slate-300 font-bold text-sm">اختر طريقة السحب:</p>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => { setWithdrawMethod('bank'); setWithdrawStep('select'); }}
                      className="flex flex-col items-center gap-3 p-6 rounded-3xl border-2 border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/10 transition-all"
                    >
                      <Building2 size={36} className="text-blue-400" />
                      <span className="font-black text-white">تحويل بنكي</span>
                      <span className="text-slate-400 text-xs">SWIFT / IBAN</span>
                    </button>
                    <button
                      onClick={() => { setWithdrawMethod('wallet'); setWithdrawStep('select'); }}
                      className="flex flex-col items-center gap-3 p-6 rounded-3xl border-2 border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10 transition-all"
                    >
                      <Wallet size={36} className="text-emerald-400" />
                      <span className="font-black text-white">محفظة رقمية</span>
                      <span className="text-slate-400 text-xs">USDT / BNB / BTC</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: اختر البنك / المحفظة */}
              {withdrawStep === 'select' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <button onClick={() => setWithdrawStep('method')} className="text-slate-400 hover:text-white text-xs font-bold flex items-center gap-1">
                      ← رجوع
                    </button>
                    <h4 className="font-black text-white flex-1 text-center">
                      {withdrawMethod === 'bank' ? 'اختر البنك' : 'اختر المحفظة الرقمية'}
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {items.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => { setSelectedItem(item); setWithdrawStep('steps'); }}
                        className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all text-right"
                      >
                        <LogoImg src={item.logo} name={item.name} size={44} />
                        <div className="flex-1">
                          <p className="font-black text-white text-sm">{item.nameAr}</p>
                          <p className="text-slate-400 text-xs mt-0.5">{'country' in item ? item.country : item.name}</p>
                        </div>
                        <span className="text-slate-500 text-xs">←</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 3: الخطوات الرسمية */}
              {withdrawStep === 'steps' && selectedItem && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <button onClick={() => setWithdrawStep('select')} className="text-slate-400 hover:text-white text-xs font-bold">← رجوع</button>
                    <h4 className="font-black text-white flex-1 text-center">الخطوات الرسمية للسحب</h4>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-2xl border border-white/5">
                    <LogoImg src={selectedItem.logo} name={selectedItem.name} size={52} />
                    <div>
                      <p className="font-black text-white">{selectedItem.nameAr}</p>
                      <p className="text-slate-400 text-xs">{'country' in selectedItem ? selectedItem.country : selectedItem.name}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {selectedItem.steps.map((step, i) => (
                      <div key={i} className="flex gap-4 p-4 bg-white/5 rounded-2xl">
                        <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 font-black text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                          {i + 1}
                        </div>
                        <p className="text-slate-300 text-sm leading-relaxed">{step}</p>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => setWithdrawStep('review')}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 text-[#020617] py-4 rounded-2xl font-black text-lg transition-all"
                  >
                    متابعة طلب السحب ←
                  </button>
                </div>
              )}

              {/* Step 4: المراجعة والتأكيد */}
              {withdrawStep === 'review' && selectedItem && (
                <div className="space-y-5">
                  <div className="flex items-center gap-3 mb-2">
                    <button onClick={() => setWithdrawStep('steps')} className="text-slate-400 hover:text-white text-xs font-bold">← رجوع</button>
                    <h4 className="font-black text-white flex-1 text-center">مراجعة الطلب</h4>
                  </div>
                  <div className="bg-slate-800/50 p-5 rounded-3xl border border-white/5 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-4xl font-black text-emerald-400">{convert(totalProfit, selectedCurrency)}</span>
                      <div className="text-right">
                        <p className="text-slate-400 text-xs">مبلغ السحب</p>
                        <span className="text-slate-500 text-sm font-bold uppercase">{selectedCurrency}</span>
                      </div>
                    </div>
                    <div className="h-px bg-white/5" />
                    {[
                      { label: 'المستثمر', value: investor.name },
                      { label: 'طريقة السحب', value: selectedItem.nameAr },
                      { label: 'حالة الرسوم', value: investor.feePaid ? 'مسددة ✅' : 'غير مسددة ⚠️', color: investor.feePaid ? 'text-emerald-400' : 'text-amber-400' },
                    ].map((d, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <span className={`font-bold text-sm ${(d as any).color || 'text-white'}`}>{d.value}</span>
                        <span className="text-slate-500 text-xs">{d.label}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleWithdrawRequest}
                    disabled={sending}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 text-[#020617] py-4 rounded-2xl font-black text-lg transition-all disabled:opacity-50"
                  >
                    {sending ? <RefreshCw className="animate-spin mx-auto" size={24} /> : 'تأكيد طلب السحب'}
                  </button>
                </div>
              )}

              {/* Fee Rejection */}
              {withdrawStep === 'fee_rejection' && (
                <div className="space-y-6 text-center py-4">
                  <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mx-auto">
                    <AlertTriangle size={48} className="text-red-500" />
                  </div>
                  <div>
                    <h4 className="text-2xl font-black text-red-400 mb-3">تعذّر تنفيذ عملية السحب</h4>
                    <p className="text-slate-300 text-sm leading-relaxed max-w-sm mx-auto">
                      لا يمكن تنفيذ عملية السحب في الوقت الحالي بسبب وجود <strong className="text-amber-400">رسوم أرباح غير مسددة</strong> على حسابك. يرجى سداد الرسوم المستحقة أولاً للمتابعة.
                    </p>
                  </div>
                  <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-6">
                    <p className="text-slate-400 text-xs mb-2">مبلغ الرسوم المستحقة</p>
                    <div className="flex items-baseline gap-2 justify-center">
                      <span className="text-4xl font-black text-red-400">{settings.globalFeeAmount.toLocaleString()}</span>
                      <span className="text-slate-500 font-bold text-lg">{settings.globalFeeCurrency}</span>
                    </div>
                    <p className="text-slate-500 text-xs mt-2">يجب سداد هذا المبلغ لتفعيل خاصية السحب</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={resetModal}
                      className="py-3 rounded-2xl font-bold text-slate-400 border border-white/10 hover:bg-white/5 transition-all text-sm"
                    >
                      إغلاق
                    </button>
                    <a
                      href={settings.telegramLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3 rounded-2xl font-black text-[#020617] bg-emerald-500 hover:bg-emerald-400 transition-all text-sm flex items-center justify-center gap-2"
                    >
                      <MessageCircle size={16} /> تواصل مع الإدارة
                    </a>
                  </div>
                </div>
              )}

              {/* Success */}
              {withdrawStep === 'success' && (
                <div className="space-y-6 text-center py-4">
                  <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle size={48} className="text-emerald-500" />
                  </div>
                  <h4 className="text-2xl font-black text-emerald-400">تم إرسال طلب السحب!</h4>
                  <p className="text-slate-400 text-sm max-w-sm mx-auto">
                    سيتم مراجعة طلبك من قِبل الفريق المالي وتنفيذه خلال 24-48 ساعة عمل.
                  </p>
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
