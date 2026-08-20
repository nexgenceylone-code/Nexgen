============================================================
NEXGEN CEYLON - cPANEL NODE.JS DEPLOYMENT GUIDE
============================================================

මේ පද්ධතිය සජීවීව cPanel එකේ (Node.js) ධාවනය කිරීම සඳහා පහත පියවර අනුගමනය කරන්න.

පියවර 1: ගොනු අප්ලෝඩ් කිරීම (Upload Files)
----------------------------------------
ඔබේ cPanel ගිණුමේ File Manager වෙත ගොස් ඔබගේ ව්‍යාපෘතිය (Project) සඳහා ෆෝල්ඩරයක් සාදාගන්න.
ඔබගේ ව්‍යාපෘතියේ සියලුම ගොනු (node_modules හැර) එම ෆෝල්ඩරයට අප්ලෝඩ් කරන්න.
(ZIP කර අප්ලෝඩ් කර, පසුව Extract කර ගැනීම වඩාත් පහසු වේ.)

පියවර 2: Node.js App එකක් සෑදීම (Setup Node.js App)
------------------------------------------------
1. cPanel හි "Setup Node.js App" වෙත යන්න.
2. "Create Application" බොත්තම ඔබන්න.
3. Node.js version එක 18 හෝ ඉහළ එකක් තෝරන්න.
4. "Application mode" එක "Production" ලෙස තෝරන්න.
5. "Application root" සඳහා ඔබ ගොනු අප්ලෝඩ් කළ ෆෝල්ඩරයේ නම ලබා දෙන්න.
6. "Application URL" සඳහා ඔබගේ ඩොමේන් එක හෝ සබ්-ඩොමේන් එක තෝරන්න.
7. "Application startup file" සඳහා "app.js" ලෙස ලබා දෙන්න. (මෙම ගොනුව දැනටමත් සාදා ඇත)
8. "Create" බොත්තම ඔබන්න.

පියවර 3: පැකේජ ස්ථාපනය සහ බිල්ඩ් කිරීම (Install & Build)
------------------------------------------------------
"Setup Node.js App" පිටුවේම ඔබ සෑදූ ඇප් එක පෙනෙනු ඇත.
1. ඇප් එක නවත්වන්න ("Stop App").
2. "Run NPM command" යන තැන "install" ලෙස ටයිප් කර "Run" ඔබන්න. (මෙය ස්වල්ප වේලාවක් ගතවනු ඇත).
3. නැවතත් "Run NPM command" යන තැන "run build" ලෙස ටයිප් කර "Run" ඔබන්න. (මෙය ඉතා වැදගත්! මෙය මගින් dist/server.cjs ගොනුව සාදනු ලබයි).
4. අවසානයේ ඇප් එක නැවත ආරම්භ කරන්න ("Start App").

පියවර 4: දත්ත ගබඩාව සම්බන්ධ කිරීම (Database Connection - MySQL)
---------------------------------------------------------------
1. cPanel හි "MySQL® Databases" හරහා නව ඩේටාබේස් එකක් (Database) සහ යුසර් කෙනෙක් (User) සාදාගන්න.
2. ඇප් එකේ Environment Variables (.env ගොනුවක් සෑදීමෙන් හෝ cPanel හි Environment Variables කොටසින්) ලබා දෙන්න:
   DB_TYPE=mysql
   DB_HOST=127.0.0.1
   DB_USER=ඔබේ_mysql_user
   DB_PASSWORD=ඔබේ_mysql_password
   DB_NAME=ඔබේ_mysql_database_name
   DB_PORT=3306

වැදගත් සටහන:
-------------
- Phusion Passenger විසින් ස්වයංක්‍රීයව අදාල PORT එක ලබා දෙනු ඇත. app.js ගොනුව මගින් එය නිවැරදිව හඳුනාගනී.
- ඔබ යම් වෙනසක් (code update) කළහොත්, නැවතත් `npm run build` කර "Restart" කළ යුතුය.
