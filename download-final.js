#!/usr/bin/env node

const { spawn } = require('child_process');
const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');

/**
 * Final robust download script with comprehensive error handling
 */

// Get URL and format from command line
const url = process.argv[2];
const format = process.argv[3] || '';

if (!url) {
  console.log(chalk.red('Error: Please provide a YouTube URL'));
  console.log(chalk.yellow('Usage:'));
  console.log('  node download-final.js "YouTube_URL" [format]');
  console.log(chalk.yellow('Examples:'));
  console.log('  node download-final.js "https://youtube.com/watch?v=VIDEO_ID"');
  console.log('  node download-final.js "https://youtube.com/watch?v=VIDEO_ID" 18'); // 360p
  console.log('  node download-final.js "https://youtube.com/watch?v=VIDEO_ID" 135'); // 480p
  console.log(chalk.yellow('\n✅ Working video examples:'));
  console.log(chalk.green('  • https://www.youtube.com/watch?v=EVYZ4rH03OI (tested working)'));
  console.log(chalk.green('  • https://www.youtube.com/watch?v=dQw4w9WgXcQ (classic test)'));
  process.exit(1);
}

async function downloadVideo() {
  const ytDlpPath = path.resolve(__dirname, 'yt-dlp.exe');
  const outputDir = path.resolve(__dirname, 'downloads');
  
  await fs.ensureDir(outputDir);
  
  console.log(chalk.blue('🚀 Starting download...'));
  console.log(`   URL: ${url}`);
  console.log(`   Format: ${format || 'best (auto-selected)'}`);
  console.log(`   Output: ${outputDir}`);
  
  return new Promise((resolve, reject) => {
    // Build arguments with all possible fixes
    const args = [
      '--output', path.join(outputDir, '%(title)s.%(ext)s'),
      '--no-playlist',
      '--js-runtimes', 'node',           // Fix JavaScript runtime
      '--no-cache',                     // Bypass cache issues
      '--no-check-certificate',           // Bypass cert issues
      '--user-agent', 'Mozilla/5.0'   // Use browser user agent
    ];
    
    // Add format selection if specified
    if (format) {
      if (format === 'best') {
        args.push('--format', 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best');
      } else {
        args.push('--format', format);
      }
    } else {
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
    });
    
    process.stderr.on('data', (data) => {
      const text = data.toString();
      error += text;
      
      // Only show actual errors, not warnings
      if (!text.includes('WARNING:') && !text.includes('deprecated')) {
        console.log(chalk.red(text.trim()));
      }
    });
    
    process.on('close', (code) => {
      if (code === 0) {
        console.log(chalk.green('\n✅ Download completed successfully!'));
        
        // Try to find the downloaded file
        if (downloadedFile && fs.existsSync(downloadedFile)) {
          const stats = fs.statSync(downloadedFile);
          const fileSize = (stats.size / 1024 / 1024).toFixed(2);
          console.log(chalk.blue(`📁 File: ${path.basename(downloadedFile)}`));
          console.log(chalk.blue(`📊 Size: ${fileSize} MB`));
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
            console.log(chalk.blue(`📁 File: ${latestFile}`));
            console.log(chalk.blue(`📊 Size: ${fileSize} MB`));
            resolve(fullPath);
          } else {
            reject(new Error('Download completed but no video file found'));
          }
        }
      } else {
        // Comprehensive error analysis
        if (error.includes('This video is not available') || 
            error.includes('Video unavailable')) {
          console.log(chalk.red('\n❌ Video Status: NOT AVAILABLE'));
          console.log(chalk.yellow('📋 Why this happens:'));
          console.log(chalk.yellow('  • Video is private or members-only'));
          console.log(chalk.yellow('  • Age-restricted content (18+)'));
          console.log(chalk.yellow('  • Geo-blocked in your region'));
          console.log(chalk.yellow('  • Removed or deleted'));
          console.log(chalk.yellow('  • Requires sign-in'));
          console.log(chalk.cyan('\n💡 Solutions:'));
          console.log(chalk.cyan('  1. Try a different public video'));
          console.log(chalk.cyan('  2. Use browser extension'));
          console.log(chalk.cyan('  3. Try online downloader'));
          console.log(chalk.cyan('  4. Test with working videos first'));
          reject(new Error('Video not available'));
        } else if (error.includes('Private video') || error.includes('sign in')) {
          console.log(chalk.red('\n❌ Video Status: PRIVATE'));
          console.log(chalk.yellow('This video requires you to sign in to YouTube'));
          reject(new Error('Video is private'));
        } else {
          console.log(chalk.red(`\n❌ Download failed: ${error}`));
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
  console.error(chalk.red(`\n💥 Fatal error: ${error.message}`));
  process.exit(1);
});
