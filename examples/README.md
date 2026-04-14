# Examples Directory

This directory contains practical examples demonstrating different features of the YouTube Downloader project.

## Available Examples

### 1. Basic Download (`basic-download.js`)
Demonstrates how to download a single YouTube video with basic options.

**Features shown:**
- Video download with quality and format selection
- Metadata embedding
- Getting video information

**Run:**
```bash
node examples/basic-download.js
```

### 2. Playlist Download (`playlist-download.js`)
Shows how to download entire YouTube playlists.

**Features shown:**
- Playlist information fetching
- Batch downloading with limits
- Progress tracking for multiple videos

**Run:**
```bash
node examples/playlist-download.js
```

### 3. Audio Extraction (`audio-extraction.js`)
Demonstrates audio extraction from YouTube videos.

**Features shown:**
- Audio-only download
- Multiple audio format support
- Metadata embedding for audio files

**Run:**
```bash
node examples/audio-extraction.js
```

### 4. Video Processing (`video-processing.js`)
Comprehensive video processing example.

**Features shown:**
- Video download
- Format conversion
- Video trimming
- Thumbnail generation
- Audio extraction from downloaded files
- Metadata retrieval

**Run:**
```bash
node examples/video-processing.js
```

### 5. Search and Download (`search-and-download.js`)
Shows how to search YouTube and download results.

**Features shown:**
- YouTube search functionality
- Result parsing and display
- Selective downloading from search results
- Detailed video information retrieval

**Run:**
```bash
node examples/search-and-download.js
```

### 6. Batch Processing (`batch-processing.js`)
Advanced example for processing multiple videos.

**Features shown:**
- Parallel processing with batch limits
- Error handling for individual videos
- Progress tracking and summary reporting
- Multiple output formats per video
- Respectful rate limiting

**Run:**
```bash
node examples/batch-processing.js
```

## Usage Notes

### Before Running Examples

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Update URLs:** Replace the placeholder YouTube URLs in each example with actual video URLs you want to test with.

3. **Check executables:** Ensure `yt-dlp.exe` and `ffmpeg.exe` are in the project root directory.

### Common Patterns

#### Error Handling
All examples include proper error handling:
```javascript
try {
  const result = await downloader.downloadVideo(url);
  console.log('Success:', result);
} catch (error) {
  console.error('Error:', error.message);
}
```

#### Progress Tracking
Download and processing operations show real-time progress:
```javascript
const filePath = await downloader.downloadVideo(url, {
  quality: '720p',
  format: 'mp4'
});
// Progress is automatically displayed during the operation
```

#### Configuration
Customize downloader behavior:
```javascript
const downloader = new YTDownloader({
  outputDir: './my-downloads',
  defaultQuality: '1080p',
  defaultFormat: 'mp4'
});
```

### Best Practices Demonstrated

1. **Resource Management:** Examples show how to handle multiple downloads efficiently
2. **Error Recovery:** Proper error handling for network issues and invalid URLs
3. **Rate Limiting:** Batch processing example includes delays to be respectful
4. **Memory Efficiency:** Processing videos in batches to avoid memory issues
5. **User Feedback:** Clear progress indicators and status messages

### Testing the Examples

1. Start with `basic-download.js` to verify your setup
2. Try `audio-extraction.js` for audio functionality
3. Use `video-processing.js` to test FFmpeg integration
4. Experiment with `search-and-download.js` for discovery features
5. Test `batch-processing.js` for advanced use cases

### Troubleshooting

If examples don't work:

1. **Check URLs:** Ensure YouTube URLs are valid and accessible
2. **Verify executables:** Make sure `yt-dlp.exe` and `ffmpeg.exe` exist and are executable
3. **Network issues:** Check internet connection and YouTube accessibility
4. **Permissions:** Ensure write permissions for the downloads directory
5. **Dependencies:** Run `npm install` to ensure all Node.js dependencies are installed

### Customization

Feel free to modify the examples to:

- Use different video URLs
- Change quality and format settings
- Adjust processing parameters
- Add additional features
- Integrate with your own applications

Each example is designed to be a starting point that you can adapt for your specific needs.
