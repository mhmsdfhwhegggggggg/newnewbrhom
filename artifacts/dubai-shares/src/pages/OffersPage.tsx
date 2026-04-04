import { useState, useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';

interface Offer {
  id: number;
  title: string;
  content: string;
  time: string;
  views: string;
  pinned: boolean;
}

const PAGE_BG = '#030810';
const CARD_BG = 'rgba(6,16,32,0.92)';
const CARD_BORDER = 'rgba(255,255,255,0.07)';
const TEXT_PRIMARY = '#dde8ff';
const TEXT_MUTED = 'rgba(200,215,245,0.75)';
const TEXT_FAINT = 'rgba(180,200,235,0.5)';
const GREEN = '#00e076';

export default function OffersPage() {
  const { settings } = useSettings();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/offers')
      .then(res => res.json())
      .then(data => {
        setPackages(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Helper setPackages was a typo in my thought, fixing it to setOffers
  const setPackages = (data: Offer[]) => setOffers(data);

  const renderContent = (content: string) =>
    content.replace(/https?:\/\/t\.me\/\S+/gi, settings.telegramLink);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-white" style={{ backgroundColor: PAGE_BG }}>جاري التحميل...</div>;

  return (
    <div className="min-h-screen py-4 px-3" style={{ backgroundColor: PAGE_BG }}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-right mb-5">
          <div className="flex items-center gap-2 justify-end mb-1">
            <h1 className="text-base font-black shimmer-text flex items-center gap-2">
              📢 العروض والإعلانات
            </h1>
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: GREEN }}></span>
          </div>
          <p className="text-[11px]" style={{ color: TEXT_MUTED }}>جميع الاعلانات والعروض تظهر هنا تلقائياً</p>
        </div>

        {/* Live status */}
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => window.location.reload()} className="text-xs flex items-center gap-1" style={{ color: TEXT_FAINT }}>
            🔄 تحديث
          </button>
          <div className="flex items-center gap-2 text-xs">
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: GREEN }}></span>
            <span style={{ color: GREEN }}>مباشر — يتحدث باستمرار</span>
          </div>
        </div>

        {/* Messages */}
        {offers.map((msg, i) => (
          <div
            key={msg.id}
            className="rounded-xl p-5 mb-3 text-right"
            style={{ backgroundColor: CARD_BG, border: `1px solid ${CARD_BORDER}` }}
          >
            <div className="flex items-start justify-end gap-2 mb-2">
              <h3 className="font-bold text-sm" style={{ color: TEXT_PRIMARY }}>{msg.title}</h3>
              {msg.pinned && <span style={{ color: TEXT_FAINT }}>📌</span>}
              <span style={{ color: TEXT_FAINT }}>🔒</span>
            </div>
            <div className="text-xs leading-relaxed whitespace-pre-line" style={{ color: TEXT_MUTED }}>
              {renderContent(msg.content)}
            </div>
            <div className="text-[10px] mt-2 flex items-center justify-end gap-2" style={{ color: TEXT_FAINT }}>
              <span>👁 {msg.views}</span>
              <span>•</span>
              <span>{msg.time}</span>
            </div>
          </div>
        ))}
        {offers.length === 0 && (
          <div className="py-20 text-center text-gray-500">لا توجد عروض حالياً</div>
        )}
      </div>
    </div>
  );
}

