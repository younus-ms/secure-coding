# SecureCode Studio: server edition (trainer panel)

The same 31 guided exercises, plus trainee registration and a trainer control panel. No dependencies, no internet needed.

## Run (trainer's Windows PC)
1. Unzip to a folder, for example `C:\securecode`.
2. Install Node.js 18 or newer (check with `node -v`). There is no npm install.
3. Double-click `start-windows.bat` (or run `set HOST=0.0.0.0`, `set PORT=4000`, `node server.js` in CMD).
4. The console prints addresses such as `http://192.168.1.20:4000`. The trainer opens `http://localhost:4000`. Trainees open the IP address from a computer or phone on the same network.
5. If trainees cannot connect: Windows Security > Firewall > Allow an app > allow Node.js on Private networks. Disconnect VPNs.

بالعربي باختصار: فك الضغط، ثبّت Node.js، دوس دبل كليك على start-windows.bat، افتح localhost:4000 كمدرب، وادي المتدربين عنوان الـ IP اللي بيظهر في الشاشة.

## First use
- The first person to open the page creates the **trainer account** (username is always `trainer`). Do this yourself before sharing the address.
- Trainees register themselves (full name, username, password) or you add them in the panel.

## Trainer panel (sidebar > Trainer panel)
- **Registration board**: everyone registered, when they joined, last activity, progress and solved steps, live (refresh every 5 s). Open or close self-registration. Add trainees manually.
- **Progress matrix**: trainees x 31 exercises, colour coded.
- **Evaluate**: pick a trainee. See per-exercise done/solved counts and their written and code answers. Give an overall score (0-100) and comment, and a score and comment per exercise. Trainees see your scores and comments in their own sidebar and exercise pages. Reset a password, clear progress, delete a trainee, download a Markdown report.
- **Attendance**: tick Day 1 to Day 4 per trainee.
- **Export CSV** for Excel: progress, attendance, scores, comments.

## Good to know
- Everything is stored in `data\db.json`. Back it up. To reset everything, stop the server and delete it.
- Trainee progress is saved to the server a moment after every step, so they can continue from another device.
- Steps are checked in the trainee's browser (coding tests run there). A technical trainee could tamper with their own results, so use the answers you can read and your own evaluation for the final mark.
- Passwords are stored hashed (scrypt). Traffic is plain HTTP on your local network: use it on a trusted LAN, not the public internet.
- The single-file version (`securecode-studio.html`) still works without a server but has no accounts or trainer panel.
