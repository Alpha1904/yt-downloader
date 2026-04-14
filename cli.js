#!/usr/bin/env node

const { YTDownloader } = require('./src/index');
const path = require('path');
const chalk = require('chalk');

/**
 * Command-line interface for YouTube Downloader
 */

// Parse command line arguments
const args = process.argv.slice(2);
const url = args[0];

if (!url) {
  console.log(chalk.red('❌ Error: Please provide a YouTube URL'));
  console.log(chalk.yellow('\nUsage:'));
  console.log('  node cli.js <YouTube_URL> [options]');
  console.log(chalk.yellow('\nExamples:'));
  console.log('  node cli.js https://youtube.com/watch?v=VIDEO_ID');
  console.log('  node cli.js https://youtube.com/watch?v=VIDEO_ID --quality 1080p --format mp4');
  console.log('  node cli.js https://youtube.com/watch?v=VIDEO_ID --audio-only --format mp3');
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

// Parse options
const options = {
  quality: 'best',
  format: 'mp4',
  audioOnly: false,
  outputDir: './downloads',
  metadata: false,
  subtitle: false,
  infoOnly: false
};

for (let i = 1; i < args.length; i++) {
  const arg = args[i];
  
  switch (arg) {
    case '--quality':
      options.quality = args[++i];
      break;
    case '--format':
      options.format = args[++i];
      break;
    case '--audio-only':
      options.audioOnly = true;
      break;
    case '--output-dir':
      options.outputDir = args[++i];
      break;
    case '--metadata':
      options.metadata = true;
      break;
    case '--subtitle':
      options.subtitle = true;
      break;
    case '--info-only':
      options.infoOnly = true;
      break;
    default:
      if (arg.startsWith('--')) {
        console.log(chalk.red(`❌ Unknown option: ${arg}`));
        process.exit(1);
      }
  }
}

async function downloadVideo() {
  const downloader = new YTDownloader({
    outputDir: options.outputDir
  });

  try {
    console.log(chalk.blue('🔍 Fetching video information...'));
    
    // Get video info first
    const info = await downloader.getVideoInfo(url);
    
    console.log(chalk.green('\n📹 Video Information:'));
    console.log(`   Title: ${info.title}`);
    console.log(`   Duration: ${info.duration_string}`);
    console.log(`   Uploader: ${info.uploader}`);
    console.log(`   Upload Date: ${info.upload_date}`);
    console.log(`   View Count: ${info.view_count?.toLocaleString() || 'N/A'}`);
    
    if (options.infoOnly) {
      console.log(chalk.yellow('\nℹ️  Info-only mode - not downloading'));
      return;
    }
    
    console.log(chalk.blue(`\n⬇️  Starting download...`));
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
    
    console.log(chalk.green(`\n✅ Download completed successfully!`));
    console.log(`📁 File saved to: ${filePath}`);
    
    // Show file size
    const fs = require('fs-extra');
    const stats = await fs.stat(filePath);
    const fileSize = (stats.size / 1024 / 1024).toFixed(2);
    console.log(`📊 File size: ${fileSize} MB`);
    
  } catch (error) {
    console.error(chalk.red(`\n❌ Error: ${error.message}`));
    process.exit(1);
  }
}

// Run the download
downloadVideo();
