#!/usr/bin/env node

const fs = require('fs-extra');
const path = require('path');
const https = require('https');
const { exec } = require('child_process');
const chalk = require('chalk');

/**
 * Download required executables for YouTube Downloader
 */

const executables = [
  {
    name: 'yt-dlp.exe',
    url: 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe',
    description: 'YouTube video downloader'
  },
  {
    name: 'ffmpeg.exe',
    url: 'https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip',
    description: 'Video processing tool',
    isZip: true,
    extractFrom: 'ffmpeg-master-latest-win64-gpl/bin/ffmpeg.exe'
  },
  {
    name: 'ffprobe.exe',
    url: 'https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip',
    description: 'Media analysis tool',
    isZip: true,
    extractFrom: 'ffmpeg-master-latest-win64-gpl/bin/ffprobe.exe'
  }
];

function downloadFile(url, filename) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filename);
    
    https.get(url, (response) => {
      if (response.statusCode === 302 || response.statusCode === 301) {
        // Handle redirects
        return downloadFile(response.headers.location, filename).then(resolve).catch(reject);
      }
      
      response.pipe(file);
      
      file.on('finish', () => {
        file.close();
        resolve(filename);
      });
    }).on('error', (err) => {
      fs.unlink(filename, () => {}); // Delete the file if there was an error
      reject(err);
    });
  });
}

async function downloadExecutable(executable) {
  console.log(chalk.blue(`📥 Downloading ${executable.name}...`));
  
  try {
    if (executable.isZip) {
      // For FFmpeg, we need to handle the zip file
      console.log(chalk.yellow(`⚠️  ${executable.name} requires manual setup:`));
      console.log(`   1. Download from: ${executable.url}`);
      console.log(`   2. Extract the zip file`);
      console.log(`   3. Copy ${executable.extractFrom} to this directory`);
      console.log(`   4. Rename to ${executable.name}`);
      return false;
    } else {
      await downloadFile(executable.url, executable.name);
      console.log(chalk.green(`✓ Downloaded ${executable.name}`));
      return true;
    }
  } catch (error) {
    console.log(chalk.red(`✗ Failed to download ${executable.name}: ${error.message}`));
    return false;
  }
}

async function main() {
  console.log(chalk.blue('🚀 Downloading required executables...'));
  
  let successCount = 0;
  
  for (const executable of executables) {
    const success = await downloadExecutable(executable);
    if (success) successCount++;
  }
  
  console.log(chalk.blue(`\n📊 Summary: ${successCount}/${executables.length} executables downloaded`));
  
  if (successCount < executables.length) {
    console.log(chalk.yellow('\n⚠️  Some executables require manual download:'));
    console.log(chalk.yellow('\nFor FFmpeg and FFprobe:'));
    console.log('1. Visit: https://github.com/BtbN/FFmpeg-Builds/releases/latest');
    console.log('2. Download: ffmpeg-master-latest-win64-gpl.zip');
    console.log('3. Extract the zip file');
    console.log('4. Copy ffmpeg.exe and ffprobe.exe from the bin/ folder to this directory');
    console.log(chalk.yellow('\nFor yt-dlp:'));
    console.log('1. Visit: https://github.com/yt-dlp/yt-dlp/releases/latest');
    console.log('2. Download: yt-dlp.exe');
    console.log('3. Place it in this directory');
  }
  
  console.log(chalk.green('\n✅ Executable download process completed!'));
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = main;
