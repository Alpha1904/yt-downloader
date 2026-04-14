#!/usr/bin/env node

const { spawn } = require('child_process');
const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');

/**
 * Diagnostic script to check yt-dlp configuration and fix issues
 */

async function diagnoseYtdlp() {
  const ytDlpPath = path.resolve(__dirname, 'yt-dlp.exe');
  
  console.log(chalk.blue('🔍 Diagnosing yt-dlp configuration...\n'));
  
  // Check if yt-dlp exists
  console.log(chalk.yellow('1. Checking yt-dlp executable:'));
  if (fs.existsSync(ytDlpPath)) {
    const stats = fs.statSync(ytDlpPath);
    console.log(chalk.green(`   ✓ Found: ${ytDlpPath}`));
    console.log(chalk.green(`   ✓ Size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`));
  } else {
    console.log(chalk.red(`   ✗ Not found: ${ytDlpPath}`));
    return;
  }
  
  // Check yt-dlp version
  console.log(chalk.yellow('\n2. Checking yt-dlp version:'));
  return new Promise((resolve) => {
    const process = spawn(ytDlpPath, ['--version'], { stdio: 'pipe' });
    let output = '';
    
    process.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    process.stderr.on('data', (data) => {
      output += data.toString();
    });
    
    process.on('close', (code) => {
      if (code === 0) {
        console.log(chalk.green(`   ✓ Version: ${output.trim()}`));
      } else {
        console.log(chalk.red(`   ✗ Error getting version: ${output.trim()}`));
      }
      resolve();
    });
  }).then(() => checkJavaScriptRuntime());
}

async function checkJavaScriptRuntime() {
  console.log(chalk.yellow('\n3. Checking JavaScript runtime availability:'));
  
  const ytDlpPath = path.resolve(__dirname, 'yt-dlp.exe');
  
  // Check for Node.js
  return new Promise((resolve) => {
    const process = spawn(ytDlpPath, ['--list-extractors'], { stdio: 'pipe' });
    let output = '';
    
    process.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    process.stderr.on('data', (data) => {
      const text = data.toString();
      if (text.includes('JavaScript runtime')) {
        console.log(chalk.red('   ✗ JavaScript runtime issue detected'));
        console.log(chalk.red('   ✗ yt-dlp needs JavaScript runtime for YouTube extraction'));
      }
    });
    
    process.on('close', (code) => {
      if (output.includes('JavaScript runtime')) {
        console.log(chalk.red('   ✗ JavaScript runtime warning in output'));
        console.log(chalk.yellow('\n💡 Solutions:'));
        console.log(chalk.yellow('   1. Install Node.js runtime for yt-dlp'));
        console.log(chalk.yellow('   2. Use --js-runtimes node option'));
        console.log(chalk.yellow('   3. Update yt-dlp to latest version'));
      } else {
        console.log(chalk.green('   ✓ JavaScript runtime working'));
      }
      resolve();
    });
  }).then(() => testVideoExtraction());
}

async function testVideoExtraction() {
  console.log(chalk.yellow('\n4. Testing video extraction with different methods:'));
  
  const ytDlpPath = path.resolve(__dirname, 'yt-dlp.exe');
  const testUrl = 'https://www.youtube.com/watch?v=EVYZ4rH03OI'; // Known working video
  
  // Test 1: Basic extraction
  console.log(chalk.cyan('   Testing basic extraction...'));
  await testMethod(ytDlpPath, ['--list-formats', testUrl], 'Basic');
  
  // Test 2: With JavaScript runtime
  console.log(chalk.cyan('   Testing with Node.js runtime...'));
  await testMethod(ytDlpPath, ['--js-runtimes', 'node', '--list-formats', testUrl], 'With Node.js runtime');
  
  // Test 3: Alternative extraction
  console.log(chalk.cyan('   Testing alternative extraction...'));
  await testMethod(ytDlpPath, ['--extract-flat', testUrl], 'Alternative');
  
  console.log(chalk.yellow('\n5. Recommendations:'));
  console.log(chalk.green('   ✓ If basic extraction works: Use download-improved.js'));
  console.log(chalk.green('   ✓ If JS runtime helps: Add --js-runtimes node'));
  console.log(chalk.green('   ✓ If all fail: Update yt-dlp or try different video'));
}

async function testMethod(ytDlpPath, args, testName) {
  return new Promise((resolve) => {
    const process = spawn(ytDlpPath, args, { stdio: 'pipe', timeout: 10000 });
    let output = '';
    let hasError = false;
    
    process.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    process.stderr.on('data', (data) => {
      const text = data.toString();
      if (text.includes('ERROR:') || text.includes('not available')) {
        hasError = true;
      }
    });
    
    process.on('close', (code) => {
      if (code === 0 && !hasError && output.includes('format')) {
        console.log(chalk.green(`   ✓ ${testName}: SUCCESS`));
      } else {
        console.log(chalk.red(`   ✗ ${testName}: FAILED`));
      }
      resolve();
    });
    
    process.on('error', (err) => {
      console.log(chalk.red(`   ✗ ${testName}: ${err.message}`));
      resolve();
    });
  });
}

// Run diagnosis
diagnoseYtdlp().catch(error => {
  console.error(chalk.red(`Diagnosis failed: ${error.message}`));
});
