#!/usr/bin/env node

const { YTDownloader } = require('./src/index');
const chalk = require('chalk');

/**
 * Check available formats for a YouTube video
 */

// Get URL from command line arguments
const url = process.argv[2];

if (!url) {
  console.log(chalk.red('Error: Please provide a YouTube URL'));
  console.log(chalk.yellow('Usage:'));
  console.log('  node check-formats.js "YouTube_URL"');
  console.log(chalk.yellow('Example:'));
  console.log('  node check-formats.js "https://youtube.com/watch?v=VIDEO_ID"');
  process.exit(1);
}

async function checkFormats() {
  const downloader = new YTDownloader();

  try {
    console.log(chalk.blue('Fetching available formats...'));
    console.log(chalk.gray(`Video: ${url}`));
    console.log('');
    
    // Get available formats
    const formats = await downloader.getAvailableFormats(url);
    
    console.log(chalk.green('Available Formats:'));
    console.log(formats);
    
    console.log('');
    console.log(chalk.yellow('Common quality options:'));
    console.log('  - best (highest quality available)');
    console.log('  - 1080p');
    console.log('  - 720p');
    console.log('  - 480p');
    console.log('  - 360p');
    console.log('  - worst (lowest quality)');
    
    console.log('');
    console.log(chalk.cyan('Usage examples:'));
    console.log(`  npm run download "${url}" --quality 720p`);
    console.log(`  npm run download "${url}" --quality 1080p`);
    console.log(`  npm run download "${url}" --quality best`);
    
  } catch (error) {
    console.error(chalk.red(`Error: ${error.message}`));
    process.exit(1);
  }
}

// Run the format check
checkFormats();
