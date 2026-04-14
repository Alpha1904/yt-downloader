const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs-extra');
const chalk = require('chalk');
const ora = require('ora');

/**
 * Video processor class using ffmpeg
 */
class VideoProcessor {
  constructor(options = {}) {
    this.ffmpegPath = options.ffmpegPath || path.resolve(__dirname, '../ffmpeg.exe');
    this.ffprobePath = options.ffprobePath || path.resolve(__dirname, '../ffprobe.exe');
    
    // Set ffmpeg paths
    ffmpeg.setFfmpegPath(this.ffmpegPath);
    ffmpeg.setFfprobePath(this.ffprobePath);
  }

  /**
   * Get video metadata
   * @param {string} inputPath - Path to video file
   * @returns {Promise<Object>} Video metadata
   */
  async getVideoMetadata(inputPath) {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(inputPath, (err, metadata) => {
        if (err) {
          reject(new Error(`Failed to get metadata: ${err.message}`));
        } else {
          resolve(metadata);
        }
      });
    });
  }

  /**
   * Convert video to different format
   * @param {string} inputPath - Input video path
   * @param {string} outputPath - Output video path
   * @param {Object} options - Conversion options
   * @returns {Promise<string>} Path to converted file
   */
  async convertVideo(inputPath, outputPath, options = {}) {
    const {
      format = 'mp4',
      codec = 'libx264',
      audioCodec = 'aac',
      quality = 23,
      fps = null,
      resolution = null
    } = options;

    const spinner = ora('Converting video...').start();

    return new Promise((resolve, reject) => {
      let command = ffmpeg(inputPath);

      // Set video codec
      command.videoCodec(codec);
      
      // Set audio codec
      command.audioCodec(audioCodec);
      
      // Set quality (CRF for x264)
      if (codec === 'libx264') {
        command.videoBitrate('1000k');
        command.addOptions(['-crf', quality.toString()]);
      }

      // Set FPS if specified
      if (fps) {
        command.fps(fps);
      }

      // Set resolution if specified
      if (resolution) {
        command.size(resolution);
      }

      // Set output format
      command.format(format);

      command
        .output(outputPath)
        .on('start', (commandLine) => {
          console.log(chalk.gray('FFmpeg command:'), commandLine);
        })
        .on('progress', (progress) => {
          spinner.text = `Converting: ${Math.round(progress.percent || 0)}%`;
        })
        .on('end', () => {
          spinner.stop();
          console.log(chalk.green(`✓ Conversion completed: ${path.basename(outputPath)}`));
          resolve(outputPath);
        })
        .on('error', (err) => {
          spinner.stop();
          console.error(chalk.red(`✗ Conversion failed: ${err.message}`));
          reject(new Error(`FFmpeg error: ${err.message}`));
        })
        .run();
    });
  }

  /**
   * Extract audio from video
   * @param {string} inputPath - Input video path
   * @param {string} outputPath - Output audio path
   * @param {Object} options - Extraction options
   * @returns {Promise<string>} Path to audio file
   */
  async extractAudio(inputPath, outputPath, options = {}) {
    const {
      format = 'mp3',
      bitrate = '192k',
      sampleRate = 44100
    } = options;

    const spinner = ora('Extracting audio...').start();

    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .noVideo()
        .audioCodec(format === 'mp3' ? 'libmp3lame' : format)
        .audioBitrate(bitrate)
        .audioFrequency(sampleRate)
        .output(outputPath)
        .on('start', (commandLine) => {
          console.log(chalk.gray('FFmpeg command:'), commandLine);
        })
        .on('progress', (progress) => {
          spinner.text = `Extracting: ${Math.round(progress.percent || 0)}%`;
        })
        .on('end', () => {
          spinner.stop();
          console.log(chalk.green(`✓ Audio extraction completed: ${path.basename(outputPath)}`));
          resolve(outputPath);
        })
        .on('error', (err) => {
          spinner.stop();
          console.error(chalk.red(`✗ Audio extraction failed: ${err.message}`));
          reject(new Error(`FFmpeg error: ${err.message}`));
        })
        .run();
    });
  }

  /**
   * Trim video
   * @param {string} inputPath - Input video path
   * @param {string} outputPath - Output video path
   * @param {string} startTime - Start time (HH:MM:SS or seconds)
   * @param {string} duration - Duration (HH:MM:SS or seconds)
   * @returns {Promise<string>} Path to trimmed file
   */
  async trimVideo(inputPath, outputPath, startTime, duration) {
    const spinner = ora('Trimming video...').start();

    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .seekInput(startTime)
        .duration(duration)
        .output(outputPath)
        .on('start', (commandLine) => {
          console.log(chalk.gray('FFmpeg command:'), commandLine);
        })
        .on('progress', (progress) => {
          spinner.text = `Trimming: ${Math.round(progress.percent || 0)}%`;
        })
        .on('end', () => {
          spinner.stop();
          console.log(chalk.green(`✓ Video trimming completed: ${path.basename(outputPath)}`));
          resolve(outputPath);
        })
        .on('error', (err) => {
          spinner.stop();
          console.error(chalk.red(`✗ Video trimming failed: ${err.message}`));
          reject(new Error(`FFmpeg error: ${err.message}`));
        })
        .run();
    });
  }

  /**
   * Merge multiple videos
   * @param {Array<string>} inputPaths - Array of input video paths
   * @param {string} outputPath - Output video path
   * @returns {Promise<string>} Path to merged file
   */
  async mergeVideos(inputPaths, outputPath) {
    const spinner = ora('Merging videos...').start();

    return new Promise((resolve, reject) => {
      let command = ffmpeg();

      // Add all input files
      inputPaths.forEach(inputPath => {
        command = command.input(inputPath);
      });

      command
        .on('start', (commandLine) => {
          console.log(chalk.gray('FFmpeg command:'), commandLine);
        })
        .on('progress', (progress) => {
          spinner.text = `Merging: ${Math.round(progress.percent || 0)}%`;
        })
        .on('end', () => {
          spinner.stop();
          console.log(chalk.green(`✓ Video merging completed: ${path.basename(outputPath)}`));
          resolve(outputPath);
        })
        .on('error', (err) => {
          spinner.stop();
          console.error(chalk.red(`✗ Video merging failed: ${err.message}`));
          reject(new Error(`FFmpeg error: ${err.message}`));
        })
        .mergeToFile(outputPath);
    });
  }

  /**
   * Add watermark to video
   * @param {string} inputPath - Input video path
   * @param {string} watermarkPath - Watermark image path
   * @param {string} outputPath - Output video path
   * @param {Object} options - Watermark options
   * @returns {Promise<string>} Path to watermarked file
   */
  async addWatermark(inputPath, watermarkPath, outputPath, options = {}) {
    const {
      position = 'bottom-right',
      margin = 10,
      opacity = 1.0
    } = options;

    const spinner = ora('Adding watermark...').start();

    // Calculate position
    let filter;
    switch (position) {
      case 'top-left':
        filter = `overlay=${margin}:${margin}`;
        break;
      case 'top-right':
        filter = `overlay=main_w-overlay_w-${margin}:${margin}`;
        break;
      case 'bottom-left':
        filter = `overlay=${margin}:main_h-overlay_h-${margin}`;
        break;
      case 'bottom-right':
      default:
        filter = `overlay=main_w-overlay_w-${margin}:main_h-overlay_h-${margin}`;
        break;
    }

    // Add opacity if specified
    if (opacity < 1.0) {
      filter = `[1:v]format=yuva420p,colorchannelmixer=aa=${opacity}[wm];[0:v][wm]${filter}`;
    }

    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .input(watermarkPath)
        .complexFilter(filter)
        .output(outputPath)
        .on('start', (commandLine) => {
          console.log(chalk.gray('FFmpeg command:'), commandLine);
        })
        .on('progress', (progress) => {
          spinner.text = `Adding watermark: ${Math.round(progress.percent || 0)}%`;
        })
        .on('end', () => {
          spinner.stop();
          console.log(chalk.green(`✓ Watermark added: ${path.basename(outputPath)}`));
          resolve(outputPath);
        })
        .on('error', (err) => {
          spinner.stop();
          console.error(chalk.red(`✗ Watermark failed: ${err.message}`));
          reject(new Error(`FFmpeg error: ${err.message}`));
        })
        .run();
    });
  }

  /**
   * Create thumbnail from video
   * @param {string} inputPath - Input video path
   * @param {string} outputPath - Output thumbnail path
   * @param {Object} options - Thumbnail options
   * @returns {Promise<string>} Path to thumbnail file
   */
  async createThumbnail(inputPath, outputPath, options = {}) {
    const {
      timestamp = '00:00:01',
      width = 320,
      height = null
    } = options;

    const spinner = ora('Creating thumbnail...').start();

    return new Promise((resolve, reject) => {
      let command = ffmpeg(inputPath)
        .seekInput(timestamp)
        .frames(1);

      if (height) {
        command = command.size(`${width}x${height}`);
      } else {
        command = command.size(`${width}x-1`);
      }

      command
        .output(outputPath)
        .on('start', (commandLine) => {
          console.log(chalk.gray('FFmpeg command:'), commandLine);
        })
        .on('end', () => {
          spinner.stop();
          console.log(chalk.green(`✓ Thumbnail created: ${path.basename(outputPath)}`));
          resolve(outputPath);
        })
        .on('error', (err) => {
          spinner.stop();
          console.error(chalk.red(`✗ Thumbnail creation failed: ${err.message}`));
          reject(new Error(`FFmpeg error: ${err.message}`));
        })
        .run();
    });
  }
}

module.exports = VideoProcessor;
