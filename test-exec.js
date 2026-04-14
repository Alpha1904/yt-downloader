#!/usr/bin/env node

const { exec } = require('child_process');

/**
 * Test executables with exec command
 */

console.log('Testing executables with exec...\n');

function testExecutable(name, path) {
  return new Promise((resolve) => {
    console.log(`Testing ${name}...`);
    
    const command = `"${path}" --version`;
    exec(command, { timeout: 5000 }, (error, stdout, stderr) => {
      if (error) {
        console.log(`  Error: ${error.message}`);
        resolve(false);
      } else {
        console.log(`  Success! Version: ${stdout.trim()}`);
        resolve(true);
      }
    });
  });
}

async function main() {
  const ytDlpWorks = await testExecutable('yt-dlp.exe', 'C:\\tool\\yt-dlp.exe');
  const ffmpegWorks = await testExecutable('ffmpeg.exe', 'C:\\tool\\ffmpeg.exe');
  
  console.log('\nSummary:');
  console.log(`yt-dlp.exe: ${ytDlpWorks ? 'WORKS' : 'FAILED'}`);
  console.log(`ffmpeg.exe: ${ffmpegWorks ? 'WORKS' : 'FAILED'}`);
  
  if (ytDlpWorks) {
    console.log('\nYou can use this command to download:');
    console.log('node download.js "https://youtube.com/watch?v=VIDEO_ID"');
  }
}

main();
