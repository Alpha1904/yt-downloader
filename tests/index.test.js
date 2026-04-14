const { YTDownloader, YouTubeDownloader, VideoProcessor } = require('../src/index');
const path = require('path');

describe('Main API', () => {
  let downloader;

  beforeEach(() => {
    downloader = new YTDownloader();
  });

  describe('YTDownloader', () => {
    test('should initialize both downloader and processor', () => {
      expect(downloader.downloader).toBeInstanceOf(YouTubeDownloader);
      expect(downloader.processor).toBeInstanceOf(VideoProcessor);
    });
  });

  describe('Convenience methods', () => {
    test('should delegate methods to downloader', () => {
      expect(typeof downloader.getVideoInfo).toBe('function');
      expect(typeof downloader.downloadVideo).toBe('function');
      expect(typeof downloader.downloadPlaylist).toBe('function');
      expect(typeof downloader.extractAudio).toBe('function');
      expect(typeof downloader.getAvailableFormats).toBe('function');
      expect(typeof downloader.search).toBe('function');
    });

    test('should delegate methods to processor', () => {
      expect(typeof downloader.getVideoMetadata).toBe('function');
      expect(typeof downloader.convertVideo).toBe('function');
      expect(typeof downloader.extractAudioFromFile).toBe('function');
      expect(typeof downloader.trimVideo).toBe('function');
      expect(typeof downloader.mergeVideos).toBe('function');
      expect(typeof downloader.addWatermark).toBe('function');
      expect(typeof downloader.createThumbnail).toBe('function');
    });

    test('should have combined convenience methods', () => {
      expect(typeof downloader.downloadAndConvert).toBe('function');
      expect(typeof downloader.downloadAndExtractAudio).toBe('function');
      expect(typeof downloader.downloadAndCreateThumbnail).toBe('function');
    });
  });

  describe('Factory function', () => {
    test('should create downloader instance', () => {
      const { createDownloader } = require('../src/index');
      const instance = createDownloader();
      
      expect(instance).toBeInstanceOf(YTDownloader);
    });

    test('should accept options in factory function', () => {
      const { createDownloader } = require('../src/index');
      const options = {
        outputDir: './test-output',
        defaultQuality: '720p'
      };
      
      const instance = createDownloader(options);
      expect(instance.downloader.outputDir).toBe('./test-output');
      expect(instance.downloader.defaultQuality).toBe('720p');
    });
  });
});
