# Clean script for Windows PowerShell
# Removes dist folders and any compiled files from src folders

Write-Host "Cleaning build artifacts..."

# Clean dist folders
Get-ChildItem -Path packages -Recurse -Directory -Filter "dist" | Remove-Item -Recurse -Force
Get-ChildItem -Path examples -Recurse -Directory -Filter "dist" -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force
Get-ChildItem -Path example -Recurse -Directory -Filter "dist" -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force

# Clean compiled files from src folders
Get-ChildItem -Path packages -Recurse -Include *.js,*.d.ts,*.map -File | Where-Object { $_.DirectoryName -like "*\src\*" } | Remove-Item -Force
Get-ChildItem -Path examples -Recurse -Include *.js,*.d.ts,*.map -File -ErrorAction SilentlyContinue | Where-Object { $_.DirectoryName -like "*\src\*" } | Remove-Item -Force
Get-ChildItem -Path example -Recurse -Include *.js,*.d.ts,*.map -File -ErrorAction SilentlyContinue | Where-Object { $_.DirectoryName -like "*\src\*" } | Remove-Item -Force

Write-Host "Clean complete!"
