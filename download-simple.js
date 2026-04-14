#!/usr/bin/env node

const { spawn } = require('child_process');
const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');

/**
 * Simple direct download using yt-dlp
 */

// Get URL and format from command line
const url = process.argv[2];
const format = process.argv[3] || 'best';

if (!url) {
  console.log(chalk.red('Error: Please provide a YouTube URL'));
  console.log(chalk.yellow('Usage:'));
  console.log('  node download-simple.js "YouTube_URL" [format]');
  console.log(chalk.yellow('Examples:'));
  console.log('  node download-simple.js "https://youtube.com/watch?v=VIDEO_ID" best');
  console.log('  node download-simple.js "https://youtube.com/watch?v=VIDEO_ID" 18'); // 360p
  console.log('  node download-simple.js "https://youtube.com/watch?v=VIDEO_ID" 135'); // 480p
  console.log('  node download-simple.js "https://youtube.com/watch?v=VIDEO_ID" 298'); // 720p60
  console.log('  node download-simple.js "https://youtube.com/watch?v=VIDEO_ID" 299'); // 1080p60
  process.exit(1);
}

async function downloadVideo() {
  const ytDlpPath = path.resolve(__dirname, 'yt-dlp.exe');
  const outputDir = path.resolve(__dirname, 'downloads');
  
  // Ensure downloads directory exists
  await fs.ensureDir(outputDir);
  
  console.log(chalk.blue('Starting download...'));
  console.log(`   URL: ${url}`);
  console.log(`   Format: ${format}`);
  console.log(`   Output: ${outputDir}`);
  
  return new Promise((resolve, reject) => {
    const args = [
      '--format', format,
      '--output', path.join(outputDir, '%(title)s.%(ext)s'),
      '--no-playlist',
      url
    ];
    
    console.log(chalk.gray(`Command: ${ytDlpPath} ${args.join(' ')}`));
    
    const process = spawn(ytDlpPath, args);
    let output = '';
    let error = '';
    let downloadedFile = '';
    
    process.stdout.on('data', (data) => {
      const text = data.toString();
      output += text;
      console.log(text.trim());
      
      // Extract filename
      const fileMatch = text.match(/\[download\] Destination: (.+)/);
      if (fileMatch) {
        downloadedFile = fileMatch[1];
      }
    });
    
    process.stderr.on('data', (data) => {
      const text = data.toString();
      error += text;
      console.log(text.trim());
    });
    
    process.on('close', (code) => {
      if (code === 0) {
        console.log(chalk.green('\nDownload completed!'));
        
        // Try to find the downloaded file
        if (downloadedFile && fs.existsSync(downloadedFile)) {
          const stats = fs.statSync(downloadedFile);
          const fileSize = (stats.size / 1024 / 1024).toFixed(2);
          console.log(`File: ${path.basename(downloadedFile)}`);
          console.log(`Size: ${fileSize} MB`);
          resolve(downloadedFile);
        } else {
          // List files in downloads directory
          const files = fs.readdirSync(outputDir);
          const videoFiles = files.filter(f => 
            f.endsWith('.mp4') || f.endsWith('.webm') || f.endsWith('.mkv')
          );
          
          if (videoFiles.length > 0) {
            const latestFile = videoFiles[videoFiles.length - 1];
            const fullPath = path.join(outputDir, latestFile);
            const stats = fs.statSync(fullPath);
            const fileSize = (stats.size / 1024 / 1024).toFixed(2);
            console.log(`File: ${latestFile}`);
            console.log(`Size: ${fileSize} MB`);
            resolve(fullPath);
          } else {
            reject(new Error('Download completed but no video file found'));
          }
        }
      } else {
        reject(new Error(`Download failed: ${error}`));
      }
    });
    
    process.on('error', (err) => {
      reject(new Error(`Process error: ${err.message}`));
    });
  });
}

// Run the download
downloadVideo().catch(error => {
  console.error(chalk.red(`Error: ${error.message}`));
  process.exit(1);
});
