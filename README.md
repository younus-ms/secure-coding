# SecureCode Studio

![screenshot](docs/screenshot.png)

---

## العربية

### ما هو المشروع

منصة تمارين عملية لكورس Secure Coding & Data Privacy: مسارات مرتبة على أيام، خطوات يتنفذها المتدرب في المتصفح، ولوحة مدرّب فيها تسجيل المتدربين ومتابعة التقدم والتقييم والحضور وتصدير CSV.

الصورة اللي فوق من التشغيل الفعلي: لوحة المدرّب بعد إنشاء حساب المدرب، وفيها المسار الكامل (113 خطوة) وأبواب اليوم الأول والثاني.

### اللي بيعمل

- مسار تمارين مقسّم على أيام: اليوم الأول (الأساسيات وتحقّق المدخلات) واليوم الثاني (المصادقة والتصريح ومراجعة الكود)، بإجمالي 113 خطوة ظاهرة في اللوحة.
- تسجيل ذاتي للمتدربين من عنوان السيرفر، أو إضافة متدرب يدويًا من لوحة المدرّب.
- لوحة مدرّب: لوحة تسجيل، مصفوفة تقدم، تقييم، حضور، تحديث تلقائي كل 5 ثوانٍ، وتصدير CSV.
- النتائج بتتحقق في متصفح المتدرب، واللوحة بتوضح إنها مؤشر ويحتاج مراجعة الإجابات المكتوبة.
- أول تشغيل بيعمل حساب المدرّب مرة واحدة (اسم المستخدم `trainer`).

### التشغيل

```bash
node server.js             # ثم افتح http://localhost:4000
PORT=4100 node server.js
```

أول فتح: اكتب اسمك وكلمة سر (6 حروف أو أكتر) لإنشاء حساب المدرّب.

### اللي اتجرّب واللي ما اتجرّبش

اتجرّب هنا في 12 ديسمبر 2026 على Node 22.24 لينكس:

- تشغيل السيرفر على بورت 4000، وإنشاء حساب المدرّب من الواجهة، وفتح لوحة المدرّب. الصورة فوق من الجلسة دي.

ما اتجرّبش:

- مافيش متدربين حقيقيين، ولا تنفيذ لخطوات التمارين ولا تصدير CSV.
- ما اتجرّبش على شبكة صف حقيقية ولا على موبايل.
- المحتوى تعليمي، وما اتراجعش مع منهج خارجي في الجلسة دي.

### الملفات الجاهزة على Drive

https://drive.google.com/drive/folders/1DqOZV-EyVgBiekDjevxoC3cQJe6Dfrup

- `securecode-studio-server-v1.zip` نسخة السيرفر
- `securecode-studio.html` نسخة ملف واحد

---

## English

### What this is

A hands-on exercise platform for a Secure Coding and Data Privacy course: day-by-day tracks, steps the trainee completes in the browser, and a trainer panel with registration, progress tracking, evaluation, attendance and CSV export.

The image above is a real run: the trainer panel after creating the trainer account, showing the full track (113 steps) and the Day 1 and Day 2 sections.

### What works

- An exercise track split by day: Day 1 (foundations and input validation) and Day 2 (authentication, authorization and code review), 113 steps shown in the panel.
- Trainee self-registration from the server address, or manual add from the trainer panel.
- Trainer panel: registration board, progress matrix, evaluate, attendance, a refresh every 5 seconds, and CSV export.
- Results are checked in the trainee's browser, and the panel says they are a guide and that written answers need review.
- The first start creates the trainer account once (username `trainer`).

### How to run

```bash
node server.js             # then open http://localhost:4000
PORT=4100 node server.js
```

First open: enter a name and a password (6 characters or more) to create the trainer account.

### What was tested and what was not

Tested here on December 12, 2026, on Node 22.24 on Linux:

- Ran the server on port 4000, created the trainer account through the interface, and opened the trainer panel. The image above is that session.

Not tested:

- No real trainees, no exercise step was executed end to end, and the CSV export was not exercised.
- Not tested on a real classroom network or on a phone.
- The content is teaching material and was not reviewed against an external curriculum in this session.

### Files on Drive

https://drive.google.com/drive/folders/1DqOZV-EyVgBiekDjevxoC3cQJe6Dfrup

- `securecode-studio-server-v1.zip`: the server build
- `securecode-studio.html`: the single-file build
