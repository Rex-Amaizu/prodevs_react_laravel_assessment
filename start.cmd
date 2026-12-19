@echo off
setlocal
cd /d "%~dp0"
if exist "%USERPROFILE%\AppData\Local\Programs\ProDevsPHP\php.exe" set "PATH=%USERPROFILE%\AppData\Local\Programs\ProDevsPHP;%PATH%"
echo Open http://127.0.0.1:8123 in your browser. Press Ctrl+C to stop.
php -S 127.0.0.1:8123 -t public
if errorlevel 1 pause
