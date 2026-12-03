@echo off
rem Lance l'application en local :
rem  - base MariaDB de XAMPP sur le port 3307 (le 3306 est pris par le service MySQL80)
rem  - PHP 8.3 portable dans C:\php83 (Laravel 13 exige PHP 8.3, XAMPP n'a que 8.2)
cd /d "%~dp0"

netstat -ano | findstr ":3307 " | findstr "LISTENING" >nul
if errorlevel 1 (
    echo Demarrage de MariaDB XAMPP sur le port 3307...
    start "" /min "C:\xampp\mysql\bin\mysqld.exe" --defaults-file=C:\xampp\mysql\bin\my.ini --standalone
    timeout /t 5 /nobreak >nul
)

set "PATH=C:\php83;%PATH%"
start "" http://127.0.0.1:8093
php artisan serve --host=127.0.0.1 --port=8093 --no-reload
pause
