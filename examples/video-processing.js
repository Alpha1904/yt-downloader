const { YTDownloader } = require('../src/index');
const path = require('path');

/**
 * Video processing example - download and process videos
 */
async function videoProcessingExample() {
  const downloader = new YTDownloader();

  try {
    // Replace with a real YouTube video URL
    const videoUrl = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
    
    console.log('Downloading video for processing...');
    
    // Download video first
    const downloadedPath = await downloader.downloadVideo(videoUrl, {
      quality: '720p',
      format: 'mp4'
    });
    
    console.log(`✓ Video downloaded: ${downloadedPath}`);
    
    // Get video metadata
    const metadata = await downloader.getVideoMetadata(downloadedPath);
    console.log(`📹 Video info:`);
    console.log(`   Duration: ${metadata.format.duration} seconds`);
    console.log(`   Resolution: ${metadata.streams[0].width}x${metadata.streams[0].height}`);
    console.log(`   Size: ${(metadata.format.size / 1024 / 1024).toFixed(2)} MB`);
    
    // Example 1: Convert to different format
    console.log('\n🔄 Converting to AVI...');
    const aviPath = await downloader.convertVideo(
      downloadedPath, 
      path.join('downloads', 'converted-video.avi'),
      {
        format: 'avi',
        codec: 'libx264',
        quality: 25
      }
    );
    console.log(`✓ Converted to AVI: ${aviPath}`);
    
    // Example 2: Trim video (first 30 seconds)
    console.log('\n✂️ Trimming video (first 30 seconds)...');
    const trimmedPath = await downloader.trimVideo(
      downloadedPath,
      path.join('downloads', 'trimmed-video.mp4'),
      '00:00:00',
      '00:00:30'
    );
    console.log(`✓ Video trimmed: ${trimmedPath}`);
    
    // Example 3: Create thumbnail
    console.log('\n🖼️ Creating thumbnail...');
    const thumbnailPath = await downloader.createThumbnail(
      downloadedPath,
      path.join('downloads', 'thumbnail.jpg'),
      {
        timestamp: '00:00:10',
        width: 640,
        height: 360
      }
    );
    console.log(`✓ Thumbnail created: ${thumbnailPath}`);
    
    // Example 4: Extract audio
    console.log('\n🎵 Extracting audio...');
    const audioPath = await downloader.extractAudioFromFile(
      downloadedPath,
      path.join('downloads', 'extracted-audio.mp3'),
      {
        format: 'mp3',
        bitrate: '192k'
      }
    );
    console.log(`✓ Audio extracted: ${audioPath}`);
    
    console.log('\n✅ All processing completed!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run the example
if (require.main === module) {
  videoProcessingExample();
}

module.exports = videoProcessingExample;
