const { YTDownloader } = require('../src/index');

/**
 * Basic YouTube video download example
 */
async function basicDownload() {
  const downloader = new YTDownloader();

  try {
    // Replace with a real YouTube video URL
    const videoUrl = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
    
    console.log('Starting download...');
    
    const filePath = await downloader.downloadVideo(videoUrl, {
      quality: '720p',
      format: 'mp4',
      metadata: true
    });
    
    console.log(`✓ Download completed: ${filePath}`);
    
    // Get video info
    const info = await downloader.getVideoInfo(videoUrl);
    console.log(`📹 Title: ${info.title}`);
    console.log(`⏱️ Duration: ${info.duration_string}`);
    console.log(`👤 Uploader: ${info.uploader}`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run the example
if (require.main === module) {
  basicDownload();
}

module.exports = basicDownload;
