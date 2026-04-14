#!/usr/bin/env node

const { spawn } = require('child_process');
const chalk = require('chalk');

/**
 * Check why specific videos are not available through yt-dlp
 */

const url = process.argv[2];

if (!url) {
  console.log(chalk.red('Error: Please provide a YouTube URL'));
  console.log(chalk.yellow('Usage:'));
  console.log('  node video-status-checker.js "YouTube_URL"');
  process.exit(1);
}

async function checkVideoStatus() {
  console.log(chalk.blue(`Checking video status: ${url}\n`));
  
  const path = require('path');
const ytDlpPath = path.resolve(__dirname, 'yt-dlp.exe');
  
  // Method 1: Check with --simulate
  console.log(chalk.yellow('1. Testing with simulation mode...'));
  await testMethod(['--simulate', '--format', 'best', url], 'Simulation');
  
  // Method 2: Check with --no-download
  console.log(chalk.yellow('\n2. Testing with no-download mode...'));
  await testMethod(['--no-download', '--print', 'title', url], 'No-download');
  
  // Method 3: Check with --list-formats
  console.log(chalk.yellow('\n3. Testing format listing...'));
  await testMethod(['--list-formats', url], 'Format listing');
  
  console.log(chalk.cyan('\n📋 Analysis:'));
  console.log(chalk.cyan('If all methods show "not available", the video likely:'));
  console.log(chalk.red('  • Private or members-only'));
  console.log(chalk.red('  • Age-restricted content'));
  console.log(chalk.red('  • Geo-blocked in your region'));
  console.log(chalk.red('  • Removed or deleted'));
  console.log(chalk.red('  • Requires sign-in'));
  console.log(chalk.green('\n✅ Working alternatives:'));
  console.log(chalk.green('  • Try different public videos'));
  console.log(chalk.green('  • Use browser extension'));
  console.log(chalk.green('  • Try online downloaders'));
}

async function testMethod(args, testName) {
  return new Promise((resolve) => {
    const process = spawn(ytDlpPath, args, { 
      stdio: 'pipe',
      timeout: 10000 
    });
    
    let output = '';
    let hasError = false;
    
    process.stdout.on('data', (data) => {
      const text = data.toString();
      output += text;
      
      if (text.includes('ERROR:') || text.includes('not available')) {
        hasError = true;
      }
    });
    
    process.stderr.on('data', (data) => {
      const text = data.toString();
      if (text.includes('ERROR:') || text.includes('not available')) {
        hasError = true;
      }
    });
    
    process.on('close', (code) => {
      if (code === 0 && !hasError) {
        console.log(chalk.green(`   ✓ ${testName}: SUCCESS`));
        if (output.trim()) {
          console.log(chalk.gray(`     ${output.trim().substring(0, 100)}...`));
        }
      } else {
        console.log(chalk.red(`   ✗ ${testName}: FAILED`));
        if (output.includes('not available')) {
          console.log(chalk.red('     → Video not available'));
        }
      }
      resolve();
    });
    
    process.on('error', (err) => {
      console.log(chalk.red(`   ✗ ${testName}: ${err.message}`));
      resolve();
    });
  });
}

checkVideoStatus();
