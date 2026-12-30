# Starts the locally installed Apache Kafka (KRaft mode, zero ZooKeeper needed!)
$KafkaHome = "C:\kafka\kafka_2.12-3.8.0"
$Config = Join-Path $KafkaHome "config\kraft\server.properties"

if (-not (Test-Path $KafkaHome)) {
    Write-Error "Kafka not found at $KafkaHome. Use docker-compose up -d kafka instead."
    exit 1
}

$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-17.0.21.10002-hotspot"
$env:Path = "$env:JAVA_HOME\bin;$env:Path"

$DataDir = "C:\tmp\kraft-combined-logs"
if (-not (Test-Path (Join-Path $DataDir "meta.properties"))) {
    Write-Host "Formatting KRaft storage..." -ForegroundColor Cyan
    $ClusterId = & "$KafkaHome\bin\windows\kafka-storage.bat" random-uuid
    & "$KafkaHome\bin\windows\kafka-storage.bat" format -t $ClusterId -c $Config
}

Write-Host "Starting Apache Kafka on localhost:9092..." -ForegroundColor Green
& "$KafkaHome\bin\windows\kafka-server-start.bat" $Config
