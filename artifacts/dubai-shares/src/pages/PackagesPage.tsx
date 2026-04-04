import { useState, useEffect } from 'react';
import { CheckCircle, ArrowLeft, Phone, MessageCircle, Globe, X } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

interface Package {
  id: number;
  country: string;
  flag: string;
  currency: string;
  subtitle: string;
  capital: string;
  dailyProfit: string;
  totalReturn: string;
  duration: string;
  popular: boolean;
}

const PAGE_BG = '#030810';
const CARD_BG = 'rgba(6,16,32,0.92)';
const CARD_BORDER = 'rgba(255,255,255,0.07)';
const TEXT_PRIMARY = '#dde8ff';
const TEXT_MUTED = 'rgba(200,215,245,0.75)';
const TEXT_FAINT = 'rgba(180,200,235,0.5)';
const GREEN = '#00e076';

function SubscribeModal({ 
  pkg, 
  onClose 
}: { 
  pkg: Package | { country: string; flag: string; subtitle: string; id: string | number }; 
  onClose: () => void 
}) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const content = `طلب اشتراك جديد:
الاسم: ${formData.name}
الهاتف: ${formData.phone}
الباقة/الدولة: ${pkg.subtitle || pkg.country}
المعرف: ${pkg.id}`;

      await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'subscription',
          title: 'طلب اشتراك جديد 📥',
          content: content
        })
      });
      setDone(true);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-emerald-500/30 rounded-3xl p-8 max-w-sm w-full text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto text-3xl">✓</div>
          <h3 className="text-xl font-bold text-white">تم استلام طلبك بنجاح</h3>
          <p className="text-gray-400 text-sm">سيقوم مستشار الاستثمار بالتواصل معك عبر واتساب خلال دقائق لإتمام عملية التفعيل.</p>
          <button onClick={onClose} className="w-full bg-emerald-500 py-3 rounded-xl font-bold text-[#020617]">موافق</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-md overflow-hidden relative shadow-2xl">
        <button onClick={onClose} className="absolute top-4 left-4 text-gray-500 hover:text-white"><X size={20}/></button>
        <div className="p-6 text-right">
          <h3 className="text-xl font-bold text-white mb-1">تأكيد طلب الاشتراك</h3>
          <p className="text-xs text-gray-400 mb-6">يرجى تزويدنا ببيانات التواصل ليقوم قسم التفعيل بخدمتك</p>
          
          <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5 mb-6 text-right">
            <div className="text-[10px] text-gray-500 mb-1">الباقة المختارة</div>
            <div className="font-bold text-emerald-400">{pkg.flag} {pkg.subtitle || pkg.country}</div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[11px] text-gray-300 block mb-1.5">الاسم الكامل</label>
              <input 
                type="text" 
                required 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-right text-sm text-white focus:border-emerald-500 outline-none" 
                placeholder="أدخل اسمك..."
              />
            </div>
            <div>
              <label className="text-[11px] text-gray-300 block mb-1.5">رقم الهاتف (مع مفتاح الدولة)</label>
              <input 
                type="tel" 
                required 
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-right text-sm text-white focus:border-emerald-500 outline-none" 
                placeholder="+966..."
              />
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-emerald-500 py-4 rounded-2xl font-black text-[#020617] text-lg shadow-xl shadow-emerald-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {loading ? 'جاري الإرسال...' : 'تأكيد ودخول المحفظة'}
            </button>
            <p className="text-[9px] text-gray-500 text-center">بضغطك على تأكيد، أنت توافق على شروط وأحكام الاستثمار في دبي شيرز.</p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function PackagesPage() {
  const { settings } = useSettings();
  const [packages, setPackages] = useState<Package[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [otherCountry, setOtherCountry] = useState('');
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState<any>(null);

  useEffect(() => {
    fetch('/api/packages')
      .then(res => res.json())
      .then(data => {
        setPackages(data);
        if (data.length > 0) {
          const firstCountry = data[0].country;
          setSelectedCountry(firstCountry);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const countries = Array.from(new Set(packages.map(p => p.country)));
  const filteredPackages = packages.filter(p => p.country === selectedCountry);
  const currentFlag = packages.find(p => p.country === selectedCountry)?.flag || '🌐';

  const whatsappNumber = settings.contactWhatsApp.replace(/\D/g, '');

  if (loading) return <div className="min-h-screen flex items-center justify-center text-white" style={{ backgroundColor: PAGE_BG }}>جاري التحميل...</div>;

  return (
    <div className="min-h-screen py-4 px-3" style={{ backgroundColor: PAGE_BG }}>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-4 text-right">
          <div className="flex items-center gap-2 mb-1 justify-end">
            <h1 className="text-base font-black shimmer-text">الباقات الاستثمارية</h1>
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: GREEN }}></span>
          </div>
          <p className="text-[11px]" style={{ color: TEXT_MUTED }}>
            عوائد يومية - أسواق الإمارات والخليج
          </p>
        </div>

        {/* Country Selector */}
        <div className="mb-8 overflow-x-auto pb-2 scrollbar-hide">
          <div className="flex flex-row-reverse gap-2 items-center min-w-max">
            {countries.map(country => (
              <button
                key={country}
                onClick={() => { setSelectedCountry(country); setOtherCountry(''); }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                  selectedCountry === country 
                  ? 'bg-emerald-500 text-white border-emerald-400 shadow-lg shadow-emerald-500/20' 
                  : 'bg-slate-800 text-gray-400 border-slate-700 hover:border-slate-500'
                }`}
              >
                {packages.find(p => p.country === country)?.flag} {country}
              </button>
            ))}
            <button
              onClick={() => { setSelectedCountry('Other'); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                selectedCountry === 'Other' 
                ? 'bg-blue-500 text-white border-blue-400 shadow-lg shadow-blue-500/20' 
                : 'bg-slate-800 text-gray-400 border-slate-700 hover:border-slate-500'
              }`}
            >
              🚩 دولة أخرى
            </button>
          </div>
        </div>

        {selectedCountry === 'Other' && (
          <div className="mb-8 text-right bg-slate-800/50 p-6 rounded-2xl border border-blue-500/30">
            <h3 className="text-sm font-bold text-white mb-2">أدخل اسم دولتك</h3>
            <div className="flex gap-2">
              <button 
                onClick={() => setSubscribing({ country: otherCountry || 'دولة غير مدرجة', flag: '🚩', subtitle: 'استثمار دولي', id: 'other' })}
                className="bg-blue-500 px-4 py-2 rounded-lg text-xs font-bold active:scale-95 transition-transform"
              >
                تأكيد
              </button>
              <input 
                type="text" 
                value={otherCountry} 
                onChange={e => setOtherCountry(e.target.value)}
                placeholder="اسم الدولة..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-right text-sm text-white outline-none focus:border-blue-400"
              />
            </div>
            <p className="text-[10px] text-gray-400 mt-2">سنقوم بعرض العروض العالمية المتاحة لدولتك</p>
          </div>
        )}

        {/* Features */}
        <div
          className="rounded-xl p-4 mb-6"
          style={{ backgroundColor: CARD_BG, border: `1px solid ${CARD_BORDER}` }}
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs text-right">
            {[
              'أرباح يومية مضمونة',
              'دعم 24/7',
              'مدة استثمار مرنة',
              'سحب الأرباح يومياً',
              'ضمان استرداد رأس المال',
              'تقارير يومية',
            ].map((f) => (
              <div key={f} className="flex items-center justify-end gap-1.5">
                <span style={{ color: TEXT_MUTED }}>{f}</span>
                <CheckCircle size={13} style={{ color: GREEN, flexShrink: 0 }} />
              </div>
            ))}
          </div>
        </div>

        {/* Country Title */}
        {selectedCountry !== 'Other' && (
           <div className="flex items-center justify-end gap-3 mb-6">
            <div className="text-right">
              <h2 className="text-sm font-black" style={{ color: TEXT_PRIMARY }}>باقات {selectedCountry}</h2>
              <p className="text-[10px]" style={{ color: TEXT_FAINT }}>{filteredPackages[0]?.subtitle || 'أرباح يومية مضمونة'}</p>
            </div>
            <span className="text-3xl">{currentFlag}</span>
          </div>
        )}

        {/* Packages Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-10">
          {filteredPackages.map((pkg) => (
            <div
              key={pkg.id}
              className="rounded-xl p-4 relative"
              style={{
                backgroundColor: CARD_BG,
                border: pkg.popular
                  ? `2px solid ${GREEN}60`
                  : `1px solid ${CARD_BORDER}`,
                boxShadow: pkg.popular ? `0 0 20px ${GREEN}18` : 'none',
              }}
            >
              {pkg.popular && (
                <span
                  className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] px-2 py-0.5 rounded-full font-bold"
                  style={{ backgroundColor: GREEN, color: '#fff' }}
                >
                  الأكثر طلباً 🔥
                </span>
              )}
              <div className="text-right mb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px]" style={{ color: TEXT_FAINT }}>الربح اليومي</span>
                    <div className="text-lg font-bold" style={{ color: GREEN }}>{pkg.dailyProfit}</div>
                    <span className="text-[10px]" style={{ color: GREEN }}>يوم/{pkg.currency}</span>
                  </div>
                  <div>
                    <span className="text-[10px]" style={{ color: TEXT_FAINT }}>رأس المال</span>
                    <div className="text-lg font-bold" style={{ color: TEXT_PRIMARY }}>{pkg.capital}</div>
                    <span className="text-[10px]" style={{ color: TEXT_FAINT }}>{pkg.currency}</span>
                  </div>
                </div>
              </div>

              <div className="text-right text-[10px] space-y-1 mb-3" style={{ color: TEXT_FAINT }}>
                <div>خلال {pkg.duration} — {pkg.currency} {pkg.totalReturn} 📈</div>
                <div>⏰ مدة الاستثمار {pkg.duration}</div>
              </div>

              <button
                onClick={() => setSubscribing(pkg)}
                className="flex items-center justify-center gap-1 w-full py-2 rounded-lg font-bold text-center text-xs transition-colors"
                style={
                  pkg.popular
                    ? { backgroundColor: GREEN, color: '#fff' }
                    : { backgroundColor: 'rgba(93,184,234,0.1)', color: '#5db8ea', border: '1px solid rgba(93,184,234,0.2)' }
                }
              >
                <ArrowLeft size={12} />
                اشترك الآن
              </button>
            </div>
          ))}
          {filteredPackages.length === 0 && selectedCountry !== 'Other' && (
            <div className="col-span-full py-10 text-center text-gray-500">لا توجد باقات متاحة حالياً لهذه الدولة</div>
          )}
           {selectedCountry === 'Other' && (
            <div className="col-span-full py-10 text-center bg-slate-800/20 rounded-2xl border border-dashed border-slate-700">
               <Globe className="mx-auto mb-3 text-gray-600" size={40} />
               <p className="text-sm text-gray-400">يرجى كتابة اسم دولتك للبحث عن أفضل العروض المتاحة لك</p>
            </div>
          )}
        </div>

        {/* Help Section */}
        <div
          className="rounded-xl p-6 text-center mt-4"
          style={{ backgroundColor: CARD_BG, border: `1px solid ${CARD_BORDER}` }}
        >
          <h3 className="font-bold text-sm mb-1" style={{ color: TEXT_PRIMARY }}>هل تحتاج مساعدة في الاختيار؟</h3>
          <p className="text-[11px] mb-4" style={{ color: TEXT_MUTED }}>تواصل مع فريقنا للحصول على نصيحة مجانية</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={settings.telegramLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition-colors"
              style={{ backgroundColor: '#0088cc', color: '#fff' }}
            >
              <MessageCircle size={16} />
              تواصل عبر تيليجرام
            </a>
            <a
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition-colors"
              style={{ backgroundColor: GREEN, color: '#fff' }}
            >
              <Phone size={16} />
              تواصل عبر واتساب
            </a>
          </div>
        </div>

        {subscribing && <SubscribeModal pkg={subscribing} onClose={() => setSubscribing(null)} />}
      </div>
    </div>
  );
}
