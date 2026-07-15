# process_images.ps1
# This script downloads all external image URLs from HTML, CSS, and JS files,
# converts them to WebP format, limits size to <100KB, saves them in "download images" folder,
# and updates all references in the project.

$ImageFolder = "download images"
$CwebpPath = Join-Path $PSScriptRoot "cwebp.exe"

# 1. Download cwebp.exe if it's missing
if (-not (Test-Path $CwebpPath)) {
    Write-Host "cwebp.exe not found. Downloading..."
    $zipUrl = "https://storage.googleapis.com/downloads.webmproject.org/releases/webp/libwebp-1.4.0-windows-x64.zip"
    $zipPath = Join-Path $env:TEMP "libwebp.zip"
    $extractPath = Join-Path $env:TEMP "libwebp-extracted"
    
    # Download zip using TLS 1.2
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -Uri $zipUrl -OutFile $zipPath -UseBasicParsing
    
    # Extract
    if (Test-Path $extractPath) { Remove-Item $extractPath -Recurse -Force }
    Expand-Archive -Path $zipPath -DestinationPath $extractPath -Force
    
    # Find cwebp.exe inside the extracted zip
    $cwebpFile = Get-ChildItem -Path $extractPath -Filter "cwebp.exe" -Recurse | Select-Object -First 1
    if ($cwebpFile) {
        Copy-Item $cwebpFile.FullName -Destination $CwebpPath
        Write-Host "cwebp.exe downloaded and saved to $CwebpPath"
    } else {
        throw "Could not find cwebp.exe in the extracted archive."
    }
    
    # Clean up temp
    Remove-Item $zipPath -Force
    Remove-Item $extractPath -Recurse -Force
}

# 2. Ensure "download images" folder exists
$destFolder = Join-Path $PSScriptRoot $ImageFolder
if (-not (Test-Path $destFolder)) {
    New-Item -ItemType Directory -Path $destFolder | Out-Null
    Write-Host "Created folder: $destFolder"
}

# 3. Find all files to scan
$files = Get-ChildItem -Path $PSScriptRoot -Include *.html, *.css, *.js -Recurse
$pattern = 'https?://[^\s""''()<>]+'
$urls = @()

foreach ($file in $files) {
    # Skip the script itself
    if ($file.FullName -eq $MyInvocation.MyCommand.Path) { continue }
    $content = [System.IO.File]::ReadAllText($file.FullName)
    $matches = [regex]::Matches($content, $pattern)
    foreach ($match in $matches) {
        $urls += $match.Value
    }
}

$uniqueUrls = $urls | Sort-Object -Unique
Write-Host "Found $($uniqueUrls.Count) total unique URLs."

# 4. Map and filter only image URLs
$urlMap = @{}
foreach ($url in $uniqueUrls) {
    $urlPath = $url.Split('?')[0]
    $isImg = ($urlPath -match '\.(png|jpg|jpeg|gif|webp|bmp)$') -or `
             ($url -like "*images.unsplash.com/*") -or `
             ($url -like "*bracketweb.com/jetlywp/wp-content/uploads/*")
    
    if (-not $isImg) { continue }
    
    # Normalize URL (convert html entity &amp; to & for downloading)
    $urlToHash = $url.Replace("&amp;", "&")
    
    # Generate a unique MD5 hash for the URL to avoid naming collisions
    $hasher = [System.Security.Cryptography.MD5]::Create()
    $hashBytes = $hasher.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($urlToHash))
    $hashString = ($hashBytes | ForEach-Object { $_.ToString("x2") }) -join ""
    $fileName = "$hashString.webp"
    
    $urlMap[$url] = $fileName
}

Write-Host "Found $($urlMap.Count) unique image URLs to process."

# 5. Download and convert to WebP
$count = 0
foreach ($url in $urlMap.Keys) {
    $fileName = $urlMap[$url]
    $destPath = Join-Path $destFolder $fileName
    $count++
    
    if (-not (Test-Path $destPath)) {
        Write-Host "[$count/$($urlMap.Count)] Downloading & converting: $url"
        $downloadUrl = $url.Replace("&amp;", "&")
        
        # We need a new random filename for temp to avoid conflicts
        $tempPath = Join-Path $env:TEMP ([System.IO.Path]::GetRandomFileName())
        
        try {
            Invoke-WebRequest -Uri $downloadUrl -OutFile $tempPath -UseBasicParsing -TimeoutSec 30
            
            # Compress WebP to under 100KB using quality levels
            $quality = 85
            $sizeOk = $false
            
            while ($quality -ge 15) {
                & $CwebpPath -q $quality -m 6 -mt "$tempPath" -o "$destPath" | Out-Null
                
                if (Test-Path $destPath) {
                    $sizeBytes = (Get-Item $destPath).Length
                    if ($sizeBytes -lt 100KB) {
                        $sizeOk = $true
                        Write-Host "  -> Converted: $fileName (Quality: $quality, Size: $([Math]::Round($sizeBytes / 1KB, 2)) KB)"
                        break
                    } else {
                        Write-Host "  -> Quality $quality gives $([Math]::Round($sizeBytes / 1KB, 2)) KB, reducing quality..."
                    }
                } else {
                    Write-Host "  -> Quality $quality failed to convert."
                    break
                }
                $quality -= 15
            }
            
            # Rescale/compress harder if still too large
            if (-not $sizeOk -and (Test-Path $destPath)) {
                $sizeBytes = (Get-Item $destPath).Length
                if ($sizeBytes -ge 100KB) {
                    Write-Host "  -> File still exceeds 100KB ($([Math]::Round($sizeBytes / 1KB, 2)) KB). Downscaling width to 1200px at q=30..."
                    & $CwebpPath -q 30 -resize 1200 0 "$tempPath" -o "$destPath" | Out-Null
                    $sizeBytes = (Get-Item $destPath).Length
                    Write-Host "  -> Downscaled file size: $([Math]::Round($sizeBytes / 1KB, 2)) KB"
                }
            }
            
            if (Test-Path $tempPath) { Remove-Item $tempPath -Force }
        } catch {
            Write-Warning "  -> Failed to process: $url. Error: $_"
            if (Test-Path $tempPath) { Remove-Item $tempPath -Force }
        }
    } else {
        Write-Host "[$count/$($urlMap.Count)] Already exists: $fileName"
    }
}

# 6. Replace references in HTML, CSS, and JS files
Write-Host "Updating image references in codebase..."
foreach ($file in $files) {
    if ($file.FullName -eq $MyInvocation.MyCommand.Path) { continue }
    $content = [System.IO.File]::ReadAllText($file.FullName)
    $modified = $false
    $isCss = $file.Extension -eq ".css"
    
    foreach ($url in $urlMap.Keys) {
        $fileName = $urlMap[$url]
        $replacementPath = if ($isCss) { "../$ImageFolder/$fileName" } else { "$ImageFolder/$fileName" }
        
        if ($content.Contains($url)) {
            $content = $content.Replace($url, $replacementPath)
            $modified = $true
        }
    }
    
    if ($modified) {
        [System.IO.File]::WriteAllText($file.FullName, $content)
        Write-Host "Updated references in: $($file.Name)"
    }
}

Write-Host "Image localization and WebP conversion complete!"
