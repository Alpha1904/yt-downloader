#!/usr/bin/env node

const { YTDownloader } = require('./src/index');
const path = require('path');
const chalk = require('chalk');

/**
 * Simple download script that handles URL encoding properly
 */

// Get URL from command line arguments
const url = process.argv[2];

if (!url) {
  console.log(chalk.red('Error: Please provide a YouTube URL'));
  console.log(chalk.yellow('Usage:'));
  console.log('  node download.js "YouTube_URL"');
  console.log(chalk.yellow('Examples:'));
  console.log('  node download.js "https://youtube.com/watch?v=VIDEO_ID"');
  console.log('  node download.js "https://youtube.com/watch?v=VIDEO_ID&list=LIST_ID"');
  process.exit(1);
}

async function downloadVideo() {
  const downloader = new YTDownloader();

  try {
    console.log(chalk.blue('Fetching video information...'));
    
    // Get video info first
    const info = await downloader.getVideoInfo(url);
    
    console.log(chalk.green('Video Information:'));
    console.log(`   Title: ${info.title}`);
    console.log(`   Duration: ${info.duration_string}`);
    console.log(`   Uploader: ${info.uploader}`);
    console.log(`   Upload Date: ${info.upload_date}`);
    console.log(`   View Count: ${info.view_count?.toLocaleString() || 'N/A'}`);
    
    console.log(chalk.blue('Starting download...'));
    console.log(`   Quality: best`);
    console.log(`   Format: mp4`);
    console.log(`   Output Dir: ./downloads`);
    
    const filePath = await downloader.downloadVideo(url, {
      quality: 'best',
      format: 'mp4',
      metadata: true
    });
    
    console.log(chalk.green('Download completed successfully!'));
    console.log(`File saved to: ${filePath}`);
    
    // Show file size
    const fs = require('fs-extra');
    const stats = await fs.stat(filePath);
    const fileSize = (stats.size / 1024 / 1024).toFixed(2);
    console.log(`File size: ${fileSize} MB`);
    
  } catch (error) {
    console.error(chalk.red(`Error: ${error.message}`));
    process.exit(1);
  }
}

// Run the download
downloadVideo();
