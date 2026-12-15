<div dir="rtl">

# SecureCode Studio

</div>

# SecureCode Studio

> **تمارين عملية في الأمن السيبراني وحماية البيانات، بالعربي والإنجليزي.**
>
> Hands-on secure coding and data privacy exercises, in Arabic and English.

<div dir="rtl">

## عن المشروع

منصة تمارين لكورس Secure Coding & Data Privacy: ٤ أيام و٤١ تمرين و١٥٣ خطوة، من تحليل السبب الجذري لثغرة لحد تصميم API آمن وسياسة وصول وموافقة على البيانات. المتدرب بيشتغل في المتصفح ويتقدّم خطوة بخطوة، ولوحة المدرّب بتتابع التقدم والحضور والتقييم وتصدّر CSV. موجّهة للمدرّبين والشركات اللي بتدرّب فرق تطوير.

</div>

## About

An exercise platform for a Secure Coding & Data Privacy course: four days, 41 exercises and 153 steps, from root-cause analysis of a vulnerability to designing a safe API and an access and privacy policy. Trainees work in the browser step by step, and the trainer panel tracks progress, attendance, scoring and CSV export. Built for trainers and companies training development teams.

<div dir="rtl">

## لقطات من التطبيق

</div>

<table>
<tr><td align="center"><img src="docs/screenshots/01-overview.png" width="440" alt="Overview and tracks"><br><sub>نظرة عامة والمسارات · Overview and tracks</sub></td><td align="center"><img src="docs/screenshots/02-exercise.png" width="440" alt="Root cause exercise"><br><sub>تمرين تحليل السبب الجذري · Root cause exercise</sub></td></tr>
<tr><td align="center"><img src="docs/screenshots/03-owasp.png" width="440" alt="OWASP Top 10 exercise"><br><sub>تمرين OWASP Top 10 · OWASP Top 10 exercise</sub></td><td align="center"><img src="docs/screenshots/04-idor.png" width="440" alt="IDOR exercise"><br><sub>تمرين IDOR · IDOR exercise</sub></td></tr>
<tr><td align="center"><img src="docs/screenshots/05-quiz.png" width="440" alt="Day 1 checkpoint"><br><sub>اختبار اليوم الأول · Day 1 checkpoint</sub></td><td align="center"><img src="docs/screenshots/06-mobile.png" width="440" alt="Mobile view"><br><sub>على الموبايل · Mobile view</sub></td></tr>
</table>

<div dir="rtl">

## المزايا

- ٤١ تمرين و١٥٣ خطوة: ٣١ تمرين على الأيام الأربعة + ١٠ معامل فردية (Individual Labs) بمحاكي تنفيذ داخل المتصفح
- أنواع تمارين متنوعة: تصنيف، تحليل كود، كتابة نتيجة، اختبارات قصيرة
- تقدم محفوظ محليًا في المتصفح
- لوحة مدرّب: تسجيل متدربين، تقدم، تقييم، حضور، تصدير CSV
- يعمل بدون سيرفر من ملف واحد، أو مع سيرفر لإدارة الصف
- عربي/إنجليزي

</div>

## Features

- 41 exercises and 153 steps: 31 across the four days plus 10 Individual Labs with an in-browser execution simulator
- Mixed exercise types: sorting, code review, written findings, short quizzes
- Progress saved locally in the browser
- Trainer panel: trainee registration, progress, scoring, attendance, CSV export
- Runs serverless from a single page, or with a server for class management
- Arabic/English

<div dir="rtl">

## التشغيل

</div>

```bash
node server.js          # http://localhost:4000
# or open public/index.html directly for solo practice
```

<div dir="rtl">

فتح `public/index.html` مباشرة بيدي التمارين كلها بدون تسجيل.

</div>

Opening `public/index.html` directly gives all exercises with no sign-in.

## النسخة المفردة (بدون سيرفر) · Standalone single-file build

<div dir="rtl">

`standalone/securecode-studio-standalone-1.0.2.html` ملف واحد فيه التمارين كلها (٤١ تمرين و١٥٣ خطوة)، نفس تمارين نسخة السيرفر. نزّله وافتحه في المتصفح على طول: مفيش حساب، مفيش تسجيل، ومفيش سيرفر — كل حاجة بتشتغل جوه الصفحة، وتقدم المتدرب بيتحفظ في المتصفح، وزرار «Export my answers» بيصدّر إجاباته.

</div>

`standalone/securecode-studio-standalone-1.0.2.html` is one file holding every exercise (41 exercises, 153 steps) — the same exercises as the server build. Download it and open it in a browser: no account, no registration and no server; everything runs inside the page, progress is saved in the browser, and "Export my answers" exports the trainee's answers.

<div dir="rtl">

**طريقة الفتح:** نزّل الملف (زرار `Download raw file`) وبعدين دبل كليك عليه، أو اسحبه على نافذة المتصفح. ينفع تحطه على فلاشة أو تنسخه على أجهزة المتدربين. لو محتاج تسجيل المتدربين ولوحة المدرّب، استخدم نسخة السيرفر.

</div>

**How to open:** download the file (`Download raw file`), then double-click it or drag it into a browser window. It can go on a USB stick or be copied to each trainee's machine. For trainee registration and the trainer panel, use the server build.

<div dir="rtl">

## المعامل الفردية (Individual Labs)

قسم إضافي فيه ١٠ معامل فردية (L1–L10): المتدرب بيهاجم تطبيق ضعيف من كونسول جوه الصفحة، بعدين يصلح الكود في محرر، والمحاكي بيجرب على كوده هجمات وطلبات عادية ويقول عدّى ولا لا. المواضيع: SQL Injection، XSS، IDOR، تخزين كلمات المرور، Brute Force، صيد الأسرار، Path Traversal، إخفاء بيانات البطاقات، Mass Assignment، وتسريب البيانات في اللوجات. المحاكي نموذج تعليمي صغير، مش أدوات حقيقية.

</div>

## Individual Labs

Ten solo labs (L1–L10): the trainee attacks a deliberately weak target from a console inside the page, then fixes the code in an editor, and the simulator fires a set of attacks and normal requests at their code. Topics: SQL injection, XSS, IDOR, password storage, brute force, secrets hunt, path traversal, card masking, mass assignment, and PII in logs. The simulators are small teaching models, not real tools.


<div dir="rtl">

## حساب المدرب

- أول تشغيل: افتح `http://localhost:4000` من نفس جهاز السيرفر واعمل حساب المدرب (اسم المستخدم `trainer`). الحساب بيتعمل من الجهاز ده بس، فمتدرب على الشبكة ما يقدرش يحجزه.
- تغيير كلمة السر وإنت داخل: زر «Change password» في الشريط الجانبي.
- الدخول بعد كده: اسم المستخدم `trainer` (بالحروف الإنجليزية)، مش اسمك. لو كتبت اسم المدرب نفسه السيرفر بيقبله برضه بنفس كلمة السر.
- نسيت كلمة السر: أوقف السيرفر واعمل `node reset-trainer.js`، وبعدين اعمل الحساب من جديد.
- لو حصلت مشكلة: `node doctor.js` من مجلد البرنامج بيقول إصدار النسخة، مسار ملف البيانات، هل المجلد قابل للكتابة، هل الحساب محفوظ، وهل في نسخة تانية شغالة على نفس المنفذ.
- `data/db.json` فيه الحسابات والجلسات: ما تشاركوش مع حد.

</div>

## Trainer account

- First run: open `http://localhost:4000` on the machine running the server and create the trainer account (the username is always `trainer`). Only that machine can create it, so a trainee on the network cannot claim it.
- To change the password while signed in, use **Change password** in the sidebar.
- Signing in later: the username is `trainer`, not your own name. Typing the trainer's name is accepted too, with the same password.
- Forgot the password: stop the server, run `node reset-trainer.js`, then create the account again.
- When something looks wrong: `node doctor.js` in the program folder prints the build version, the data file path, whether the folder is writable, whether the trainer account is saved, and whether another copy is running on the same port.
- `data/db.json` holds the accounts and login sessions: do not share it.

## Tech stack

Node.js, HTML/CSS/JavaScript, JSON storage

---

<div dir="rtl">

الملفات التنفيذية الجاهزة (APK / HTML مبني / ZIP) تُطلب من صاحب المشروع.

</div>
