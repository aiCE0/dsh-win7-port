@echo off
setlocal DisableDelayedExpansion
rem DSH Windows 7 portable launcher. Keeps app data beside this file.
rem Drop DSH_* variables inherited from another Harness session.
for /f "tokens=1 delims==" %%V in ('set DSH_ 2^>nul') do set "%%V="
set "ELECTRON_RUN_AS_NODE="
set "ELECTRON_NO_ATTACH_CONSOLE="
set "PORTABLE_ROOT=%~dp0"
if not exist "%PORTABLE_ROOT%data\" mkdir "%PORTABLE_ROOT%data"
set "DSH_HOME=%PORTABLE_ROOT%data\dsh-home"
set "APPDATA=%PORTABLE_ROOT%data\roaming"
set "LOCALAPPDATA=%PORTABLE_ROOT%data\local"
set "TEMP=%PORTABLE_ROOT%data\temp"
set "TMP=%TEMP%"
if not exist "%DSH_HOME%" mkdir "%DSH_HOME%"
if not exist "%APPDATA%" mkdir "%APPDATA%"
if not exist "%LOCALAPPDATA%" mkdir "%LOCALAPPDATA%"
if not exist "%TEMP%" mkdir "%TEMP%"
set "DSH_EXE=%PORTABLE_ROOT%app\DeepSeek Harness.exe"
if not exist "%DSH_EXE%" (
  echo DSH executable not found. Extract the whole archive first.
  pause
  exit /b 1
)
if not exist "%PORTABLE_ROOT%data\electron-user-data" mkdir "%PORTABLE_ROOT%data\electron-user-data"
start "" "%DSH_EXE%" --disable-gpu "--user-data-dir=%PORTABLE_ROOT%data\electron-user-data" %*
exit /b 0
