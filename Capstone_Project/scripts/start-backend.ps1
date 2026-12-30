param(
    [ValidateSet("local", "mysql")]
    [string]$Profile = "local",
    [switch]$WithEureka,
    [switch]$WithKafka
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$Backend = Join-Path $Root "backend"
$LogDir = Join-Path $Root "logs"
$PidFile = Join-Path $LogDir "pids.txt"

New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-17.0.21.10002-hotspot"
$env:Path = "$env:JAVA_HOME\bin;C:\Users\91863\AppData\Local\Programs\apache-maven-3.9.9\bin;$env:Path"
$JavaExe = Join-Path $env:JAVA_HOME "bin\java.exe"

if ($WithKafka) {
    $env:KAFKA_ENABLED = "true"
} elseif ($Profile -eq "local") {
    $env:KAFKA_ENABLED = "false"
}

$Services = @()
if ($WithEureka -or $Profile -eq "mysql") {
    $Services += @{ Name = "eureka-server"; Port = 8761; UseProfile = $false }
}
$Services += @(
    @{ Name = "auth-service"; Port = 8081; UseProfile = $true },
    @{ Name = "farmer-service"; Port = 8082; UseProfile = $true },
    @{ Name = "product-service"; Port = 8083; UseProfile = $true },
    @{ Name = "inventory-service"; Port = 8084; UseProfile = $true },
    @{ Name = "order-service"; Port = 8085; UseProfile = $true },
    @{ Name = "payment-service"; Port = 8086; UseProfile = $true },
    @{ Name = "notification-service"; Port = 8087; UseProfile = $true },
    @{ Name = "api-gateway"; Port = 8080; UseProfile = $true }
)

Write-Host "Building all AgriDirect JARs (profile=$Profile)..." -ForegroundColor Green
Push-Location $Backend
& mvn -o -DskipTests package
Pop-Location

$StartedPids = @()
foreach ($svc in $Services) {
    $Jar = Get-ChildItem (Join-Path $Backend "$($svc.Name)\target") -Filter "*.jar" | Where-Object { $_.Name -notmatch "sources|javadoc" } | Select-Object -First 1
    if (-not $Jar) {
        throw "JAR not found for $($svc.Name)"
    }
    $ArgsList = @("-jar", "`"$($Jar.FullName)`"")
    if ($svc.UseProfile) {
        $ArgsList += "--spring.profiles.active=$Profile"
    }
    if ($WithKafka) {
        $ArgsList += "--app.kafka.enabled=true"
    }

    $OutLog = Join-Path $LogDir "$($svc.Name).out.log"
    $ErrLog = Join-Path $LogDir "$($svc.Name).err.log"
    Write-Host "Starting $($svc.Name) on port $($svc.Port)..." -ForegroundColor Cyan
    $Proc = Start-Process -FilePath $JavaExe -ArgumentList $ArgsList -WorkingDirectory (Join-Path $Backend $svc.Name) -RedirectStandardOutput $OutLog -RedirectStandardError $ErrLog -PassThru -WindowStyle Hidden
    $StartedPids += "$($svc.Name):$($Proc.Id)"
}

$StartedPids | Set-Content -Path $PidFile
Write-Host ""
Write-Host "All services launched! PIDs saved to $PidFile" -ForegroundColor Green
Write-Host "API Gateway: http://localhost:8080/api/health"
Write-Host "Stop with:   .\scripts\stop-backend.ps1"
