$Root = Split-Path -Parent $PSScriptRoot
$PidFile = Join-Path $Root "logs\pids.txt"

if (-not (Test-Path $PidFile)) {
    Write-Host "No running pids.txt found."
    exit 0
}

Get-Content $PidFile | ForEach-Object {
    $parts = $_ -split ":"
    $name = $parts[0]
    $pidNum = [int]$parts[1]
    $proc = Get-Process -Id $pidNum -ErrorAction SilentlyContinue
    if ($proc) {
        Stop-Process -Id $pidNum -Force
        Write-Host "Stopped $name (PID $pidNum)" -ForegroundColor Yellow
    }
}
Remove-Item $PidFile -Force -ErrorAction SilentlyContinue
Write-Host "All AgriDirect backend services stopped." -ForegroundColor Green
