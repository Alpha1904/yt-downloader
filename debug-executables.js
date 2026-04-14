#!/usr/bin/env node

const fs = require('fs-extra');
const path = require('path');
const { spawn } = require('child_process');

/**
 * Debug script to check executable accessibility
 */

console.log('Checking executable files...\n');

const executables = [
  { name: 'yt-dlp.exe', path: path.resolve(__dirname, 'yt-dlp.exe') },
  { name: 'ffmpeg.exe', path: path.resolve(__dirname, 'ffmpeg.exe') },
  { name: 'ffprobe.exe', path: path.resolve(__dirname, 'ffprobe.exe') }
];

for (const exe of executables) {
  console.log(`Checking ${exe.name}:`);
  console.log(`  Path: ${exe.path}`);
  console.log(`  Exists: ${fs.existsSync(exe.path)}`);
  
  if (fs.existsSync(exe.path)) {
    const stats = fs.statSync(exe.path);
    console.log(`  Size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
    console.log(`  Executable: ${stats.isFile()}`);
    
    // Try to spawn the executable with --version
    console.log(`  Testing execution...`);
    try {
      const child = spawn(exe.path, ['--version'], { 
        stdio: 'pipe',
        timeout: 5000 
      });
      
      let output = '';
      child.stdout.on('data', (data) => {
        output += data.toString();
      });
      
      child.stderr.on('data', (data) => {
        output += data.toString();
      });
      
      child.on('close', (code) => {
        if (code === 0) {
          console.log(`  Version: ${output.trim()}`);
        } else {
          console.log(`  Error: Exit code ${code}`);
          console.log(`  Output: ${output.trim()}`);
        }
      });
      
      child.on('error', (err) => {
        console.log(`  Spawn Error: ${err.message}`);
      });
      
    } catch (error) {
      console.log(`  Error: ${error.message}`);
    }
  }
  
  console.log('');
}

// Test a simple spawn without arguments
console.log('Testing simple spawn...');
try {
  const ytDlpPath = path.resolve(__dirname, 'yt-dlp.exe');
  console.log(`Spawning: ${ytDlpPath}`);
  
  const child = spawn(ytDlpPath, ['--help'], { 
    stdio: 'pipe',
    timeout: 3000 
  });
  
  child.on('close', (code) => {
    console.log(`Help command exit code: ${code}`);
  });
  
  child.on('error', (err) => {
    console.log(`Help command error: ${err.message}`);
  });
  
} catch (error) {
  console.log(`Spawn test error: ${error.message}`);
}
