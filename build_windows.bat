@echo off
setlocal
cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
    py -3 -m venv .venv
    if errorlevel 1 goto setup_failed
)

.venv\Scripts\python.exe -m pip install -r requirements-windows.txt pyinstaller
if errorlevel 1 goto setup_failed

.venv\Scripts\python.exe -m PyInstaller --noconfirm --clean --windowed --onefile --paths backend --name DoctorAI --distpath desktop\dist --workpath desktop\build --specpath desktop desktop\app.py
if errorlevel 1 goto setup_failed

echo.
echo Finished: desktop\dist\DoctorAI.exe
echo Copy the whole desktop\dist folder if PyInstaller adds extra files.
pause
endlocal
exit /b 0

:setup_failed
echo.
echo Build failed. Check the output above and confirm Python 3.10+ is installed.
pause
exit /b 1
