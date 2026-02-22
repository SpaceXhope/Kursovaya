@echo off
chcp 65001 >nul
title Start Remote Control System
cd /d "%~dp0"
powershell -ExecutionPolicy Bypass -NoExit -File "%~dp0start.ps1"
