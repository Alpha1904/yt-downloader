#!/usr/bin/env node

const { YTDownloader } = require('./src/index');
const chalk = require('chalk');

/**
 * Download with specific format code
 */

// Get URL and format from command line
const url = process.argv[2];
const format = process.argv[3] || 'best';

if (!url) {
  console.log(chalk.red('Error: Please provide a YouTube URL'));
  console.log(chalk.yellow('Usage:'));
  console.log('  node download-format.js "YouTube_URL" [format]');
  console.log(chalk.yellow('Examples:'));
  console.log('  node download-format.js "https://youtube.com/watch?v=VIDEO_ID" best');
  console.log('  node download-format.js "https://youtube.com/watch?v=VIDEO_ID" 18'); // 360p
  console.log('  node download-format.js "https://youtube.com/watch?v=VIDEO_ID" 135'); // 480p
  console.log('  node download-format.js "https://youtube.com/watch?v=VIDEO_ID" 298'); // 720p60
  console.log('  node download-format.js "https://youtube.com/watch?v=VIDEO_ID" 299'); // 1080p60
  console.log(chalk.yellow('\nCommon format codes:'));
  console.log('  160 - 144p');
  console.log('  133 - 240p');
  console.log('  18 - 360p');
  console.log('  135 - 480p');
  console.log('  298 - 720p60');
  console.log('  299 - 1080p60');
  console.log('  best - highest quality available');
  process.exit(1);
}

async function downloadVideo() {
  const downloader = new YTDownloader();

  try {
    console.log(chalk.blue('Fetching video information...'));
    
    // Get video info first
    const info = await downloader.getVideoInfo(url);
    
    console.log(chalk.green('\nVideo Information:'));
    console.log(`   Title: ${info.title}`);
    console.log(`   Duration: ${info.duration_string}`);
    console.log(`   Uploader: ${info.uploader}`);
    console.log(`   Upload Date: ${info.upload_date}`);
    console.log(`   View Count: ${info.view_count?.toLocaleString() || 'N/A'}`);
    
    console.log(chalk.blue(`\nStarting download...`));
    console.log(`   Format: ${format}`);
    console.log(`   Output Dir: ./downloads`);
    
    const filePath = await downloader.downloadVideo(url, {
      quality: format,
      format: 'mp4',
      metadata: true
    });
    
    console.log(chalk.green(`\nDownload completed successfully!`));
    console.log(`File saved to: ${filePath}`);
    
    // Show file size
    const fs = require('fs-extra');
    const stats = await fs.stat(filePath);
    const fileSize = (stats.size / 1024 / 1024).toFixed(2);
    console.log(`File size: ${fileSize} MB`);
    
  } catch (error) {
    console.error(chalk.red(`\nError: ${error.message}`));
    process.exit(1);
  }
}

// Run the download
downloadVideo();
