@echo off
echo Checking and installing dependencies...
call npm install

echo Starting the development server and opening the browser...
call npm run dev -- --open

pause
