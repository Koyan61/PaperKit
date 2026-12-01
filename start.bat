@echo off
rem Optional: serves PaperKit on localhost (use this if a feature does not work when index.html is opened directly).
start "" http://localhost:8791
python -m http.server 8791 --bind 127.0.0.1 --directory "%~dp0."
