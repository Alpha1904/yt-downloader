// Mock fluent-ffmpeg to avoid external dependencies
const mockCommand = {
  videoCodec: jest.fn().mockReturnThis(),
  audioCodec: jest.fn().mockReturnThis(),
  videoBitrate: jest.fn().mockReturnThis(),
  addOptions: jest.fn().mockReturnThis(),
  fps: jest.fn().mockReturnThis(),
  size: jest.fn().mockReturnThis(),
  format: jest.fn().mockReturnThis(),
  noVideo: jest.fn().mockReturnThis(),
  audioBitrate: jest.fn().mockReturnThis(),
  audioFrequency: jest.fn().mockReturnThis(),
  seekInput: jest.fn().mockReturnThis(),
  duration: jest.fn().mockReturnThis(),
  input: jest.fn().mockReturnThis(),
  complexFilter: jest.fn().mockReturnThis(),
  frames: jest.fn().mockReturnThis(),
  output: jest.fn().mockReturnThis(),
  on: jest.fn().mockImplementation((event, callback) => {
    if (event === 'end') {
      // Simulate successful completion
      setTimeout(callback, 10);
    }
    return mockCommand;
  }),
  run: jest.fn().mockImplementation(() => {
    // Simulate async run completion
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, 10);
    });
  }),
  mergeToFile: jest.fn().mockImplementation(() => {
    // Simulate async merge completion
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, 10);
    });
  })
};

jest.mock('fluent-ffmpeg', () => {
  const ffmpeg = jest.fn(() => mockCommand);
  ffmpeg.setFfmpegPath = jest.fn();
  ffmpeg.setFfprobePath = jest.fn();
  ffmpeg.ffprobe = jest.fn((path, callback) => {
    // Mock successful ffprobe call
    setTimeout(() => {
      callback(null, {
        format: {
          duration: 120,
          size: 10485760
        },
        streams: [
          {
            width: 1920,
            height: 1080,
            codec_name: 'h264'
          }
        ]
      });
    }, 10);
  });
  return ffmpeg;
});

const VideoProcessor = require('../src/VideoProcessor');
const path = require('path');

describe('VideoProcessor (Unit Tests)', () => {
  let processor;

  beforeEach(() => {
    processor = new VideoProcessor();
  });

  describe('Constructor', () => {
    test('should initialize with default paths', () => {
      expect(processor.ffmpegPath).toContain('ffmpeg.exe');
      expect(processor.ffprobePath).toContain('ffprobe.exe');
    });

    test('should accept custom paths', () => {
      const customProcessor = new VideoProcessor({
        ffmpegPath: './custom-ffmpeg',
        ffprobePath: './custom-ffprobe'
      });

      expect(customProcessor.ffmpegPath).toBe('./custom-ffmpeg');
      expect(customProcessor.ffprobePath).toBe('./custom-ffprobe');
    });
  });

  describe('getVideoMetadata', () => {
    test('should call ffprobe with correct path', async () => {
      const metadata = await processor.getVideoMetadata('test.mp4');
      
      expect(metadata.format.duration).toBe(120);
      expect(metadata.streams[0].width).toBe(1920);
      expect(metadata.streams[0].height).toBe(1080);
    });
  });

  describe('convertVideo', () => {
    test('should configure ffmpeg command with correct options', async () => {
      const ffmpeg = require('fluent-ffmpeg');
      const mockCommand = ffmpeg();
      
      await processor.convertVideo('input.mp4', 'output.avi', {
        format: 'avi',
        codec: 'libx264',
        audioCodec: 'aac',
        quality: 23,
        fps: 30,
        resolution: '1280x720'
      });
      
      expect(mockCommand.videoCodec).toHaveBeenCalledWith('libx264');
      expect(mockCommand.audioCodec).toHaveBeenCalledWith('aac');
      expect(mockCommand.fps).toHaveBeenCalledWith(30);
      expect(mockCommand.size).toHaveBeenCalledWith('1280x720');
      expect(mockCommand.format).toHaveBeenCalledWith('avi');
      expect(mockCommand.output).toHaveBeenCalledWith('output.avi');
      expect(mockCommand.run).toHaveBeenCalled();
    });

    test('should use default options when none provided', async () => {
      const ffmpeg = require('fluent-ffmpeg');
      const mockCommand = ffmpeg();
      
      await processor.convertVideo('input.mp4', 'output.mp4');
      
      expect(mockCommand.videoCodec).toHaveBeenCalledWith('libx264');
      expect(mockCommand.audioCodec).toHaveBeenCalledWith('aac');
      expect(mockCommand.format).toHaveBeenCalledWith('mp4');
    });
  });

  describe('extractAudio', () => {
    test('should configure ffmpeg command for audio extraction', async () => {
      const ffmpeg = require('fluent-ffmpeg');
      const mockCommand = ffmpeg();
      
      await processor.extractAudio('input.mp4', 'output.mp3', {
        format: 'mp3',
        bitrate: '192k',
        sampleRate: 44100
      });
      
      expect(mockCommand.noVideo).toHaveBeenCalled();
      expect(mockCommand.audioCodec).toHaveBeenCalledWith('libmp3lame');
      expect(mockCommand.audioBitrate).toHaveBeenCalledWith('192k');
      expect(mockCommand.audioFrequency).toHaveBeenCalledWith(44100);
      expect(mockCommand.output).toHaveBeenCalledWith('output.mp3');
      expect(mockCommand.run).toHaveBeenCalled();
    });
  });

  describe('trimVideo', () => {
    test('should configure ffmpeg command for trimming', async () => {
      const ffmpeg = require('fluent-ffmpeg');
      const mockCommand = ffmpeg();
      
      await processor.trimVideo('input.mp4', 'output.mp4', '00:01:00', '00:00:30');
      
      expect(mockCommand.seekInput).toHaveBeenCalledWith('00:01:00');
      expect(mockCommand.duration).toHaveBeenCalledWith('00:00:30');
      expect(mockCommand.output).toHaveBeenCalledWith('output.mp4');
      expect(mockCommand.run).toHaveBeenCalled();
    });
  });

  describe('mergeVideos', () => {
    test('should configure ffmpeg command for merging multiple videos', async () => {
      const ffmpeg = require('fluent-ffmpeg');
      const mockCommand = ffmpeg();
      
      const inputPaths = ['video1.mp4', 'video2.mp4', 'video3.mp4'];
      
      await processor.mergeVideos(inputPaths, 'merged.mp4');
      
      expect(mockCommand.input).toHaveBeenCalledTimes(3);
      expect(mockCommand.input).toHaveBeenCalledWith('video1.mp4');
      expect(mockCommand.input).toHaveBeenCalledWith('video2.mp4');
      expect(mockCommand.input).toHaveBeenCalledWith('video3.mp4');
      expect(mockCommand.mergeToFile).toHaveBeenCalledWith('merged.mp4');
    });
  });

  describe('addWatermark', () => {
    test('should configure ffmpeg command for bottom-right watermark', async () => {
      const ffmpeg = require('fluent-ffmpeg');
      const mockCommand = ffmpeg();
      
      await processor.addWatermark('input.mp4', 'watermark.png', 'output.mp4', {
        position: 'bottom-right',
        margin: 10,
        opacity: 0.8
      });
      
      expect(mockCommand.input).toHaveBeenCalledWith('watermark.png');
      expect(mockCommand.complexFilter).toHaveBeenCalledWith(
        '[1:v]format=yuva420p,colorchannelmixer=aa=0.8[wm];[0:v][wm]overlay=main_w-overlay_w-10:main_h-overlay_h-10'
      );
      expect(mockCommand.output).toHaveBeenCalledWith('output.mp4');
      expect(mockCommand.run).toHaveBeenCalled();
    });

    test('should handle different positions correctly', async () => {
      const ffmpeg = require('fluent-ffmpeg');
      const positions = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
      
      for (const position of positions) {
        const mockCommand = ffmpeg();
        
        await processor.addWatermark('input.mp4', 'watermark.png', 'output.mp4', {
          position: position,
          margin: 20
        });
        
        expect(mockCommand.complexFilter).toHaveBeenCalled();
        expect(mockCommand.run).toHaveBeenCalled();
      }
    });
  });

  describe('createThumbnail', () => {
    test('should configure ffmpeg command for thumbnail creation', async () => {
      const ffmpeg = require('fluent-ffmpeg');
      const mockCommand = ffmpeg();
      
      await processor.createThumbnail('input.mp4', 'thumbnail.jpg', {
        timestamp: '00:00:05',
        width: 640,
        height: 360
      });
      
      expect(mockCommand.seekInput).toHaveBeenCalledWith('00:00:05');
      expect(mockCommand.frames).toHaveBeenCalledWith(1);
      expect(mockCommand.size).toHaveBeenCalledWith('640x360');
      expect(mockCommand.output).toHaveBeenCalledWith('thumbnail.jpg');
      expect(mockCommand.run).toHaveBeenCalled();
    });

    test('should handle width-only sizing', async () => {
      const ffmpeg = require('fluent-ffmpeg');
      const mockCommand = ffmpeg();
      
      await processor.createThumbnail('input.mp4', 'thumbnail.jpg', {
        width: 640
      });
      
      expect(mockCommand.size).toHaveBeenCalledWith('640x-1');
      expect(mockCommand.run).toHaveBeenCalled();
    });
  });
});
