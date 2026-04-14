const { YTDownloader } = require('../src/index');

/**
 * Batch processing example - download and process multiple videos
 */
async function batchProcessing() {
  const downloader = new YTDownloader();

  try {
    // Array of video URLs to process
    const videoUrls = [
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://www.youtube.com/watch?v=9bZkp7q19f0',
      'https://www.youtube.com/watch?v=kJQP7kiw5Fk'
    ];
    
    console.log(`🔄 Processing ${videoUrls.length} videos...`);
    
    const results = [];
    
    // Process videos in parallel (with some limits to avoid overwhelming)
    const batchSize = 2; // Process 2 videos at a time
    
    for (let i = 0; i < videoUrls.length; i += batchSize) {
      const batch = videoUrls.slice(i, i + batchSize);
      
      console.log(`\n📦 Processing batch ${Math.floor(i/batchSize) + 1}...`);
      
      const batchPromises = batch.map(async (url, index) => {
        const videoIndex = i + index + 1;
        
        try {
          console.log(`\n${videoIndex}. Downloading video...`);
          
          // Download video
          const videoPath = await downloader.downloadVideo(url, {
            quality: '720p',
            format: 'mp4',
            metadata: true
          });
          
          // Get video info
          const info = await downloader.getVideoInfo(url);
          
          // Extract audio
          console.log(`${videoIndex}. Extracting audio...`);
          const audioPath = await downloader.extractAudio(url, {
            format: 'mp3',
            metadata: true
          });
          
          // Create thumbnail
          console.log(`${videoIndex}. Creating thumbnail...`);
          const thumbnailPath = await downloader.downloadAndCreateThumbnail(
            url,
            `downloads/thumbnail-${videoIndex}.jpg`,
            { timestamp: '00:00:05' }
          );
          
          const result = {
            index: videoIndex,
            title: info.title,
            videoPath,
            audioPath,
            thumbnailPath,
            duration: info.duration_string,
            uploader: info.uploader
          };
          
          console.log(`${videoIndex}. ✅ Completed: ${info.title}`);
          return result;
          
        } catch (error) {
          console.error(`${videoIndex}. ❌ Failed: ${error.message}`);
          return {
            index: videoIndex,
            url,
            error: error.message
          };
        }
      });
      
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
      
      // Small delay between batches to be respectful
      if (i + batchSize < videoUrls.length) {
        console.log('\n⏳ Waiting 2 seconds before next batch...');
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
    
    // Summary
    console.log('\n📊 Batch Processing Summary:');
    console.log('='.repeat(50));
    
    const successful = results.filter(r => !r.error);
    const failed = results.filter(r => r.error);
    
    console.log(`✅ Successful: ${successful.length}`);
    console.log(`❌ Failed: ${failed.length}`);
    
    if (successful.length > 0) {
      console.log('\n✅ Successfully processed:');
      successful.forEach(result => {
        console.log(`   ${result.index}. ${result.title}`);
        console.log(`      📹 Video: ${result.videoPath}`);
        console.log(`      🎵 Audio: ${result.audioPath}`);
        console.log(`      🖼️ Thumbnail: ${result.thumbnailPath}`);
        console.log(`      ⏱️ Duration: ${result.duration}`);
      });
    }
    
    if (failed.length > 0) {
      console.log('\n❌ Failed to process:');
      failed.forEach(result => {
        console.log(`   ${result.index}. ${result.url}`);
        console.log(`      Error: ${result.error}`);
      });
    }
    
    console.log('\n🎉 Batch processing completed!');
    
  } catch (error) {
    console.error('❌ Batch processing error:', error.message);
  }
}

// Run the example
if (require.main === module) {
  batchProcessing();
}

module.exports = batchProcessing;
