@echo off
title CM Library - Enterprise Library Management System
echo ========================================================
echo   CM LIBRARY - Enterprise Library Management System
echo   Starting Unified Frontend + Backend Server...
echo ========================================================
echo.
echo Application will be live at: http://localhost:8080
echo Swagger API Docs at:         http://localhost:8080/swagger-ui.html
echo.
echo Default Demo Accounts:
echo   - Super Admin: admin@library.com     / Admin@123
echo   - Librarian:   librarian@library.com / Librarian@123
echo   - Student:     student@library.com   / Student@123
echo   - Faculty:     faculty@library.com   / Faculty@123
echo ========================================================
echo.

set "PATH=C:\Users\akile\tools\apache-maven-3.9.9\bin;C:\Program Files\nodejs;%PATH%"

cd /d "%~dp0backend"
call mvn.cmd spring-boot:run
pause
