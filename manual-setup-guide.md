# Manual Setup Guide for YouTube Downloader

## 🚨 Security Policy Notice

Your system has Application Control policies that are blocking the executables. Here's how to manually set up the required files:

## 📥 Required Files

You need to download these 3 files and place them in the `c:\tool\` directory:

### 1. yt-dlp.exe
- **Download URL**: https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe
- **File name**: `yt-dlp.exe`
- **Purpose**: YouTube video downloader

### 2. ffmpeg.exe
- **Download URL**: https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip
- **Steps**:
  1. Download the ZIP file
  2. Extract it
  3. Navigate to `ffmpeg-master-latest-win64-gpl\bin\`
  4. Copy `ffmpeg.exe` to `c:\tool\`
- **Purpose**: Video processing tool

### 3. ffprobe.exe
- **Download URL**: Same ZIP file as ffmpeg.exe
- **Steps**:
  1. Extract the ZIP file (if not already done)
  2. Navigate to `ffmpeg-master-latest-win64-gpl\bin\`
  3. Copy `ffprobe.exe` to `c:\tool\`
- **Purpose**: Media analysis tool

## 🔧 Quick Setup Steps

1. **Download yt-dlp.exe**:
   ```
   Open browser → https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe
   Save as: c:\tool\yt-dlp.exe
   ```

2. **Download FFmpeg**:
   ```
   Open browser → https://github.com/BtbN/FFmpeg-Builds/releases/latest
   Download: ffmpeg-master-latest-win64-gpl.zip
   Extract ZIP → Copy bin\ffmpeg.exe and bin\ffprobe.exe to c:\tool\
   ```

3. **Verify Setup**:
   ```
   Run: node verify-setup.js
   ```

## 🛡️ Security Policy Workaround

If your system blocks these executables, you may need to:

1. **Add exceptions** to your security software
2. **Run as administrator** when downloading
3. **Use a different network** if corporate policies block GitHub
4. **Download from alternative sources** if needed

## ✅ Verification

After placing the files, run:
```bash
node verify-setup.js
```

This will check if all files are properly placed and ready to use.

## 🎯 Once Complete

You'll be able to use:
```bash
npm run download https://youtube.com/watch?v=VIDEO_ID
```

## 🆘 Need Help?

If you continue to have issues:
1. Check if the files have the correct names
2. Ensure they're in the `c:\tool\` directory
3. Try running Command Prompt as Administrator
4. Check your antivirus/security software settings
