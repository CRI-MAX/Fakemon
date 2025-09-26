@echo off
title Generatore di Ibridi - Build Installer
echo 🔧 Installazione dipendenze...
call npm install

echo 🚀 Generazione installer .exe...
call npx electron-builder

echo ✅ Installer pronto! Controlla la cartella dist\
pause