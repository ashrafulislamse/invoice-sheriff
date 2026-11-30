@echo off
REM Deploy the Invoice Sheriff API Worker from Windows.
REM
REM pywrangler sync is broken when the project lives outside C: (uv mangles the
REM pyodide venv's pyvenv.cfg home path across drives), so this mirrors the
REM worker/ folder to a fixed C: location and deploys from there.
REM
REM Usage:  deploy.cmd            (deploy)
REM         deploy.cmd --dry-run  (build + validate only)

set "SRC=%~dp0"
set "DST=C:\Users\ashra\invoice-sheriff-worker"

robocopy "%SRC%." "%DST%" /MIR /XD .venv .venv-workers python_modules __pycache__ .uv-cache .uv-python .wrangler
if errorlevel 8 (
  echo robocopy failed with code %errorlevel%
  exit /b 1
)

pushd "%DST%"
uv run pywrangler deploy %*
popd
