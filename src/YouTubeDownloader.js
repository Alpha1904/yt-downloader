const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs-extra');
const chalk = require('chalk');
const ora = require('ora');

/**
 * YouTube Downloader class using yt-dlp and ffmpeg
 */
class YouTubeDownloader {
  constructor(options = {}) {
    this.ytDlpPath = options.ytDlpPath || path.resolve(__dirname, '../yt-dlp.exe');
    this.ffmpegPath = options.ffmpegPath || path.resolve(__dirname, '../ffmpeg.exe');
    this.outputDir = options.outputDir || path.resolve(__dirname, '../downloads');
    this.defaultQuality = options.defaultQuality || 'best';
    this.defaultFormat = options.defaultFormat || 'mp4';
    
    // Ensure output directory exists
    fs.ensureDirSync(this.outputDir);
  }

  /**
   * Get video information without downloading
   * @param {string} url - YouTube video URL
   * @returns {Promise<Object>} Video metadata
   */
  async getVideoInfo(url) {
    return new Promise((resolve, reject) => {
      const args = [
        '--dump-json',
        '--no-download',
        url
      ];

      const process = spawn(this.ytDlpPath, args);
      let output = '';
      let error = '';

      process.stdout.on('data', (data) => {
        output += data.toString();
      });

      process.stderr.on('data', (data) => {
        error += data.toString();
      });

      process.on('close', (code) => {
        if (code === 0) {
          try {
            const info = JSON.parse(output);
            resolve(info);
          } catch (e) {
            reject(new Error(`Failed to parse video info: ${e.message}`));
          }
        } else {
          reject(new Error(`yt-dlp error: ${error}`));
        }
      });
    });
  }

  /**
   * Download video with progress tracking
   * @param {string} url - YouTube video URL
   * @param {Object} options - Download options
   * @returns {Promise<string>} Path to downloaded file
   */
  async downloadVideo(url, options = {}) {
    const {
      quality = this.defaultQuality,
      format = this.defaultFormat,
      outputTemplate = '%(title)s.%(ext)s',
      audioOnly = false,
      subtitle = false,
      metadata = false
    } = options;

    const spinner = ora('Preparing download...').start();

    return new Promise((resolve, reject) => {
      const args = [
        '--format', audioOnly ? 'bestaudio' : quality,
        '--output', path.join(this.outputDir, outputTemplate),
        '--no-playlist'
      ];

      if (audioOnly) {
        args.push('--extract-audio');
        args.push('--audio-format', format);
        if (metadata) {
          args.push('--embed-metadata');
        }
      } else {
        args.push('--merge-output-format', format);
      }

      if (subtitle) {
        args.push('--write-sub');
        args.push('--write-auto-sub');
        args.push('--sub-lang', 'en');
      }

      if (metadata) {
        args.push('--embed-metadata');
        args.push('--embed-chapters');
      }

      args.push(url);

      const process = spawn(this.ytDlpPath, args);
      let output = '';
      let error = '';
      let downloadedFile = '';

      process.stdout.on('data', (data) => {
        const text = data.toString();
        output += text;
        
        // Extract progress information
        const progressMatch = text.match(/(\d+\.?\d*)%/);
        if (progressMatch) {
          const progress = parseFloat(progressMatch[1]);
          spinner.text = `Downloading: ${progress.toFixed(1)}%`;
        }

        // Extract filename
        const fileMatch = text.match(/\[download\] Destination: (.+)/);
        if (fileMatch) {
          downloadedFile = fileMatch[1];
        }
      });

      process.stderr.on('data', (data) => {
        error += data.toString();
      });

      process.on('close', (code) => {
        spinner.stop();
        
        if (code === 0) {
          // Try to find the downloaded file if not captured
          if (!downloadedFile) {
            const fileMatch = output.match(/(\[ffmpeg\] Merging formats into "(.+)")|(\[download\] Destination: (.+))/);
            if (fileMatch) {
              downloadedFile = fileMatch[2] || fileMatch[4];
            }
          }
          
          if (downloadedFile && fs.existsSync(downloadedFile)) {
            console.log(chalk.green(`✓ Download completed: ${path.basename(downloadedFile)}`));
            resolve(downloadedFile);
          } else {
            reject(new Error('Download completed but file not found'));
          }
        } else {
          console.error(chalk.red(`✗ Download failed: ${error}`));
          reject(new Error(`yt-dlp error: ${error}`));
        }
      });
    });
  }

  /**
   * Download playlist
   * @param {string} url - YouTube playlist URL
   * @param {Object} options - Download options
   * @returns {Promise<Array>} Array of downloaded file paths
   */
  async downloadPlaylist(url, options = {}) {
    const { maxItems = 50 } = options;
    const spinner = ora('Fetching playlist info...').start();

    try {
      const playlistInfo = await this.getVideoInfo(url);
      spinner.stop();

      if (!playlistInfo.entries) {
        throw new Error('URL is not a valid playlist');
      }

      const videos = playlistInfo.entries.slice(0, maxItems);
      const downloadedFiles = [];

      console.log(chalk.blue(`Found ${playlistInfo.entries.length} videos in playlist`));
      console.log(chalk.blue(`Downloading first ${videos.length} videos...\n`));

      for (let i = 0; i < videos.length; i++) {
        const video = videos[i];
        console.log(chalk.yellow(`\n[${i + 1}/${videos.length}] ${video.title}`));
        
        try {
          const filePath = await this.downloadVideo(video.webpage_url, options);
          downloadedFiles.push(filePath);
        } catch (error) {
          console.error(chalk.red(`Failed to download ${video.title}: ${error.message}`));
        }
      }

      return downloadedFiles;
    } catch (error) {
      spinner.stop();
      throw error;
    }
  }

  /**
   * Extract audio from video URL
   * @param {string} url - YouTube video URL
   * @param {Object} options - Audio extraction options
   * @returns {Promise<string>} Path to audio file
   */
  async extractAudio(url, options = {}) {
    const audioOptions = {
      ...options,
      audioOnly: true,
      format: options.format || 'mp3'
    };

    return this.downloadVideo(url, audioOptions);
  }

  /**
   * Get available formats for a video
   * @param {string} url - YouTube video URL
   * @returns {Promise<Array>} Array of available formats
   */
  async getAvailableFormats(url) {
    return new Promise((resolve, reject) => {
      const args = [
        '--list-formats',
        url
      ];

      const process = spawn(this.ytDlpPath, args);
      let output = '';
      let error = '';

      process.stdout.on('data', (data) => {
        output += data.toString();
      });

      process.stderr.on('data', (data) => {
        error += data.toString();
      });

      process.on('close', (code) => {
        if (code === 0) {
          resolve(output);
        } else {
          reject(new Error(`yt-dlp error: ${error}`));
        }
      });
    });
  }

  /**
   * Search for videos
   * @param {string} query - Search query
   * @param {Object} options - Search options
   * @returns {Promise<Array>} Array of search results
   */
  async search(query, options = {}) {
    const { count = 10 } = options;
    
    return new Promise((resolve, reject) => {
      const args = [
        'ytsearch' + count + ':' + query,
        '--dump-json',
        '--no-download'
      ];

      const process = spawn(this.ytDlpPath, args);
      let output = '';
      let error = '';

      process.stdout.on('data', (data) => {
        output += data.toString();
      });

      process.stderr.on('data', (data) => {
        error += data.toString();
      });

      process.on('close', (code) => {
        if (code === 0) {
          try {
            const lines = output.trim().split('\n');
            const results = lines.map(line => JSON.parse(line));
            resolve(results);
          } catch (e) {
            reject(new Error(`Failed to parse search results: ${e.message}`));
          }
        } else {
          reject(new Error(`yt-dlp error: ${error}`));
        }
      });
    });
  }
}

module.exports = YouTubeDownloader;
