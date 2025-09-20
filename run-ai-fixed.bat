@echo off
echo Starting SAP Discovery Questionnaire - AI FIXED Version...
cd /d "%~dp0"

:: Backup and use fixed version
copy index.html index-broken.html > nul
copy index-ai-fixed.html index.html > nul

echo.
echo ================================================
echo  SAP Discovery Questionnaire - AI FIXED VERSION
echo ================================================
echo.
echo Features:
echo - ✓ Real AI question generation working
echo - ✓ Debug console to see what's happening  
echo - ✓ Better sample answers
echo - ✓ Proper error handling
echo - ✓ Visual indicators for AI vs fallback
echo.
echo Instructions:
echo 1. Click "🐛 Debug" to see AI generation in action
echo 2. Your Gemini API key is already configured
echo 3. Start a project and watch AI generate questions
echo.

:: Run the app
node_modules\.bin\electron.cmd .

:: Restore original if needed
:: copy index-broken.html index.html > nul

pause