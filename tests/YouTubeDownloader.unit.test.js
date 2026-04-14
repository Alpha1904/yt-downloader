const YouTubeDownloader = require('../src/YouTubeDownloader');
const path = require('path');
const fs = require('fs-extra');

// Mock the child_process module to avoid external dependencies
jest.mock('child_process', () => ({
  spawn: jest.fn()
}));

const { spawn } = require('child_process');

describe('YouTubeDownloader (Unit Tests)', () => {
  let downloader;

  beforeEach(() => {
    downloader = new YouTubeDownloader({
      outputDir: path.join(__dirname, '../test-downloads')
    });
    // Clear all mock calls
    jest.clearAllMocks();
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
      expect(downloader.outputDir).toContain('test-downloads');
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

    test('should create output directory if it does not exist', () => {
      const testDir = path.join(__dirname, '../test-output');
      const testDownloader = new YouTubeDownloader({
        outputDir: testDir
      });

      expect(fs.existsSync(testDir)).toBe(true);
      
      // Clean up
      fs.removeSync(testDir);
    });
  });

  describe('getVideoInfo', () => {
    test('should spawn yt-dlp with correct arguments', async () => {
      const mockProcess = {
        stdout: { on: jest.fn() },
        stderr: { on: jest.fn() },
        on: jest.fn((event, callback) => {
          if (event === 'close') callback(0);
        })
      };
      
      spawn.mockReturnValue(mockProcess);
      
      // Mock stdout data
      mockProcess.stdout.on.mockImplementation((event, callback) => {
        if (event === 'data') {
          callback('{"title": "Test Video", "duration": 120}');
        }
      });
      
      const url = 'https://youtube.com/watch?v=test';
      await downloader.getVideoInfo(url);
      
      expect(spawn).toHaveBeenCalledWith(
        downloader.ytDlpPath,
        ['--dump-json', '--no-download', url]
      );
    });

    test('should handle spawn errors', async () => {
      spawn.mockImplementation(() => {
        throw new Error('Spawn failed');
      });
      
      await expect(downloader.getVideoInfo('invalid-url'))
        .rejects.toThrow('Spawn failed');
    });
  });

  describe('downloadVideo', () => {
    test('should spawn yt-dlp with correct arguments for video download', async () => {
      const mockProcess = {
        stdout: { on: jest.fn() },
        stderr: { on: jest.fn() },
        on: jest.fn((event, callback) => {
          if (event === 'close') callback(0);
        })
      };
      
      spawn.mockReturnValue(mockProcess);
      
      // Mock stdout data
      mockProcess.stdout.on.mockImplementation((event, callback) => {
        if (event === 'data') {
          callback('[download] Destination: test-video.mp4');
          callback('100.0%');
        }
      });
      
      // Mock fs.existsSync to return true for the downloaded file
      jest.spyOn(fs, 'existsSync').mockReturnValue(true);
      
      const url = 'https://youtube.com/watch?v=test';
      const options = {
        quality: '720p',
        format: 'mp4',
        metadata: true,
        subtitle: true
      };
      
      await downloader.downloadVideo(url, options);
      
      expect(spawn).toHaveBeenCalledWith(
        downloader.ytDlpPath,
        expect.arrayContaining([
          '--format', '720p',
          '--output', expect.stringContaining('test-downloads'),
          '--no-playlist',
          '--merge-output-format', 'mp4',
          '--write-sub',
          '--write-auto-sub',
          '--sub-lang', 'en',
          '--embed-metadata',
          '--embed-chapters',
          url
        ])
      );
      
      // Restore mock
      fs.existsSync.mockRestore();
    });

    test('should spawn yt-dlp with correct arguments for audio download', async () => {
      const mockProcess = {
        stdout: { on: jest.fn() },
        stderr: { on: jest.fn() },
        on: jest.fn((event, callback) => {
          if (event === 'close') callback(0);
        })
      };
      
      spawn.mockReturnValue(mockProcess);
      
      mockProcess.stdout.on.mockImplementation((event, callback) => {
        if (event === 'data') {
          callback('[download] Destination: test-audio.mp3');
          callback('100.0%');
        }
      });
      
      // Mock fs.existsSync to return true for the downloaded file
      jest.spyOn(fs, 'existsSync').mockReturnValue(true);
      
      const url = 'https://youtube.com/watch?v=test';
      const options = {
        audioOnly: true,
        format: 'mp3',
        metadata: true
      };
      
      await downloader.downloadVideo(url, options);
      
      expect(spawn).toHaveBeenCalledWith(
        downloader.ytDlpPath,
        expect.arrayContaining([
          '--format', 'bestaudio',
          '--output', expect.stringContaining('test-downloads'),
          '--no-playlist',
          '--extract-audio',
          '--audio-format', 'mp3',
          '--embed-metadata',
          url
        ])
      );
      
      // Restore mock
      fs.existsSync.mockRestore();
    });
  });

  describe('extractAudio', () => {
    test('should call downloadVideo with audioOnly option', async () => {
      const downloadVideoSpy = jest.spyOn(downloader, 'downloadVideo');
      downloadVideoSpy.mockResolvedValue('test-audio.mp3');
      
      const url = 'https://youtube.com/watch?v=test';
      const options = { format: 'mp3' };
      
      await downloader.extractAudio(url, options);
      
      expect(downloadVideoSpy).toHaveBeenCalledWith(url, {
        ...options,
        audioOnly: true
      });
    });
  });

  describe('search', () => {
    test('should spawn yt-dlp with correct search arguments', async () => {
      const mockProcess = {
        stdout: { on: jest.fn() },
        stderr: { on: jest.fn() },
        on: jest.fn((event, callback) => {
          if (event === 'close') callback(0);
        })
      };
      
      spawn.mockReturnValue(mockProcess);
      
      mockProcess.stdout.on.mockImplementation((event, callback) => {
        if (event === 'data') {
          callback('{"title": "Test Result", "webpage_url": "https://youtube.com/test"}');
        }
      });
      
      const query = 'test query';
      await downloader.search(query, { count: 5 });
      
      expect(spawn).toHaveBeenCalledWith(
        downloader.ytDlpPath,
        ['ytsearch5:test query', '--dump-json', '--no-download']
      );
    });
  });

  describe('getAvailableFormats', () => {
    test('should spawn yt-dlp with format listing arguments', async () => {
      const mockProcess = {
        stdout: { on: jest.fn() },
        stderr: { on: jest.fn() },
        on: jest.fn((event, callback) => {
          if (event === 'close') callback(0);
        })
      };
      
      spawn.mockReturnValue(mockProcess);
      
      mockProcess.stdout.on.mockImplementation((event, callback) => {
        if (event === 'data') {
          callback('format code  extension  resolution note');
        }
      });
      
      const url = 'https://youtube.com/watch?v=test';
      await downloader.getAvailableFormats(url);
      
      expect(spawn).toHaveBeenCalledWith(
        downloader.ytDlpPath,
        ['--list-formats', url]
      );
    });
  });

  describe('downloadPlaylist', () => {
    test('should handle playlist download correctly', async () => {
      // Mock getVideoInfo for playlist info
      const mockPlaylistInfo = {
        entries: [
          { title: 'Video 1', webpage_url: 'https://youtube.com/watch?v=1' },
          { title: 'Video 2', webpage_url: 'https://youtube.com/watch?v=2' }
        ]
      };
      
      jest.spyOn(downloader, 'getVideoInfo').mockResolvedValue(mockPlaylistInfo);
      jest.spyOn(downloader, 'downloadVideo').mockResolvedValue('video.mp4');
      
      const results = await downloader.downloadPlaylist('https://youtube.com/playlist?list=test', {
        maxItems: 2
      });
      
      expect(results).toHaveLength(2);
      expect(downloader.getVideoInfo).toHaveBeenCalledWith('https://youtube.com/playlist?list=test');
      expect(downloader.downloadVideo).toHaveBeenCalledTimes(2);
    });

    test('should handle non-playlist URLs', async () => {
      jest.spyOn(downloader, 'getVideoInfo').mockResolvedValue({ title: 'Single Video' });
      
      await expect(downloader.downloadPlaylist('https://youtube.com/watch?v=single'))
        .rejects.toThrow('URL is not a valid playlist');
    });
  });
});
