# Forpath Server - Auto port detection
param([int]$Port = 0)

# Auto-detect port if not specified or 8080 is in use
function Get-AvailablePort {
    param([int]$StartPort = 8080)
    for ($p = $StartPort; $p -lt 65535; $p++) {
        try {
            $test = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $p)
            $test.Start()
            $test.Stop()
            return $p
        } catch { }
    }
    return 0
}

if ($Port -eq 0) {
    $Port = Get-AvailablePort -StartPort 8080
    if ($Port -eq 0) {
        Write-Host "ERROR: No available port found" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
}

$DistPath = Join-Path $PSScriptRoot "dist"
if (-not (Test-Path $DistPath)) {
    Write-Host "ERROR: dist folder not found" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Set-Location $DistPath

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Forpath Pathology System" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Try to start server, if failed try next port
$MaxAttempts = 10
$CurrentAttempt = 0
$Success = $false

while (-not $Success -and $CurrentAttempt -lt $MaxAttempts) {
    $CurrentAttempt++
    $Listener = New-Object System.Net.HttpListener
    $Listener.Prefixes.Add("http://localhost:$Port/")
    $Listener.Prefixes.Add("http://127.0.0.1:$Port/")
    
    try {
        $Listener.Start()
        $Success = $true
    } catch {
        $Listener.Close()
        Write-Host "  Port $Port in use, trying next..." -ForegroundColor Yellow
        $Port = Get-AvailablePort -StartPort ($Port + 1)
        if ($Port -eq 0) { break }
    }
}

if (-not $Success) {
    Write-Host "ERROR: Cannot start server. All ports in use." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "Server started on port $Port" -ForegroundColor Green
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Server is running!" -ForegroundColor Green
Write-Host ""
Write-Host "  Open your browser:" -ForegroundColor White
Write-Host "  http://localhost:$Port" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Press Ctrl+C to stop" -ForegroundColor Gray
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Start browser
Start-Process "http://localhost:$Port"

$MimeTypes = @{
    ".html" = "text/html"
    ".htm" = "text/html"
    ".js" = "application/javascript"
    ".mjs" = "application/javascript"
    ".css" = "text/css"
    ".json" = "application/json"
    ".png" = "image/png"
    ".jpg" = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".gif" = "image/gif"
    ".svg" = "image/svg+xml"
    ".ico" = "image/x-icon"
    ".woff" = "font/woff"
    ".woff2" = "font/woff2"
    ".ttf" = "font/ttf"
    ".eot" = "application/vnd.ms-fontobject"
    ".otf" = "font/otf"
}

while ($Listener.IsListening) {
    try {
        $Context = $Listener.GetContext()
        $Request = $Context.Request
        $Response = $Context.Response
        
        $UrlPath = $Request.Url.LocalPath.TrimStart('/')
        if ([string]::IsNullOrEmpty($UrlPath)) { $UrlPath = "index.html" }
        
        $FilePath = Join-Path $DistPath $UrlPath
        if (Test-Path $FilePath -PathType Container) { $FilePath = Join-Path $FilePath "index.html" }
        if (-not (Test-Path $FilePath)) { $FilePath = Join-Path $DistPath "index.html" }
        
        if (Test-Path $FilePath) {
            $Content = [System.IO.File]::ReadAllBytes($FilePath)
            $Response.ContentLength64 = $Content.Length
            $Ext = [System.IO.Path]::GetExtension($FilePath).ToLower()
            if ($MimeTypes.ContainsKey($Ext)) { $Response.ContentType = $MimeTypes[$Ext] }
            $Output = $Response.OutputStream
            $Output.Write($Content, 0, $Content.Length)
            $Output.Close()
        } else {
            $Response.StatusCode = 404
            $Response.Close()
        }
    } catch {
        if ($_.Exception -is [System.Net.HttpListenerException]) {
            if ($_.Exception.ErrorCode -eq 995 -or $_.Exception.ErrorCode -eq 1229) { break }
        }
    }
}

$Listener.Close()
Write-Host ""
Write-Host "Server stopped" -ForegroundColor Yellow
Read-Host "Press Enter to exit"
