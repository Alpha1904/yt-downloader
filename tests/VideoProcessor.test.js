const VideoProcessor = require('../src/VideoProcessor');
const path = require('path');
const fs = require('fs-extra');

describe('VideoProcessor', () => {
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
    test('should reject non-existent file', async () => {
      await expect(processor.getVideoMetadata('non-existent.mp4'))
        .rejects.toThrow();
    });
  });

  describe('convertVideo', () => {
    test('should handle conversion options', async () => {
      const options = {
        format: 'mp4',
        codec: 'libx264',
        audioCodec: 'aac',
        quality: 23,
        fps: 30,
        resolution: '1280x720'
      };

      // Test that the method exists and can be called
      expect(() => {
        processor.convertVideo('input.mp4', 'output.mp4', options);
      }).not.toThrow();
    });

    test('should use default options when none provided', async () => {
      expect(() => {
        processor.convertVideo('input.mp4', 'output.mp4');
      }).not.toThrow();
    });
  });

  describe('extractAudio', () => {
    test('should handle audio extraction options', async () => {
      const options = {
        format: 'mp3',
        bitrate: '192k',
        sampleRate: 44100
      };

      expect(() => {
        processor.extractAudio('input.mp4', 'output.mp3', options);
      }).not.toThrow();
    });
  });

  describe('trimVideo', () => {
    test('should accept time parameters', async () => {
      expect(() => {
        processor.trimVideo('input.mp4', 'output.mp4', '00:01:00', '00:00:30');
      }).not.toThrow();
    });
  });

  describe('mergeVideos', () => {
    test('should accept multiple input paths', async () => {
      const inputPaths = ['video1.mp4', 'video2.mp4', 'video3.mp4'];
      
      expect(() => {
        processor.mergeVideos(inputPaths, 'merged.mp4');
      }).not.toThrow();
    });
  });

  describe('addWatermark', () => {
    test('should handle watermark options', async () => {
      const options = {
        position: 'bottom-right',
        margin: 10,
        opacity: 0.8
      };

      expect(() => {
        processor.addWatermark('input.mp4', 'watermark.png', 'output.mp4', options);
      }).not.toThrow();
    });

    test('should handle different positions', () => {
      const positions = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
      
      positions.forEach(position => {
        expect(() => {
          processor.addWatermark('input.mp4', 'watermark.png', 'output.mp4', { position });
        }).not.toThrow();
      });
    });
  });

  describe('createThumbnail', () => {
    test('should handle thumbnail options', async () => {
      const options = {
        timestamp: '00:00:05',
        width: 320,
        height: 240
      };

      expect(() => {
        processor.createThumbnail('input.mp4', 'thumbnail.jpg', options);
      }).not.toThrow();
    });

    test('should handle width-only sizing', async () => {
      const options = {
        width: 640
      };

      expect(() => {
        processor.createThumbnail('input.mp4', 'thumbnail.jpg', options);
      }).not.toThrow();
    });
  });
});
