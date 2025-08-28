# سونا للتوظيف — نسخة احترافية (JWT + PDF + CSV + توقيع)

## الجديد في 1.1.0
- ✅ **JWT** بدل جلسات الذاكرة (أمان واستمرارية أفضل)
- ✅ **فاتورة PDF** لكل عقد مع الشعارات/التواقيع وإخفاء الرقم الضريبي اختياريًا
- ✅ **تصدير CSV** للعقود ولمبيعات الموظفين
- ✅ **لوح توقيع رقمي** للكفيل وللمكتب، يحفظ كصور ويرد إدراجها بالفاتورة

## التشغيل
```bash
npm install
npm run init-db
# ضع JWT_SECRET في ملف .env (اختياري، وإلا قيمة افتراضية)
npm start
# http://localhost:8080/login.html  (admin/admin)
```

## متغيرات البيئة المهمة
- `JWT_SECRET` سر توقيع التوكن (ضروري للإنتاج)
- `DB_PATH` مسار SQLite (على Render استخدم `/data/data.db`)
- `UPLOAD_DIR` مسار رفع الملفات (على Render استخدم `/data/uploads`)
- `VAT_PERCENT` نسبة الضريبة الافتراضية

## Render
- Build: `npm install`
- Start: `node server.js`
- Disk على `/data` + Env: `JWT_SECRET, DB_PATH, UPLOAD_DIR, VAT_PERCENT`
- Health: `/healthz`

## ملاحظات
- لإخفاء الرقم الضريبي في الفاتورة من الواجهة فعل "إخفاء الرقم الضريبي" وسيُمرَّر كـ query أثناء التحميل.


**مهم على Render:** النسخة هذه مثبتة على Node 20.x عبر `engines` و `.nvmrc` لتجنّب أخطاء better-sqlite3.