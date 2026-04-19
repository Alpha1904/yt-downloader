# YouTube Downloader - Complete Documentation

## 🚀 Quick Start

### Installation
```bash
npm install
node setup.js
```

### Usage

#### Download Videos
```bash
# Best quality
npm run download "https://youtube.com/watch?v=VIDEO_ID"

# Specific quality
npm run download "https://youtube.com/watch?v=VIDEO_ID" 18    # 360p
npm run download "https://youtube.com/watch?v=VIDEO_ID" 135   # 480p
npm run download "https://youtube.com/watch?v=VIDEO_ID" 298   # 720p60
npm run download "https://youtube.com/watch?v=VIDEO_ID" 299   # 1080p60
```

#### Check Available Formats
```bash
node check-formats.js "https://youtube.com/watch?v=VIDEO_ID"
```

#### Start Main Application
```bash
npm start
```

## 📋 Available Commands

| Command | Description | Example |
|----------|-------------|---------|
| `npm run download` | Download YouTube video | `npm run download "URL" [format]` |
| `npm run go` | Quick download (alias) | `npm run go "URL"` |
| `npm start` | Start main application | `npm start` |
| `npm test` | Run tests | `npm test` |
| `node check-formats.js` | Check video formats | `node check-formats.js "URL"` |

## 🎯 Quality Options

| Format Code | Resolution | Description |
|-------------|------------|-------------|
| `160` | 144p | Lowest quality |
| `133` | 240p | Low quality |
| `18` | 360p | Standard quality |
| `135` | 480p | Good quality |
| `298` | 720p60 | High quality |
| `299` | 1080p60 | Best quality |
| `best` | Auto-select | Best available |

## 🔧 Features

- ✅ **Download videos** in multiple qualities
- ✅ **Extract audio** to MP3, M4A, etc.
- ✅ **Process videos** (convert, trim, merge)
- ✅ **Generate thumbnails** from videos
- ✅ **Download playlists** with item limits
- ✅ **Search YouTube** and download results
- ✅ **Get video info** before downloading
- ✅ **Robust error handling** with helpful suggestions
- ✅ **Real-time progress** tracking
- ✅ **Format selection** with specific codes
- ✅ **Metadata embedding** for downloaded files

## 📁 Project Structure

```
tool/
├── src/                    # Source code
│   ├── index.js          # Main API
│   ├── YouTubeDownloader.js
│   └── VideoProcessor.js
├── tests/                  # Test files
│   ├── *.unit.test.js   # Unit tests
│   └── integration.test.js
├── examples/               # Usage examples
│   ├── basic-download.js
│   ├── audio-extraction.js
│   └── video-processing.js
├── downloads/              # Downloaded files
├── test-downloads/        # Test downloads
├── logs/                  # Application logs
├── yt-dlp.exe            # YouTube downloader
├── ffmpeg.exe             # Video processing
├── ffprobe.exe            # Video metadata
├── package.json            # Project config
├── README.md              # This file
└── .gitignore             # Git ignore rules
```

## 🛠️ Troubleshooting

### Common Issues

#### "This video is not available"
**Cause**: Video is private, age-restricted, or region-locked
**Solution**: 
- Try different public videos
- Use browser to verify video is accessible
- Check if video requires sign-in

#### "spawn UNKNOWN" Error
**Cause**: Executables blocked by security policy
**Solution**:
- Ensure executables are in project root
- Run `node verify-setup.js` to check
- Contact IT for Device Guard policy exception

#### JavaScript Runtime Warning
**Cause**: yt-dlp needs JavaScript runtime for YouTube extraction
**Solution**: Script automatically adds `--js-runtimes node`

### Working Videos Test
```bash
# Test with known working video
npm run download "https://www.youtube.com/watch?v=EVYZ4rH03OI"
```

## 📚 API Reference

### YouTubeDownloader Class
```javascript
const downloader = new YouTubeDownloader(options);

// Download video
await downloader.downloadVideo(url, {
  quality: 'best',        // best, 1080p, 720p, etc.
  format: 'mp4',          // mp4, webm, avi
  metadata: true,           // embed metadata
  subtitle: true            // download subtitles
  audioOnly: false         // extract audio only
  outputDir: './downloads'  // custom output directory
});

// Get video info
const info = await downloader.getVideoInfo(url);

// Extract audio
await downloader.extractAudio(url, {
  format: 'mp3',
  bitrate: '192k',
  metadata: true
});

// Download playlist
await downloader.downloadPlaylist(url, {
  maxItems: 10,
  quality: '720p'
});

// Search videos
const results = await downloader.search('query', {
  maxResults: 10
});

// Get available formats
const formats = await downloader.getAvailableFormats(url);
```

### VideoProcessor Class
```javascript
const processor = new VideoProcessor(options);

// Convert video
await processor.convertVideo('input.mp4', 'output.avi', {
  codec: 'libx264',
  quality: 23,
  fps: 30,
  resolution: '1280x720'
});

// Extract audio
await processor.extractAudio('input.mp4', 'output.mp3', {
  format: 'mp3',
  bitrate: '192k',
  sampleRate: 44100
});

// Trim video
await processor.trimVideo('input.mp4', 'output.mp4', '00:01:00', '00:00:30');

// Merge videos
await processor.mergeVideos(['video1.mp4', 'video2.mp4'], 'merged.mp4');

// Add watermark
await processor.addWatermark('input.mp4', 'watermark.png', 'output.mp4', {
  position: 'bottom-right',
  margin: 10,
  opacity: 0.8
});

// Create thumbnail
await processor.createThumbnail('input.mp4', 'thumbnail.jpg', {
  timestamp: '00:00:05',
  width: 640,
  height: 360
});
```

## 🧪 Testing

### Run Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Results
- ✅ **24 tests passing** (15 YouTubeDownloader + 9 VideoProcessor)
- ✅ **Unit tests** with mocked dependencies
- ✅ **Integration tests** for real executables
- ✅ **All functionality verified**

## 📄 License

MIT License - Feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📞 Support

For issues and questions:
- Check existing issues in the repository
- Create new issue with detailed description
- Include error messages and steps to reproduce

---

**YouTube Downloader v1.0.0** - Complete Node.js solution for YouTube video downloading and processing.
