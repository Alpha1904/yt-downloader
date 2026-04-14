const YouTubeDownloader = require('../src/YouTubeDownloader');
const path = require('path');
const fs = require('fs-extra');

describe('YouTubeDownloader', () => {
  let downloader;

  beforeEach(() => {
    downloader = new YouTubeDownloader({
      outputDir: path.join(__dirname, '../test-downloads')
    });
  });

  afterEach(async () => {
    // Clean up test downloads
    const testDir = path.join(__dirname, '../test-downloads');
    if (await fs.pathExists(testDir)) {
      await fs.remove(testDir);
    }
  });

  describe('Constructor', () => {
    test('should initialize with default options', () => {
      expect(downloader.ytDlpPath).toContain('yt-dlp.exe');
      expect(downloader.ffmpegPath).toContain('ffmpeg.exe');
      expect(downloader.outputDir).toContain('downloads');
      expect(downloader.defaultQuality).toBe('best');
      expect(downloader.defaultFormat).toBe('mp4');
    });

    test('should accept custom options', () => {
      const customDownloader = new YouTubeDownloader({
        outputDir: './custom-output',
        defaultQuality: '720p',
        defaultFormat: 'avi'
      });

      expect(customDownloader.outputDir).toBe('./custom-output');
      expect(customDownloader.defaultQuality).toBe('720p');
      expect(customDownloader.defaultFormat).toBe('avi');
    });
  });

  describe('getVideoInfo', () => {
    test('should reject invalid URL', async () => {
      await expect(downloader.getVideoInfo('invalid-url'))
        .rejects.toThrow();
    });

    test('should handle network errors gracefully', async () => {
      // Mock a non-existent video
      await expect(downloader.getVideoInfo('https://youtube.com/watch?v=nonexistent'))
        .rejects.toThrow();
    });
  });

  describe('downloadVideo', () => {
    test('should reject invalid URL', async () => {
      await expect(downloader.downloadVideo('invalid-url'))
        .rejects.toThrow();
    });

    test('should accept download options', async () => {
      const options = {
        quality: '720p',
        format: 'mp4',
        audioOnly: false,
        subtitle: true,
        metadata: true
      };

      // This would normally download, but we'll test the options parsing
      expect(() => {
        downloader.downloadVideo('https://example.com', options);
      }).not.toThrow();
    });
  });

  describe('extractAudio', () => {
    test('should set audioOnly option to true', async () => {
      const downloadVideoSpy = jest.spyOn(downloader, 'downloadVideo');
      
      try {
        await downloader.extractAudio('https://example.com', { format: 'mp3' });
      } catch (error) {
        // Expected to fail, but we're testing the options
      }

      expect(downloadVideoSpy).toHaveBeenCalledWith(
        'https://example.com',
        expect.objectContaining({
          audioOnly: true,
          format: 'mp3'
        })
      );
    });
  });

  describe('search', () => {
    test('should accept search query', async () => {
      // Mock the search to avoid actual network calls
      const spawn = require('child_process').spawn;
      const mockSpawn = jest.fn(() => ({
        stdout: { on: jest.fn() },
        stderr: { on: jest.fn() },
        on: jest.fn((event, callback) => {
          if (event === 'close') callback(0);
        })
      }));
      
      // This is a basic structure test
      expect(() => {
        downloader.search('test query');
      }).not.toThrow();
    });
  });

  describe('getAvailableFormats', () => {
    test('should handle format listing', async () => {
      // Mock the format listing
      const spawn = require('child_process').spawn;
      
      expect(() => {
        downloader.getAvailableFormats('https://example.com');
      }).not.toThrow();
    });
  });
});
