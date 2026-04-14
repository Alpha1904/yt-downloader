const { YTDownloader } = require('../src/index');

/**
 * YouTube playlist download example
 */
async function downloadPlaylist() {
  const downloader = new YTDownloader();

  try {
    // Replace with a real YouTube playlist URL
    const playlistUrl = 'https://www.youtube.com/playlist?list=PLrAXtmRdnEQy4QGKq6J9jLhJnJZ4z7QdM';
    
    console.log('Fetching playlist information...');
    
    const downloadedFiles = await downloader.downloadPlaylist(playlistUrl, {
      maxItems: 5,  // Download first 5 videos
      quality: '720p',
      format: 'mp4',
      metadata: true
    });
    
    console.log(`\n✓ Downloaded ${downloadedFiles.length} videos:`);
    downloadedFiles.forEach((file, index) => {
      console.log(`  ${index + 1}. ${file}`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run the example
if (require.main === module) {
  downloadPlaylist();
}

module.exports = downloadPlaylist;
