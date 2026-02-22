@echo off
chcp 65001 >nul
title Stop Remote Control System
cd /d "%~dp0"
powershell -ExecutionPolicy Bypass -NoExit -File "%~dp0stop.ps1"
