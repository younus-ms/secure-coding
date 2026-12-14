# SecureCode Studio 1.0.1 — إصلاح حساب المدرب / Admin account fixes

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
