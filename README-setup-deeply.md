# YouTube Downloader

A powerful Node.js YouTube downloader with yt-dlp and ffmpeg integration. Download videos, extract audio, process videos, and more with a simple API.

## Features

- 🎥 **Video Downloading**: Download YouTube videos in various qualities and formats
- 🎵 **Audio Extraction**: Extract audio from videos in multiple formats (MP3, AAC, etc.)
- 📹 **Video Processing**: Convert, trim, merge, and add watermarks to videos
- 🎬 **Playlist Support**: Download entire YouTube playlists
- 🔍 **Search Functionality**: Search YouTube videos programmatically
- 📊 **Metadata**: Access video metadata and information
- 🖼️ **Thumbnails**: Generate thumbnails from videos
- 📝 **Progress Tracking**: Real-time download and processing progress
- 🧪 **Well Tested**: Comprehensive test suite with Jest

## Installation

### Prerequisites

1. **Node.js** (version 14 or higher)
2. **yt-dlp** executable (included in project)
3. **FFmpeg** executable (included in project)

### Setup

1. Clone or download this project
2. Install dependencies:

```bash
npm install
```

3. The project includes `yt-dlp.exe` and `ffmpeg.exe` in the root directory. If you want to use different paths, you can specify them in the options.

## Quick Start

```javascript
const { YTDownloader } = require('./src/index');

// Create downloader instance
const downloader = new YTDownloader();

// Download a video
async function downloadExample() {
  try {
    const filePath = await downloader.downloadVideo('https://youtube.com/watch?v=VIDEO_ID');
    console.log('Downloaded:', filePath);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

downloadExample();
```

## API Reference

### YTDownloader Class

The main class that provides both downloading and video processing capabilities.

#### Constructor Options

```javascript
const downloader = new YTDownloader({
  ytDlpPath: './yt-dlp.exe',    // Path to yt-dlp executable
  ffmpegPath: './ffmpeg.exe',    // Path to ffmpeg executable
  outputDir: './downloads',     // Download directory
  defaultQuality: 'best',        // Default video quality
  defaultFormat: 'mp4'           // Default video format
});
```

### Downloading Methods

#### `downloadVideo(url, options)`

Download a single video.

**Parameters:**
- `url` (string): YouTube video URL
- `options` (object): Download options

**Options:**
- `quality` (string): Video quality (e.g., '720p', '1080p', 'best')
- `format` (string): Output format ('mp4', 'webm', 'avi', etc.)
- `audioOnly` (boolean): Extract audio only
- `subtitle` (boolean): Download subtitles
- `metadata` (boolean): Embed metadata

**Example:**
```javascript
const filePath = await downloader.downloadVideo('https://youtube.com/watch?v=VIDEO_ID', {
  quality: '1080p',
  format: 'mp4',
  subtitle: true,
  metadata: true
});
```

#### `downloadPlaylist(url, options)`

Download an entire playlist.

**Parameters:**
- `url` (string): YouTube playlist URL
- `options` (object): Download options

**Options:**
- `maxItems` (number): Maximum number of videos to download (default: 50)
- All download video options are also supported

**Example:**
```javascript
const files = await downloader.downloadPlaylist('https://youtube.com/playlist?list=PLAYLIST_ID', {
  maxItems: 10,
  quality: '720p',
  format: 'mp4'
});
```

#### `extractAudio(url, options)`

Extract audio from a video.

**Parameters:**
- `url` (string): YouTube video URL
- `options` (object): Audio extraction options

**Options:**
- `format` (string): Audio format ('mp3', 'aac', 'ogg', etc.)
- `metadata` (boolean): Embed metadata

**Example:**
```javascript
const audioPath = await downloader.extractAudio('https://youtube.com/watch?v=VIDEO_ID', {
  format: 'mp3',
  metadata: true
});
```

### Information Methods

#### `getVideoInfo(url)`

Get video metadata without downloading.

**Example:**
```javascript
const info = await downloader.getVideoInfo('https://youtube.com/watch?v=VIDEO_ID');
console.log('Title:', info.title);
console.log('Duration:', info.duration);
console.log('Uploader:', info.uploader);
```

#### `getAvailableFormats(url)`

Get list of available formats for a video.

**Example:**
```javascript
const formats = await downloader.getAvailableFormats('https://youtube.com/watch?v=VIDEO_ID');
console.log(formats);
```

#### `search(query, options)`

Search YouTube videos.

**Parameters:**
- `query` (string): Search query
- `options` (object): Search options

**Options:**
- `count` (number): Number of results (default: 10)

**Example:**
```javascript
const results = await downloader.search('Node.js tutorial', { count: 5 });
results.forEach(video => {
  console.log('Title:', video.title);
  console.log('URL:', video.webpage_url);
});
```

### Video Processing Methods

#### `convertVideo(inputPath, outputPath, options)`

Convert video to different format.

**Parameters:**
- `inputPath` (string): Input video path
- `outputPath` (string): Output video path
- `options` (object): Conversion options

**Options:**
- `format` (string): Output format
- `codec` (string): Video codec
- `audioCodec` (string): Audio codec
- `quality` (number): Video quality (CRF for x264)
- `fps` (number): Frames per second
- `resolution` (string): Video resolution (e.g., '1280x720')

**Example:**
```javascript
const convertedPath = await downloader.convertVideo('input.mp4', 'output.avi', {
  format: 'avi',
  codec: 'libx264',
  quality: 20
});
```

#### `trimVideo(inputPath, outputPath, startTime, duration)`

Trim a video to specific time range.

**Parameters:**
- `inputPath` (string): Input video path
- `outputPath` (string): Output video path
- `startTime` (string): Start time (HH:MM:SS or seconds)
- `duration` (string): Duration (HH:MM:SS or seconds)

**Example:**
```javascript
const trimmedPath = await downloader.trimVideo('input.mp4', 'output.mp4', '00:01:00', '00:00:30');
```

#### `addWatermark(inputPath, watermarkPath, outputPath, options)`

Add watermark to video.

**Options:**
- `position` (string): Position ('top-left', 'top-right', 'bottom-left', 'bottom-right')
- `margin` (number): Margin from edges in pixels
- `opacity` (number): Watermark opacity (0.0 to 1.0)

**Example:**
```javascript
const watermarkedPath = await downloader.addWatermark('input.mp4', 'logo.png', 'output.mp4', {
  position: 'bottom-right',
  margin: 20,
  opacity: 0.8
});
```

#### `createThumbnail(inputPath, outputPath, options)`

Create thumbnail from video.

**Options:**
- `timestamp` (string): Timestamp for thumbnail (default: '00:00:01')
- `width` (number): Thumbnail width
- `height` (number): Thumbnail height

**Example:**
```javascript
const thumbnailPath = await downloader.createThumbnail('input.mp4', 'thumbnail.jpg', {
  timestamp: '00:00:10',
  width: 640,
  height: 360
});
```

### Convenience Methods

#### `downloadAndConvert(url, outputPath, options)`

Download and convert video in one step.

**Example:**
```javascript
const filePath = await downloader.downloadAndConvert(
  'https://youtube.com/watch?v=VIDEO_ID',
  './downloads/converted-video.mp4',
  { format: 'mp4', quality: '720p' }
);
```

#### `downloadAndExtractAudio(url, outputPath, options)`

Download and extract audio in one step.

**Example:**
```javascript
const audioPath = await downloader.downloadAndExtractAudio(
  'https://youtube.com/watch?v=VIDEO_ID',
  './downloads/audio.mp3',
  { format: 'mp3' }
);
```

#### `downloadAndCreateThumbnail(url, thumbnailPath, options)`

Download video and create thumbnail.

**Example:**
```javascript
const thumbnailPath = await downloader.downloadAndCreateThumbnail(
  'https://youtube.com/watch?v=VIDEO_ID',
  './downloads/thumbnail.jpg',
  { timestamp: '00:00:05' }
);
```

## Examples

Check the `examples/` directory for complete working examples:

- `basic-download.js` - Simple video download
- `playlist-download.js` - Download entire playlist
- `audio-extraction.js` - Extract audio from video
- `video-processing.js` - Convert and process videos
- `batch-processing.js` - Process multiple videos
- `search-and-download.js` - Search and download videos

## Testing

Run the test suite:

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## Error Handling

All methods return promises and reject with descriptive error messages. Always wrap your calls in try-catch blocks:

```javascript
try {
  const filePath = await downloader.downloadVideo(url);
  console.log('Success:', filePath);
} catch (error) {
  console.error('Download failed:', error.message);
  // Handle error appropriately
}
```

## Performance Tips

1. **Use appropriate quality**: Higher quality means larger files and longer download times
2. **Batch operations**: Use playlist download for multiple videos from the same channel
3. **Parallel processing**: You can download multiple videos simultaneously using Promise.all
4. **Storage space**: Ensure you have enough disk space for downloads

## Legal Notice

Please respect YouTube's Terms of Service and copyright laws. Only download content that you have the right to access and use. This tool is for educational and personal use only.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run the test suite
6. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

If you encounter any issues or have questions:

1. Check the examples directory
2. Review the API documentation
3. Run the test suite to verify installation
4. Create an issue with detailed information about your problem

## Dependencies

- **yt-dlp**: YouTube video downloader
- **ffmpeg**: Video processing tool
- **fluent-ffmpeg**: FFmpeg wrapper for Node.js
- **yargs**: Command line argument parsing
- **chalk**: Terminal colors
- **ora**: Loading spinners
- **fs-extra**: Enhanced file system operations
- **jest**: Testing framework
