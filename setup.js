#!/usr/bin/env node

const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');

/**
 * Setup script for YouTube Downloader project
 */
async function setup() {
  console.log(chalk.blue('🚀 Setting up YouTube Downloader project...'));
  
  try {
    // Check if required executables exist
    const requiredFiles = [
      'yt-dlp.exe',
      'ffmpeg.exe',
      'ffprobe.exe'
    ];
    
    console.log(chalk.yellow('\n📋 Checking required executables...'));
    
    for (const file of requiredFiles) {
      const filePath = path.join(__dirname, file);
      if (await fs.pathExists(filePath)) {
        console.log(chalk.green(`✓ ${file} found`));
      } else {
        console.log(chalk.red(`✗ ${file} missing - please download and place in project root`));
      }
    }
    
    // Check package.json
    const packagePath = path.join(__dirname, 'package.json');
    if (await fs.pathExists(packagePath)) {
      console.log(chalk.green('✓ package.json found'));
    } else {
      console.log(chalk.red('✗ package.json missing'));
    }
    
    // Create necessary directories
    const directories = ['downloads', 'test-downloads', 'logs'];
    console.log(chalk.yellow('\n📁 Creating directories...'));
    
    for (const dir of directories) {
      const dirPath = path.join(__dirname, dir);
      await fs.ensureDir(dirPath);
      console.log(chalk.green(`✓ Created ${dir}/ directory`));
    }
    
    // Create .gitignore if it doesn't exist
    const gitignorePath = path.join(__dirname, '.gitignore');
    if (!(await fs.pathExists(gitignorePath))) {
      const gitignoreContent = `
# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Downloaded files
downloads/
test-downloads/
*.mp4
*.mp3
*.avi
*.mov
*.webm
*.flv
*.mkv

# Logs
logs/
*.log

# Coverage
coverage/
.nyc_output/

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Temporary files
*.tmp
*.temp
      `.trim();
      
      await fs.writeFile(gitignorePath, gitignoreContent);
      console.log(chalk.green('✓ Created .gitignore'));
    }
    
    console.log(chalk.green('\n✅ Setup completed successfully!'));
    console.log(chalk.yellow('\nNext steps:'));
    console.log('1. Run "npm install" to install dependencies');
    console.log('2. Update YouTube URLs in the examples');
    console.log('3. Run "npm test" to verify installation');
    console.log('4. Try the examples in the examples/ directory');
    
  } catch (error) {
    console.error(chalk.red('❌ Setup failed:'), error.message);
    process.exit(1);
  }
}

// Run setup if called directly
if (require.main === module) {
  setup();
}

module.exports = setup;
