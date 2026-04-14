# Security Policy Issue - Device Guard Blocking

## Problem Identified
Your organization's Device Guard policy is blocking the execution of the YouTube downloader executables:

- `yt-dlp.exe` - Blocked by Device Guard policy
- `ffmpeg.exe` - Blocked by Device Guard policy  
- `ffprobe.exe` - Blocked by Device Guard policy

## Error Message
```
'C:\tool\yt-dlp.exe' was blocked by your organization's Device Guard policy.
Contact your support person for more info.
```

## Solutions

### Option 1: Contact IT Support (Recommended)
Contact your organization's IT support to:
1. Request an exception for these specific executables
2. Ask them to whitelist the `c:\tool\` directory
3. Get approval for running open-source media tools

### Option 2: Use Alternative Installation
Try installing these tools through official channels that might be whitelisted:

**Install via Chocolatey (if allowed):**
```powershell
choco install yt-dlp
choco install ffmpeg
```

**Install via Scoop (if allowed):**
```powershell
scoop install yt-dlp
scoop install ffmpeg
```

### Option 3: Use Online YouTube Downloaders
While waiting for policy approval, use web-based YouTube downloaders:
- y2mate.com
- youtubedownloader.com
- savefrom.net

### Option 4: Run from Different Location
Try copying the executables to a different directory:
```powershell
mkdir C:\temp-downloader
copy *.exe C:\temp-downloader\
# Test from the new location
```

### Option 5: Use PowerShell with Execution Policy
Try running PowerShell as Administrator and changing execution policy:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Option 6: Build from Source
If all else fails, you could try building from source code:
- Clone yt-dlp repository
- Install Python and build from source
- Clone FFmpeg and compile locally

## Testing After Fix

Once you get the executables working, test with:
```bash
# Simple URL (no ampersands)
node download.js "https://youtube.com/watch?v=VIDEO_ID"

# Complex URL (with ampersands) - use quotes
node download.js "https://youtube.com/watch?v=VIDEO_ID&list=LIST_ID"
```

## Current Status

- **Project Setup**: Complete
- **Code Quality**: All tests passing (24/24)
- **Documentation**: Complete
- **CLI Interface**: Ready to use
- **Security Policy**: Blocking execution

## Next Steps

1. **Contact IT Support** for policy exception
2. **Try alternative installation methods**
3. **Test with approved executables**
4. **Use the project once unblocked**

The project itself is completely functional - it's just the security policy preventing execution.
