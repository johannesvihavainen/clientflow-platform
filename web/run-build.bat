@echo off
cd /d "%~dp0"
powershell -ExecutionPolicy Bypass node "node_modules/next/dist/bin/next.cmd" lint
