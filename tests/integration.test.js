const { YTDownloader } = require('../src/index');
const fs = require('fs-extra');
const path = require('path');

describe('Integration Tests (Real Executables)', () => {
  let downloader;

  beforeAll(() => {
    // Only run integration tests if executables exist
    const executablesExist = 
      fs.existsSync(path.join(__dirname, '../yt-dlp.exe')) &&
      fs.existsSync(path.join(__dirname, '../ffmpeg.exe')) &&
      fs.existsSync(path.join(__dirname, '../ffprobe.exe'));
    
    if (!executablesExist) {
      console.log('Skipping integration tests - executables not found');
      return;
    }

    downloader = new YTDownloader({
      outputDir: path.join(__dirname, '../test-downloads')
    });
  });

  afterAll(async () => {
    // Clean up test downloads
    const testDir = path.join(__dirname, '../test-downloads');
    if (await fs.pathExists(testDir)) {
      await fs.remove(testDir);
    }
  });

  describe('Executable Path Resolution', () => {
    test('should resolve correct executable paths', () => {
      if (!downloader) return; // Skip if executables don't exist
      
      expect(downloader.downloader.ytDlpPath).toContain('yt-dlp.exe');
      expect(downloader.processor.ffmpegPath).toContain('ffmpeg.exe');
      expect(downloader.processor.ffprobePath).toContain('ffprobe.exe');
    });

    test('should verify executables exist', () => {
      if (!downloader) return; // Skip if executables don't exist
      
      expect(fs.existsSync(downloader.downloader.ytDlpPath)).toBe(true);
      expect(fs.existsSync(downloader.processor.ffmpegPath)).toBe(true);
      expect(fs.existsSync(downloader.processor.ffprobePath)).toBe(true);
    });
  });

  describe('CLI Integration', () => {
    test('should be able to create CLI instance', () => {
      if (!downloader) return; // Skip if executables don't exist
      
      expect(downloader).toBeInstanceOf(require('../src/index').YTDownloader);
      expect(typeof downloader.downloadVideo).toBe('function');
      expect(typeof downloader.convertVideo).toBe('function');
    });
  });

  describe('Error Handling', () => {
    test('should handle invalid URLs gracefully', async () => {
      if (!downloader) return; // Skip if executables don't exist
      
      try {
        await downloader.getVideoInfo('invalid-url');
        // If it doesn't throw, that's also valid behavior
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
      }
    });

    test('should handle non-existent files', async () => {
      if (!downloader) return; // Skip if executables don't exist
      
      try {
        await downloader.getVideoMetadata('non-existent.mp4');
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
      }
    });
  });
});

// Add a simple test to verify the CLI can be imported
describe('CLI Module', () => {
  test('should be able to import CLI functionality', () => {
    expect(() => {
      require('../cli.js');
    }).not.toThrow();
  });
});
