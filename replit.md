# DIFC Dubai Shares — منصة الاستثمار الخليجي

## نظرة عامة
منصة استثمار عربية للأسواق المالية الخليجية (DIFC / DFM). واجهة عربية RTL كاملة، نظام إدارة للمستثمرين، باقات استثمارية، عروض وإعلانات، وإشعارات.

## هيكل المشروع
```
artifacts/
  dubai-shares/    — الواجهة الأمامية (React + Vite + TypeScript)
  api-server/      — الـ API backend (Express + TypeScript + Drizzle ORM)
lib/
  db/              — مكتبة قاعدة البيانات المشتركة (PostgreSQL + Drizzle)
```

## الـ API Endpoints

| الوظيفة | المسار |
|---|---|
| الإعدادات | `GET/PATCH /api/settings` |
| أسعار الصرف | `GET /api/rates` |
| العروض | `GET/POST/PATCH/DELETE /api/offers` |
| الباقات | `GET/POST/PATCH/DELETE /api/packages` |
| الإشعارات | `GET/POST /api/notifications`, `POST /api/notifications/:id/read` |
| المستثمرون | `GET/POST/PATCH/DELETE /api/investors` |
| تسجيل الدخول | `POST /api/investors/login` |
| طلب السحب | `POST /api/withdraw` |

## قاعدة البيانات
PostgreSQL مع Drizzle ORM. جداول: `settings`, `offers`, `packages`, `notifications`, `investors`, `withdrawals`

## حساب تجريبي
- اسم المستخدم: `demo`
- كلمة المرور: `demo1234`

## الشعارات
شعارات البنوك تستخدم Google Favicon API:
`https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://{domain}&size=256`

## التشغيل
```bash
pnpm --filter @workspace/api-server run dev   # API على port 8080
pnpm --filter @workspace/dubai-shares run dev  # Frontend على PORT بيئي
```
