#!/usr/bin/env node

const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');

/**
 * Verify that all required files are present and working
 */

async function verifySetup() {
  console.log(chalk.blue('🔍 Verifying YouTube Downloader setup...'));
  
  const requiredFiles = [
    { name: 'yt-dlp.exe', description: 'YouTube downloader' },
    { name: 'ffmpeg.exe', description: 'Video processor' },
    { name: 'ffprobe.exe', description: 'Media analyzer' }
  ];
  
  let allPresent = true;
  
  console.log(chalk.yellow('\n📋 Checking executables:'));
  
  for (const file of requiredFiles) {
    const filePath = path.join(__dirname, file.name);
    const exists = await fs.pathExists(filePath);
    
    if (exists) {
      const stats = await fs.stat(filePath);
      const sizeKB = (stats.size / 1024).toFixed(0);
      console.log(chalk.green(`✓ ${file.name} (${sizeKB} KB) - ${file.description}`));
    } else {
      console.log(chalk.red(`✗ ${file.name} - Missing (${file.description})`));
      allPresent = false;
    }
  }
  
  // Check directories
  console.log(chalk.yellow('\n📁 Checking directories:'));
  const requiredDirs = ['downloads', 'src', 'examples', 'tests'];
  
  for (const dir of requiredDirs) {
    const dirPath = path.join(__dirname, dir);
    const exists = await fs.pathExists(dirPath);
    
    if (exists) {
      console.log(chalk.green(`✓ ${dir}/ directory exists`));
    } else {
      console.log(chalk.red(`✗ ${dir}/ directory missing`));
      allPresent = false;
    }
  }
  
  // Check package.json
  const packagePath = path.join(__dirname, 'package.json');
  if (await fs.pathExists(packagePath)) {
    console.log(chalk.green('✓ package.json exists'));
  } else {
    console.log(chalk.red('✗ package.json missing'));
    allPresent = false;
  }
  
  // Summary
  console.log(chalk.blue('\n📊 Setup Summary:'));
  
  if (allPresent) {
    console.log(chalk.green('✅ All required files and directories are present!'));
    console.log(chalk.green('🎉 Your YouTube Downloader is ready to use!'));
    
    console.log(chalk.yellow('\n🚀 Next steps:'));
    console.log('1. Try downloading a video:');
    console.log('   npm run download https://youtube.com/watch?v=VIDEO_ID');
    console.log('\n2. Run tests:');
    console.log('   npm test');
    console.log('\n3. Check examples:');
    console.log('   node examples/basic-download.js');
    
  } else {
    console.log(chalk.red('❌ Some required files are missing!'));
    
    console.log(chalk.yellow('\n🔧 To fix:'));
    console.log('1. Follow the manual setup guide:');
    console.log('   Open: manual-setup-guide.md');
    console.log('\n2. Download missing files:');
    console.log('   - yt-dlp.exe: https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe');
    console.log('   - ffmpeg & ffprobe: https://github.com/BtbN/FFmpeg-Builds/releases/latest');
    console.log('\n3. Place all files in: c:\\tool\\');
    console.log('\n4. Run this verification again:');
    console.log('   node verify-setup.js');
  }
}

if (require.main === module) {
  verifySetup().catch(console.error);
}

module.exports = verifySetup;
