# SecureCode Studio — سجل التغييرات / Changelog

## 1.0.3 — «الباسورد مش بيتخزن» كانت شاشة الدخول / "the password does not stick" was the sign-in screen

**اللي كان:** بعد إنشاء حساب المدرب، لو قفلت المتصفح وفتحته تاني بتظهر شاشة «Sign in»
وفيها خانة Username، ومافيش حاجة بتقول إن اسم المستخدم لازم يكون trainer. اللي بيكتب
اسمه (أو admin) بياخد «Wrong username or password» كل مرة، فيبدو إن الباسورد مش
اتحفظ. الباسورد كان محفوظ فعلاً في كل الحالات اللي اتجربت.

**What happened:** after the trainer account was created, closing the browser and coming
back showed the "Sign in" screen with a Username field, and nothing on it said the
username has to be `trainer`. Anyone who typed their own name (or admin) got "Wrong
username or password" every time, which looks exactly like a password that was never
saved. The password was in fact stored in every case tested.

**اللي اتعمل / What was done:**
- شاشة الدخول بقت بتقول صريح: «Trainer: the username is trainer, not your name» ومعاها
  زر «Sign in as trainer» بيملا الخانة.
- السيرفر بقى يقبل اسم المدرب نفسه كبديل عن trainer بنفس الباسورد.
- رسالة الخطأ بقت بتوضّح مين يدخل بإيه.
- إصدار النسخة ظاهر على شاشة الدخول، وفي الشريط الجانبي، وفي لوحة المدرب مع مسار
  ملف البيانات — صورة واحدة بقت كافية لتحديد النسخة والملف.
- السيرفر بيقول وقت التشغيل هل مجلد البيانات قابل للكتابة، وبيطبع اسم حساب المدرب لو
  موجود (وده اللي بيفرّق بين «مش محفوظ» و«بتدخل غلط»).
- `doctor.js` جديد: أمر واحد يطبع الإصدار، مسار الملف، صلاحية الكتابة، محتوى الملف،
  وهل في نسخة تانية شغالة على نفس المنفذ.
- الزيب مابقاش فيه `data/db.json` خالص: مجلد البيانات بيتعمل أول تشغيل. كده فك الضغط
  فوق نسخة قديمة ما بيمسحش حساب المدرب ولا بيانات المتدربين.
  / The ZIP no longer contains `data/db.json` at all; the data folder is created on
  first run, so extracting over an older copy cannot wipe the trainer account or
  trainee data.
- START-SERVER.txt: رقم الإصدار القديم (1.0.1) اتصلح، واتضاف شرح الدخول و doctor.js.

**التحقق / Verified:** في Chrome حقيقي على نسخة مستخرجة من جديد: إنشاء الحساب، قفل
التبويب، الدخول بالاسم (بقى بينجح)، الدخول بـ trainer، إعادة تشغيل السيرفر والدخول تاني،
وتسجيل متدرب ودخوله. و doctor.js اتجرب على مجلد جديد، على مجلد فيه حساب، وعلى مجلد
غير قابل للكتابة.


## 1.0.2 — رجوع المعامل الفردية / the Individual Labs are back

**اللي كان:** النسخة اللي اتسلّمت في 13 ديسمبر (1.0.0) فيها 31 تمرين و113 خطوة. نسخة 25 نوفمبر
كانت 41 تمرين و153 خطوة، وفيها قسم «Individual Labs» بعشرة معامل ومحاكي تنفيذ. القسم ده
ماكانش في 1.0.0.

**What happened:** the build shipped on 13 December (1.0.0) had 31 exercises and 113 steps.
The 25 November build had 41 and 153, including the "Individual Labs" section with ten labs
and an execution simulator. That section was missing from 1.0.0.

**اللي اتعمل:** الملف الأصلي بتاع 25 نوفمبر ماكانش متحفوظ (ما اترفعش على درايف، والنسخة اللي
اتبعتت على واتساب مش متاحة)، فالمعامل العشرة اتبنت من جديد على نفس المواصفات المسجلة:
كل معمل 4 خطوات (شرح، هجوم من كونسول، إصلاح الكود مع فحص، سؤال)، والمحاكي بيجرب على كود
المتدرب هجمات وطلبات عادية. الإجمالي بقى 41 تمرين و153 خطوة، وإصلاحات حساب المدرب كلها
موجودة زي ما هي.

**What was done:** the original 25 November file was not kept (never uploaded to Drive, and the
copy sent on WhatsApp is no longer available), so the ten labs were rebuilt to the recorded
spec: four steps each (briefing, attack from a console, fix the code and pass the checks, lesson
question), with the simulator firing attacks and normal requests at the trainee's code. The build
is now 41 exercises / 153 steps, and every admin-account fix is intact.

**التحقق:** كل معمل في المتصفح: الهجوم بينجح على الكود الضعيف، الكود المبدئي بيفشل في الفحص،
الحل المرجعي بيعدّي كل الفحوصات، والسؤال صح. ومسار المدرب كله اتعاد اختباره بعد الدمج.

**Verified in a browser:** for every lab the attack succeeds on the vulnerable target, the
starting code fails the checks, the reference fix passes all of them, and the lesson question
is correct. The whole admin flow was re-tested after the merge.

المعامل: L1 SQL Injection، L2 XSS، L3 IDOR، L4 تخزين كلمات المرور، L5 Brute Force،
L6 صيد الأسرار (تيرمينال مصغر)، L7 Path Traversal، L8 إخفاء بيانات البطاقات،
L9 Mass Assignment، L10 تسريب البيانات في اللوجات.

## 1.0.1 — إصلاح حساب المدرب / Admin account fixes

مراجعة حساب المدرب من الإنشاء للخروج، متجرّبة في متصفح حقيقي على نسخة السيرفر
والنسخة المفردة. كل بند تحت فيه الحالة اللي كانت، واللي اتعمل.
Review of the trainer account from creation to sign-out, tested in a real browser
on the server build and the single-file build. Each item states the problem and the fix.

## المشاكل اللي اتصلحت / Fixed

1. **الملف data/db.json بيتسلّم وفيه حساب مدرب جاهز وتوكنات دخول شغّالة.**
   يعني أول تشغيل ما بيعرضش شاشة إنشاء الحساب، وأي حد معاه النسخة أو الريبو يقدر
   يدخل كمدرب من غير باسورد. اتأكدت: توكن من الريبو العام رجّع 200 على /api/trainees.
   / The shipped data file already contained a trainer account and two live session
   tokens, so first run never offered account creation and anyone holding the build
   or the repo could sign in as trainer without a password (verified: 200 on
   /api/trainees with the token committed in the public repo).
   **الإصلاح:** ملف بيانات فاضي في النسخة، والريبو ما بقاش بيتتبّع فيه db.json
   (‎.gitignore)، والجلسات بتتمسح عند إنشاء الحساب.
   **Fix:** clean data file in the build, the repo no longer tracks db.json
   (.gitignore), and sessions are cleared when the account is created.

2. **مفيش طريقة تخزّن أو تغيّر باسورد المدرب.** مفيش endpoint ولا زر ولا استرجاع؛
   الطريقة الوحيدة كانت تعديل db.json بإيدك.
   / There was no way to set or change the trainer password: no endpoint, no button,
   no recovery. The only route was hand-editing db.json.
   **الإصلاح:** `POST /api/trainer/password` (بيطلب الباسورد الحالي) وزر
   «Change password» في الشريط الجانبي، وسكربت `node reset-trainer.js` للاسترجاع.
   **Fix:** new endpoint + "Change password" button in the sidebar + `reset-trainer.js`.

3. **«الباسورد مش بتتخزن» لما مجلد data مش قابل للكتابة** (فولدر محمي، الملف مفتوح
   في برنامج تاني، أو نسخة على درايف/شبكة). اللي كان بيحصل: إنشاء الحساب بيرجع
   «Bad request.» بدون سبب، الحساب بيفضل في الذاكرة فالمحاولة التانية بتقول
   «Trainer account already exists»، والدخول نفسه بيرجع 400، وبعد إعادة التشغيل
   مفيش أي حساب. اتجرّب واتأكد.
   / The password was silently lost whenever the data folder was not writable:
   creation answered a bare "Bad request.", left a phantom in-memory account
   ("already exists" on the next try), login also failed with 400, and after a
   restart no account existed. Reproduced and verified.
   **الإصلاح:** كتابة للملف مع بديل لو الـrename اتفشل (ويندوز)، وتراجع للحالة
   الأخيرة المحفوظة لو الكتابة فشلت، ورسالة 500 بتقول الملف والسبب، وسطر في
   الطرفية. مفيش حساب وهمي بقى.
   **Fix:** write with a fallback when the rename is refused, roll back to the last
   saved state on failure, a 500 that names the file and the reason, and a console
   line. No more phantom account.

4. **أي متدرب على الشبكة كان يقدر يحجز حساب المدرب** في أول تشغيل أو بعد التصفير.
   / Any trainee on the network could claim the trainer account on first run or
   after a reset (verified: setup accepted from the LAN address).
   **الإصلاح:** الإنشاء من جهاز السيرفر نفسه بس، إلا لو شغّلت
   `ALLOW_REMOTE_SETUP=1`.
   **Fix:** creation only from the machine running the server unless
   `ALLOW_REMOTE_SETUP=1`.

5. **توكن دخول قديم كان بيرجع يشتغل بعد تصفير الحساب وإعادة إنشائه.**
   / An old trainer token became valid again after the account was reset and
   recreated (verified: 200 with a token from the previous account).
   **الإصلاح:** إنشاء الحساب بيمسح كل الجلسات، وتغيير الباسورد بيسيّب جلستك
   الحالية بس.
   **Fix:** creating the account clears every session; changing the password keeps
   only your current session.

6. **قفل الدخول كان بالـIP بس:** 8 محاولات غلط من جهاز واحد بتقفل كل الناس على نفس
   العنوان، حتى الباسورد الصح (اتأكد: 429).
   / Login lockout was per address only: 8 wrong tries locked out everyone on that
   address, including a correct password (verified: 429).
   **الإصلاح:** العدّ لكل (عنوان + اسم مستخدم)، مع سقف أعلى للعنوان.
   **Fix:** counted per address + username, with a looser cap per address.

7. **درجة التقييم كانت بتقبل أي نص** وتتحوّل لقيمة فاضية. بقت بترجع 400.
   / A score accepted any text and turned into an empty value. Now 400.

8. **مفتاح التمرين في التقييم كان بيقبل أي نص** (مدخل لتلويث prototype). بقى محدود.
   / The exercise key in an evaluation accepted any string (a prototype-pollution
   surface). Now restricted.

9. **الجلسات المنتهية كانت بتفضل في db.json للأبد.** بقت بتتنضّف.
   / Expired sessions were kept in db.json forever. Now pruned.

10. **START-SERVER.txt كان بيقول إن أول تشغيل «بينشئ حساب مدير أو توكن ويطبعه في
    الطرفية»** وده مش صحيح. اتصلح، واتضافت خطوات الاسترجاع وتحذير من مشاركة
    db.json.
    / START-SERVER.txt claimed the first run prints an admin account or token. It
    never did. Corrected, with the recovery steps and a warning not to share
    db.json.

## اللي اتساب زي ما هو / Left as is

- **النسخة المفردة (public/index.html) وتطبيق APK:** مفيش حساب ولا تسجيل ولا لوحة
  مدرّب أصلاً. التطبيق بيحمّل الملف من `file:///android_asset/index.html` ومفيش
  فيه صلاحية إنترنت، فمستحيل يوصل لسيرفر الفصل. تحويله لعميل للسيرفر محتاج بناء
  APK جديد وإعداد عنوان السيرفر.
  / The single-file build and the APK have no account, registration or trainer
  panel at all. The app loads the page from file:///android_asset and has no
  INTERNET permission, so it can never reach the class server. Making it a client
  needs a new Android build and a server-address setting.
- **الجلسة لكل تابة:** فتح تاب جديد بيطلب دخول تاني (sessionStorage). مقصود، وأأمن.
  / Sessions are per tab: a new tab asks you to sign in again. Intentional, safer.
- **المتدرب مش بيغيّر باسورده بنفسه**؛ المدرب هو اللي بيعمل reset. مقصود للفصل.
  / Trainees cannot change their own password; the trainer resets it. Intentional.
- **HTTP عادي على الشبكة المحلية.** للإنتاج حطّه ورا HTTPS.
  / Plain HTTP on the LAN. Put it behind HTTPS for real use.
