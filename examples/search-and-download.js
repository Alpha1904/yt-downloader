const { YTDownloader } = require('../src/index');

/**
 * Search YouTube and download results example
 */
async function searchAndDownload() {
  const downloader = new YTDownloader();

  try {
    // Search for videos
    const searchQuery = 'Node.js tutorial for beginners';
    console.log(`🔍 Searching for: "${searchQuery}"`);
    
    const results = await downloader.search(searchQuery, { count: 5 });
    
    console.log(`\nFound ${results.length} results:`);
    results.forEach((video, index) => {
      console.log(`\n${index + 1}. ${video.title}`);
      console.log(`   📺 Channel: ${video.uploader}`);
      console.log(`   ⏱️ Duration: ${video.duration_string || 'N/A'}`);
      console.log(`   🔗 URL: ${video.webpage_url}`);
    });
    
    // Download the first result
    if (results.length > 0) {
      console.log(`\n⬇️ Downloading first result: "${results[0].title}"`);
      
      const filePath = await downloader.downloadVideo(results[0].webpage_url, {
        quality: '720p',
        format: 'mp4',
        metadata: true
      });
      
      console.log(`✓ Downloaded: ${filePath}`);
      
      // Get detailed info
      const info = await downloader.getVideoInfo(results[0].webpage_url);
      console.log(`\n📋 Detailed information:`);
      console.log(`   Title: ${info.title}`);
      console.log(`   Description: ${info.description?.substring(0, 100)}...`);
      console.log(`   Upload date: ${info.upload_date}`);
      console.log(`   View count: ${info.view_count?.toLocaleString()}`);
      console.log(`   Like count: ${info.like_count?.toLocaleString() || 'N/A'}`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run the example
if (require.main === module) {
  searchAndDownload();
}

module.exports = searchAndDownload;
