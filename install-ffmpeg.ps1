# PowerShell script to download FFmpeg executables
Write-Host "🚀 Downloading FFmpeg executables..." -ForegroundColor Blue

# Create temp directory
$tempDir = "temp-ffmpeg"
if (Test-Path $tempDir) {
    Remove-Item -Recurse -Force $tempDir
}
New-Item -ItemType Directory -Force -Path $tempDir | Out-Null

try {
    # Download FFmpeg zip
    Write-Host "📥 Downloading FFmpeg..." -ForegroundColor Blue
    $ffmpegUrl = "https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip"
    $zipPath = Join-Path $tempDir "ffmpeg.zip"
    
    # Using Invoke-WebRequest for download
    Invoke-WebRequest -Uri $ffmpegUrl -OutFile $zipPath -UseBasicParsing
    
    # Extract zip
    Write-Host "📦 Extracting FFmpeg..." -ForegroundColor Blue
    Expand-Archive -Path $zipPath -DestinationPath $tempDir -Force
    
    # Copy executables
    $ffmpegBin = Join-Path $tempDir "ffmpeg-master-latest-win64-gpl\bin"
    
    if (Test-Path (Join-Path $ffmpegBin "ffmpeg.exe")) {
        Copy-Item (Join-Path $ffmpegBin "ffmpeg.exe") -Destination ".\ffmpeg.exe"
        Write-Host "✓ ffmpeg.exe copied" -ForegroundColor Green
    }
    
    if (Test-Path (Join-Path $ffmpegBin "ffprobe.exe")) {
        Copy-Item (Join-Path $ffmpegBin "ffprobe.exe") -Destination ".\ffprobe.exe"
        Write-Host "✓ ffprobe.exe copied" -ForegroundColor Green
    }
    
    # Clean up
    Remove-Item -Recurse -Force $tempDir
    Write-Host "🧹 Cleaned up temporary files" -ForegroundColor Blue
    
    Write-Host "✅ FFmpeg installation completed!" -ForegroundColor Green
    
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "⚠️  Please download FFmpeg manually from: https://github.com/BtbN/FFmpeg-Builds/releases/latest" -ForegroundColor Yellow
}
