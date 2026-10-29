@echo off
setlocal
powershell.exe -File "$(pwd)\scripts\run-script.ps1" "%~dpnx0" %*
endlocal
