#!/usr/bin/env node

const { YTDownloader } = require('./src/index');
const path = require('path');
const chalk = require('chalk');

/**
 * Fixed Command-line interface for YouTube Downloader
 */

// Parse command line arguments properly
const args = process.argv.slice(2);
let url = '';
const options = {
  quality: 'best',
  format: 'mp4',
  audioOnly: false,
  outputDir: './downloads',
  metadata: false,
  subtitle: false,
  infoOnly: false
};

// Parse arguments
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  
  if (arg.startsWith('http')) {
    url = arg;
  } else if (arg === '--quality' && i + 1 < args.length) {
    options.quality = args[++i];
  } else if (arg === '--format' && i + 1 < args.length) {
    options.format = args[++i];
  } else if (arg === '--audio-only') {
    options.audioOnly = true;
  } else if (arg === '--output-dir' && i + 1 < args.length) {
    options.outputDir = args[++i];
  } else if (arg === '--metadata') {
    options.metadata = true;
  } else if (arg === '--subtitle') {
    options.subtitle = true;
  } else if (arg === '--info-only') {
    options.infoOnly = true;
  }
}

if (!url) {
  console.log(chalk.red('Error: Please provide a YouTube URL'));
  console.log(chalk.yellow('\nUsage:'));
  console.log('  node cli-fixed.js <YouTube_URL> [options]');
  console.log(chalk.yellow('\nExamples:'));
  console.log('  node cli-fixed.js https://youtube.com/watch?v=VIDEO_ID');
  console.log('  node cli-fixed.js https://youtube.com/watch?v=VIDEO_ID --quality 1080p --format mp4');
  console.log('  node cli-fixed.js https://youtube.com/watch?v=VIDEO_ID --audio-only --format mp3');
  console.log(chalk.yellow('\nOptions:'));
  console.log('  --quality <quality>     Video quality (best, 1080p, 720p, 480p, etc.)');
  console.log('  --format <format>       Output format (mp4, webm, avi, mp3, etc.)');
  console.log('  --audio-only            Extract audio only');
  console.log('  --output-dir <dir>      Output directory (default: ./downloads)');
  console.log('  --metadata              Embed metadata');
  console.log('  --subtitle              Download subtitles');
  console.log('  --info-only             Show video info only, no download');
  process.exit(1);
}

async function downloadVideo() {
  const downloader = new YTDownloader({
    outputDir: options.outputDir
  });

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
    
    if (options.infoOnly) {
      console.log(chalk.yellow('\nInfo-only mode - not downloading'));
      return;
    }
    
    console.log(chalk.blue(`\nStarting download...`));
    console.log(`   Quality: ${options.quality}`);
    console.log(`   Format: ${options.format}`);
    console.log(`   Audio Only: ${options.audioOnly ? 'Yes' : 'No'}`);
    console.log(`   Output Dir: ${options.outputDir}`);
    
    let filePath;
    
    if (options.audioOnly) {
      filePath = await downloader.extractAudio(url, {
        format: options.format,
        metadata: options.metadata
      });
    } else {
      filePath = await downloader.downloadVideo(url, {
        quality: options.quality,
        format: options.format,
        metadata: options.metadata,
        subtitle: options.subtitle
      });
    }
    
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
