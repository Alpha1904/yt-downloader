const YouTubeDownloader = require('./YouTubeDownloader');
const VideoProcessor = require('./VideoProcessor');
const path = require('path');

/**
 * Main API for YouTube Downloader project
 */
class YTDownloader {
  constructor(options = {}) {
    this.downloader = new YouTubeDownloader(options);
    this.processor = new VideoProcessor(options);
  }

  // Delegate methods to YouTubeDownloader
  async getVideoInfo(url) {
    return this.downloader.getVideoInfo(url);
  }

  async downloadVideo(url, options = {}) {
    return this.downloader.downloadVideo(url, options);
  }

  async downloadPlaylist(url, options = {}) {
    return this.downloader.downloadPlaylist(url, options);
  }

  async extractAudio(url, options = {}) {
    return this.downloader.extractAudio(url, options);
  }

  async getAvailableFormats(url) {
    return this.downloader.getAvailableFormats(url);
  }

  async search(query, options = {}) {
    return this.downloader.search(query, options);
  }

  // Delegate methods to VideoProcessor
  async getVideoMetadata(inputPath) {
    return this.processor.getVideoMetadata(inputPath);
  }

  async convertVideo(inputPath, outputPath, options = {}) {
    return this.processor.convertVideo(inputPath, outputPath, options);
  }

  async extractAudioFromFile(inputPath, outputPath, options = {}) {
    return this.processor.extractAudio(inputPath, outputPath, options);
  }

  async trimVideo(inputPath, outputPath, startTime, duration) {
    return this.processor.trimVideo(inputPath, outputPath, startTime, duration);
  }

  async mergeVideos(inputPaths, outputPath) {
    return this.processor.mergeVideos(inputPaths, outputPath);
  }

  async addWatermark(inputPath, watermarkPath, outputPath, options = {}) {
    return this.processor.addWatermark(inputPath, watermarkPath, outputPath, options);
  }

  async createThumbnail(inputPath, outputPath, options = {}) {
    return this.processor.createThumbnail(inputPath, outputPath, options);
  }

  // Convenience methods combining download and processing
  async downloadAndConvert(url, outputPath, options = {}) {
    const { format = 'mp4', ...downloadOptions } = options;
    
    // Download video first
    const downloadedPath = await this.downloadVideo(url, downloadOptions);
    
    // Convert if needed
    if (!downloadedPath.toLowerCase().endsWith(`.${format}`)) {
      const convertedPath = outputPath.replace(/\.[^/.]+$/, `.${format}`);
      return this.convertVideo(downloadedPath, convertedPath, { format });
    }
    
    return downloadedPath;
  }

  async downloadAndExtractAudio(url, outputPath, options = {}) {
    const { format = 'mp3', ...downloadOptions } = options;
    
    // Extract audio directly
    return this.extractAudio(url, { format, ...downloadOptions });
  }

  async downloadAndCreateThumbnail(url, thumbnailPath, options = {}) {
    const { timestamp = '00:00:01', ...downloadOptions } = options;
    
    // Download video first
    const downloadedPath = await this.downloadVideo(url, downloadOptions);
    
    // Create thumbnail
    return this.createThumbnail(downloadedPath, thumbnailPath, { timestamp });
  }
}

// Export classes for advanced usage
module.exports = {
  YTDownloader,
  YouTubeDownloader,
  VideoProcessor
};

// Also export a simple factory function
module.exports.createDownloader = (options = {}) => new YTDownloader(options);
