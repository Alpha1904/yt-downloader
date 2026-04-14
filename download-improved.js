#!/usr/bin/env node

const { spawn } = require('child_process');
const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');

/**
 * Improved download script with better format selection and error handling
 */

// Get URL and format from command line
const url = process.argv[2];
const format = process.argv[3] || '';

if (!url) {
  console.log(chalk.red('Error: Please provide a YouTube URL'));
  console.log(chalk.yellow('Usage:'));
  console.log('  node download-improved.js "YouTube_URL" [format]');
  console.log(chalk.yellow('Examples:'));
  console.log('  node download-improved.js "https://youtube.com/watch?v=VIDEO_ID"');
  console.log('  node download-improved.js "https://youtube.com/watch?v=VIDEO_ID" 18'); // 360p
  console.log('  node download-improved.js "https://youtube.com/watch?v=VIDEO_ID" 135'); // 480p
  console.log('  node download-improved.js "https://youtube.com/watch?v=VIDEO_ID" 298'); // 720p60
  console.log('  node download-improved.js "https://youtube.com/watch?v=VIDEO_ID" 299'); // 1080p60
  process.exit(1);
}

async function downloadVideo() {
  const ytDlpPath = path.resolve(__dirname, 'yt-dlp.exe');
  const outputDir = path.resolve(__dirname, 'downloads');
  
  // Ensure downloads directory exists
  await fs.ensureDir(outputDir);
  
  console.log(chalk.blue('Starting download...'));
  console.log(`   URL: ${url}`);
  console.log(`   Format: ${format || 'best (auto-selected)'}`);
  console.log(`   Output: ${outputDir}`);
  
  return new Promise((resolve, reject) => {
    // Build arguments - use better format selection
    const args = [
      '--output', path.join(outputDir, '%(title)s.%(ext)s'),
      '--no-playlist'
    ];
    
    // Add format selection if specified
    if (format) {
      if (format === 'best') {
        // Use 'bestvideo+bestaudio/best' for better quality
        args.push('--format', 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best');
      } else {
        args.push('--format', format);
      }
    } else {
      // Default: best video + audio merge, fallback to best available
      args.push('--format', 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best');
    }
    
    args.push(url);
    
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
      
      // Check for video unavailable error
      if (text.includes('This video is not available') || 
          text.includes('ERROR:') || 
          text.includes('Video unavailable')) {
        error += text;
      }
    });
    
    process.stderr.on('data', (data) => {
      const text = data.toString();
      error += text;
      
      // Don't show warnings as errors, only actual errors
      if (!text.includes('WARNING:') && !text.includes('deprecated')) {
        console.log(chalk.red(text.trim()));
      }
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
        // Check for specific error messages
        if (error.includes('This video is not available') || 
            error.includes('Video unavailable') ||
            error.includes('ERROR:')) {
          reject(new Error('Video is not available or has been removed'));
        } else if (error.includes('Private video') || error.includes('sign in')) {
          reject(new Error('Video is private - you need to sign in to view it'));
        } else if (error.includes('age restricted') || error.includes('age')) {
          reject(new Error('Video is age restricted'));
        } else {
          reject(new Error(`Download failed: ${error}`));
        }
      }
    });
    
    process.on('error', (err) => {
      reject(new Error(`Process error: ${err.message}`));
    });
  });
}

// Run the download
downloadVideo().catch(error => {
  console.error(chalk.red(`\nError: ${error.message}`));
  console.log(chalk.yellow('\nSuggestions:'));
  console.log('1. Check if the video URL is correct');
  console.log('2. Try a different video to test if the downloader works');
  console.log('3. Some videos may be private, age-restricted, or region-locked');
  console.log('4. Use quotes around URLs with special characters');
  process.exit(1);
});
