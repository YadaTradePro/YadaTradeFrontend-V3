@echo off
REM تغییر دایرکتوری به محل پروژه فرانت اند
cd /d "D:\Mahdi\New Backend\V-3\YadaTradepro-frontend-main"

REM اجرای دستور توسعه Next.js در یک پنجره جدید
start cmd /k "npm run dev"

REM صبر کردن برای اطمینان از بالا آمدن سرور Next.js (اختیاری، اما توصیه می شود)
timeout /t 5 /nobreak

REM باز کردن مرورگر Microsoft Edge با آدرس لوکال
start msedge "http://localhost:3000"

exit