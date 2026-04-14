#!/usr/bin/env node

const { YTDownloader } = require('./src/index');
const chalk = require('chalk');

/**
 * Download with specific quality - works around npm argument issues
 */

// Get URL and quality from command line
const url = process.argv[2];
const quality = process.argv[3] || 'best';

if (!url) {
  console.log(chalk.red('Error: Please provide a YouTube URL'));
  console.log(chalk.yellow('Usage:'));
  console.log('  node download-quality.js "YouTube_URL" [quality]');
  console.log(chalk.yellow('Examples:'));
  console.log('  node download-quality.js "https://youtube.com/watch?v=VIDEO_ID" 1080p');
  console.log('  node download-quality.js "https://youtube.com/watch?v=VIDEO_ID" 720p');
  console.log('  node download-quality.js "https://youtube.com/watch?v=VIDEO_ID" best');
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
    console.log(`   Quality: ${quality}`);
    console.log(`   Format: mp4`);
    console.log(`   Output Dir: ./downloads`);
    
    const filePath = await downloader.downloadVideo(url, {
      quality: quality,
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
