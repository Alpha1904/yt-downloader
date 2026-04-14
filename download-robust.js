#!/usr/bin/env node

const { spawn } = require('child_process');
const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');

/**
 * Robust download script with multiple extraction methods
 */

// Get URL and format from command line
const url = process.argv[2];
const format = process.argv[3] || '';

if (!url) {
  console.log(chalk.red('Error: Please provide a YouTube URL'));
  console.log(chalk.yellow('Usage:'));
  console.log('  node download-robust.js "YouTube_URL" [format]');
  console.log(chalk.yellow('Examples:'));
  console.log('  node download-robust.js "https://youtube.com/watch?v=VIDEO_ID"');
  console.log('  node download-robust.js "https://youtube.com/watch?v=VIDEO_ID" 18'); // 360p
  process.exit(1);
}

async function downloadVideo() {
  const ytDlpPath = path.resolve(__dirname, 'yt-dlp.exe');
  const outputDir = path.resolve(__dirname, 'downloads');
  
  await fs.ensureDir(outputDir);
  
  console.log(chalk.blue('Starting robust download...'));
  console.log(`   URL: ${url}`);
  console.log(`   Format: ${format || 'best (auto-selected)'}`);
  
  // Try multiple extraction methods
  const methods = [
    {
      name: 'Standard extraction',
      args: [
        '--output', path.join(outputDir, '%(title)s.%(ext)s'),
        '--no-playlist',
        '--js-runtimes', 'node'
      ]
    },
    {
      name: 'Fallback extraction',
      args: [
        '--output', path.join(outputDir, '%(title)s.%(ext)s'),
        '--no-playlist',
        '--extract-flat'
      ]
    },
    {
      name: 'Direct extraction',
      args: [
        '--output', path.join(outputDir, '%(title)s.%(ext)s'),
        '--no-playlist',
        '--no-cache',
        '--no-check-certificate'
      ]
    }
  ];
  
  // Add format selection if specified
  if (format) {
    methods.forEach(method => {
      if (format === 'best') {
        method.args.push('--format', 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best');
      } else {
        method.args.push('--format', format);
      }
    });
  } else {
    methods.forEach(method => {
      method.args.push('--format', 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best');
    });
  }
  
  methods.forEach(method => {
    method.args.push(url);
  });
  
  // Try each method
  for (const method of methods) {
    console.log(chalk.yellow(`\nTrying: ${method.name}`));
    
    try {
      const result = await tryDownload(ytDlpPath, method.args);
      if (result.success) {
        console.log(chalk.green(`✓ Success with ${method.name}!`));
        console.log(`File: ${path.basename(result.file)}`);
        console.log(`Size: ${result.size} MB`);
        return;
      }
    } catch (error) {
      console.log(chalk.red(`✗ ${method.name} failed: ${error.message}`));
    }
  }
  
  console.log(chalk.red('\nAll extraction methods failed'));
  console.log(chalk.yellow('Suggestions:'));
  console.log('1. Try a different video URL');
  console.log('2. Check if video is public and accessible');
  console.log('3. Try updating yt-dlp: pip install --upgrade yt-dlp');
  console.log('4. Use browser to verify video is available');
}

async function tryDownload(ytDlpPath, args) {
  return new Promise((resolve, reject) => {
    const process = spawn(ytDlpPath, args, { 
      stdio: 'pipe',
      timeout: 30000 
    });
    
    let output = '';
    let error = '';
    let downloadedFile = '';
    
    process.stdout.on('data', (data) => {
      const text = data.toString();
      output += text;
      
      const fileMatch = text.match(/\[download\] Destination: (.+)/);
      if (fileMatch) {
        downloadedFile = fileMatch[1];
      }
    });
    
    process.stderr.on('data', (data) => {
      const text = data.toString();
      error += text;
    });
    
    process.on('close', (code) => {
      if (code === 0) {
        if (downloadedFile && fs.existsSync(downloadedFile)) {
          const stats = fs.statSync(downloadedFile);
          const fileSize = (stats.size / 1024 / 1024).toFixed(2);
          resolve({
            success: true,
            file: downloadedFile,
            size: fileSize
          });
        } else {
          reject(new Error('Download completed but file not found'));
        }
      } else {
        reject(new Error(`Exit code ${code}: ${error}`));
      }
    });
    
    process.on('error', (err) => {
      reject(new Error(`Process error: ${err.message}`));
    });
  });
}

// Run the download
downloadVideo().catch(error => {
  console.error(chalk.red(`\nFatal error: ${error.message}`));
  process.exit(1);
});
