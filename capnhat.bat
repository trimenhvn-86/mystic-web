@echo off
chcp 65001 >nul
echo ================================
echo   CAP NHAT TRIMENH.COM LEN GITHUB
echo ================================
echo.

cd /d "%~dp0"

echo [0/4] Kiem tra nguy co chi phi Vercel truoc khi deploy...
where node >nul 2>nul
if %errorlevel%==0 (
  node scripts\kiem-chi-phi.js
  if errorlevel 1 (
    echo.
    echo ============================================
    echo   DUNG: co nguy co chi phi cao - xem loi o tren.
    echo   Gui anh chup man hinh nay cho Claude. KHONG deploy.
    echo ============================================
    pause
    exit /b 1
  )
) else (
  echo   Khong tim thay node tren may, bo qua buoc nay. Vercel van tu kiem khi build.
)
echo.

echo [1/4] Kiem tra thay doi...
git status
echo.

echo [2/4] Them tat ca file thay doi...
git add -A
if errorlevel 1 (
  echo.
  echo ============================================
  echo   LOI o buoc "them file" - xem thong bao do o tren.
  echo ============================================
  pause
  exit /b 1
)
echo.

echo [3/4] Luu lai (commit)...
set /p COMMIT_MSG="Nhap mo ta ngan cho lan cap nhat nay (VD: sua domain www): "
if "%COMMIT_MSG%"=="" set COMMIT_MSG=Cap nhat trimenh.com
git commit -m "%COMMIT_MSG%"
if errorlevel 1 (
  echo.
  echo ============================================
  echo   LOI o buoc "luu lai" - xem thong bao do o tren.
  echo   (Thuong do chua khai bao git config user.email/user.name,
  echo    hoac khong co gi thay doi de luu)
  echo ============================================
  pause
  exit /b 1
)
echo.

echo [4/4] Day len GitHub (Vercel se tu dong build lai)...
git push origin main
if errorlevel 1 (
  echo.
  echo ============================================
  echo   LOI o buoc "day len GitHub" - xem thong bao do o tren.
  echo   (Thuong do dang nhap sai tai khoan GitHub, hoac
  echo    tai khoan chua co quyen ghi vao repo nay)
  echo ============================================
  pause
  exit /b 1
)
echo.

echo ================================
echo   THUC SU DA XONG! Vao Vercel Dashboard
echo   doi 1-2 phut de xem trang thai
echo   "Ready" (mau xanh) la xong.
echo ================================
echo.
pause
