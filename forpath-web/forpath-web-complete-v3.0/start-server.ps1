# Forpath Server
# Simple HTTP server for Windows

param([int]$Port = 8080)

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
Write-Host "  Local Server (PowerShell)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Starting server on port $Port..." -ForegroundColor Yellow
Write-Host ""

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add("http://localhost:$Port/")
$Listener.Prefixes.Add("http://127.0.0.1:$Port/")

try {
    $Listener.Start()
} catch {
    Write-Host "ERROR: Cannot start server. Port $Port may be in use." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "========================================" -ForegroundColor Green
Write-Host "  Server is running!" -ForegroundColor Green
Write-Host ""
Write-Host "  Open your browser:" -ForegroundColor White
Write-Host "  http://localhost:$Port" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Press Ctrl+C to stop" -ForegroundColor Gray
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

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
        if ([string]::IsNullOrEmpty($UrlPath)) {
            $UrlPath = "index.html"
        }
        
        $FilePath = Join-Path $DistPath $UrlPath
        
        if (Test-Path $FilePath -PathType Container) {
            $FilePath = Join-Path $FilePath "index.html"
        }
        
        if (-not (Test-Path $FilePath)) {
            $FilePath = Join-Path $DistPath "index.html"
        }
        
        if (Test-Path $FilePath) {
            $Content = [System.IO.File]::ReadAllBytes($FilePath)
            $Response.ContentLength64 = $Content.Length
            
            $Ext = [System.IO.Path]::GetExtension($FilePath).ToLower()
            if ($MimeTypes.ContainsKey($Ext)) {
                $Response.ContentType = $MimeTypes[$Ext]
            }
            
            $Output = $Response.OutputStream
            $Output.Write($Content, 0, $Content.Length)
            $Output.Close()
            
            Write-Host "  OK: $($Request.Url.PathAndQuery)" -ForegroundColor DarkGray
        } else {
            $Response.StatusCode = 404
            $Response.Close()
            Write-Host "  404: $($Request.Url.PathAndQuery)" -ForegroundColor Red
        }
    } catch {
        if ($_.Exception -is [System.Net.HttpListenerException]) {
            if ($_.Exception.ErrorCode -eq 995 -or $_.Exception.ErrorCode -eq 1229) {
                break
            }
        }
        Write-Host "  Error: $_" -ForegroundColor Red
    }
}

$Listener.Close()
Write-Host ""
Write-Host "Server stopped" -ForegroundColor Yellow
Write-Host ""
Read-Host "Press Enter to exit"
