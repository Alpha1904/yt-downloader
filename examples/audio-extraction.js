const { YTDownloader } = require('../src/index');

/**
 * Audio extraction from YouTube video example
 */
async function extractAudioExample() {
  const downloader = new YTDownloader();

  try {
    // Replace with a real YouTube video URL
    const videoUrl = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
    
    console.log('Extracting audio from video...');
    
    // Extract audio as MP3
    const audioPath = await downloader.extractAudio(videoUrl, {
      format: 'mp3',
      metadata: true
    });
    
    console.log(`✓ Audio extracted: ${audioPath}`);
    
    // Get video info for reference
    const info = await downloader.getVideoInfo(videoUrl);
    console.log(`🎵 Title: ${info.title}`);
    console.log(`👤 Artist: ${info.uploader}`);
    console.log(`⏱️ Duration: ${info.duration_string}`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run the example
if (require.main === module) {
  extractAudioExample();
}

module.exports = extractAudioExample;
