@echo off
REM Serves the CSE 3250 practice quiz at http://localhost:8765 and opens it in your browser.
REM Close this window (or press Ctrl+C) to stop the server.
cd /d "%~dp0"
set PORT=8765
set URL=http://localhost:%PORT%

if exist "%USERPROFILE%\miniconda3\python.exe" (
  set PY="%USERPROFILE%\miniconda3\python.exe"
  goto :python
)
python -c "import sys" >nul 2>nul && (set PY=python& goto :python)
py -3 -c "import sys" >nul 2>nul && (set PY=py -3& goto :python)
node -v >nul 2>nul && goto :node

echo Neither Python nor Node.js was found, so opening the quiz file directly.
start "" "%~dp0index.html"
goto :eof

:python
echo Serving quiz at %URL%  (Ctrl+C to stop)
start "" cmd /c "timeout /t 1 >nul & start %URL%"
%PY% -m http.server %PORT% --bind 127.0.0.1
goto :eof

:node
echo Serving quiz at %URL%  (Ctrl+C to stop)
start "" cmd /c "timeout /t 1 >nul & start %URL%"
node server.js %PORT%
