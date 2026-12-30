param(
    [string]$Gateway = "http://localhost:8080/api"
)

$ErrorActionPreference = "Stop"

Write-Host "=== AgriDirect End-to-End Case Study Verification ===" -ForegroundColor Green

# 1. Register a brand-new Farmer
$Rand = Get-Random -Minimum 1000 -Maximum 9999
$FarmerEmail = "farmer$Rand@agridirect.in"
$FarmerReg = Invoke-RestMethod -Method Post -Uri "$Gateway/auth/register" -ContentType "application/json" -Body (@{
    fullName = "Mahesh Gowda"
    email    = $FarmerEmail
    password = "Password@123"
    phone    = "+91-9900011223"
    role     = "FARMER"
    location = "Mandya, Karnataka"
} | ConvertTo-Json)
$FarmerToken = $FarmerReg.token
$FarmerHeaders = @{ Authorization = "Bearer $FarmerToken" }
Write-Host "[1/6] Farmer registered: $($FarmerReg.user.fullName) (ID=$($FarmerReg.user.id))" -ForegroundColor Cyan

# 2. Farmer lists 100 kg of Organic Rice
$Cats = Invoke-RestMethod -Uri "$Gateway/categories"
$RiceCat = $Cats | Where-Object { $_.slug -eq "rice" } | Select-Object -First 1
$Product = Invoke-RestMethod -Method Post -Uri "$Gateway/products" -Headers $FarmerHeaders -ContentType "application/json" -Body (@{
    name             = "Organic Rice ($Rand)"
    description      = "Single-origin chemical-free organic rice."
    categoryId       = $RiceCat.id
    pricePerKg       = 80.00
    unit             = "kg"
    availableStockKg = 100.00
    organic          = $true
    origin           = "Mandya, Karnataka"
    farmName         = "Gowda Organic Farms"
} | ConvertTo-Json)
Write-Host "[2/6] Listed 100 kg Organic Rice: Product ID=$($Product.id) @ Rs.$($Product.pricePerKg)/kg" -ForegroundColor Cyan

# 3. Retailer logs in & searches for rice
$RetailerLogin = Invoke-RestMethod -Method Post -Uri "$Gateway/auth/login" -ContentType "application/json" -Body (@{
    email    = "anita@freshmart.in"
    password = "Retailer@123"
} | ConvertTo-Json)
$RetailerHeaders = @{ Authorization = "Bearer $($RetailerLogin.token)" }
$Search = Invoke-RestMethod -Uri "$Gateway/products?q=Organic%20Rice&category=rice&organic=true"
if ($Search.Count -lt 1) { throw "Rice search returned 0 results!" }
Write-Host "[3/6] Retailer searched organic rice -> found $($Search.Count) matching listing(s)" -ForegroundColor Cyan

# 4. Retailer places order for 50 kg
$Order = Invoke-RestMethod -Method Post -Uri "$Gateway/orders" -Headers $RetailerHeaders -ContentType "application/json" -Body (@{
    items           = @(@{ productId = $Product.id; quantityKg = 50 })
    deliveryAddress = "FreshMart Warehouse, Indiranagar, Bengaluru 560038"
    deliveryPhone   = "+91-9811122233"
    notes           = "Pack in 25 kg jute sacks"
} | ConvertTo-Json -Depth 4)
Write-Host "[4/6] Order placed: $($Order.orderNumber) | Total=Rs.$($Order.totalAmount) | Status=$($Order.status)" -ForegroundColor Cyan

# 5. Retailer completes online payment
$Payment = Invoke-RestMethod -Method Post -Uri "$Gateway/payments" -Headers $RetailerHeaders -ContentType "application/json" -Body (@{
    orderId       = $Order.id
    orderNumber   = $Order.orderNumber
    amount        = $Order.totalAmount
    method        = "UPI"
    paymentDetail = "anita.freshmart@upi"
} | ConvertTo-Json)
Write-Host "[5/6] Payment processed: $($Payment.transactionRef) | Status=$($Payment.status)" -ForegroundColor Cyan

# 6. Farmer ships & delivers; verify inventory dropped from 100 -> 50 kg
Invoke-RestMethod -Method Patch -Uri "$Gateway/orders/$($Order.id)/status" -Headers $FarmerHeaders -ContentType "application/json" -Body (@{ status = "PACKED" } | ConvertTo-Json) | Out-Null
Invoke-RestMethod -Method Patch -Uri "$Gateway/orders/$($Order.id)/status" -Headers $FarmerHeaders -ContentType "application/json" -Body (@{ status = "SHIPPED" } | ConvertTo-Json) | Out-Null
$Tracked = Invoke-RestMethod -Method Patch -Uri "$Gateway/orders/$($Order.id)/status" -Headers $FarmerHeaders -ContentType "application/json" -Body (@{ status = "DELIVERED" } | ConvertTo-Json)
$Inv = Invoke-RestMethod -Uri "$Gateway/inventory/product/$($Product.id)"
Write-Host "[6/6] Tracked Status=$($Tracked.status) | Tracking Events=$($Tracked.trackingHistory.Count)" -ForegroundColor Cyan
Write-Host "      Inventory Check: Available=$($Inv.availableQuantityKg) kg | Reserved=$($Inv.reservedQuantityKg) kg | Sold=$($Inv.soldQuantityKg) kg" -ForegroundColor Green

if ([decimal]$Inv.availableQuantityKg -ne 50 -or [decimal]$Inv.soldQuantityKg -ne 50) {
    throw "Inventory mismatch! Expected 50 available & 50 sold."
}
Write-Host "SUCCESS: Complete Organic Rice Case Study PASSED!" -ForegroundColor Green
