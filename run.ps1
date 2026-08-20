# ========================================================
#   CM LIBRARY - Enterprise Library Management System
#   Single-Port Unified Frontend + Backend Launcher
# ========================================================

$Host.UI.RawUI.WindowTitle = "CM Library Server (http://localhost:8080)"

Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  CM LIBRARY - Enterprise Library Management System     " -ForegroundColor Green
Write-Host "  Starting Unified Frontend + Backend Server...         " -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host ">> Web Application:  http://localhost:8080" -ForegroundColor Yellow
Write-Host ">> Swagger API Docs: http://localhost:8080/swagger-ui.html" -ForegroundColor Yellow
Write-Host ""
Write-Host "Default Demo Credentials:" -ForegroundColor White
Write-Host "  [Super Admin]  admin@library.com     / Admin@123" -ForegroundColor Gray
Write-Host "  [Librarian]    librarian@library.com / Librarian@123" -ForegroundColor Gray
Write-Host "  [Student]      student@library.com   / Student@123" -ForegroundColor Gray
Write-Host "  [Faculty]      faculty@library.com   / Faculty@123" -ForegroundColor Gray
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""

$env:PATH = "C:\Users\akile\tools\apache-maven-3.9.9\bin;C:\Program Files\nodejs;" + $env:PATH
Set-Location -Path "$PSScriptRoot\backend"

& "C:\Users\akile\tools\apache-maven-3.9.9\bin\mvn.cmd" spring-boot:run
