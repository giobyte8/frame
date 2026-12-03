import type { MediaItem } from '../../src/types/api';

export const mediaItems: MediaItem[] = ['first.jpg', 'second.jpg'].map(path => ({
  path,
  version: 1,
  fileSize: 1,
  lastModified: '',
  captureDateTime: null,
  captureInstant: null,
  rawCaptureDateTime: null,
  gpsLatitude: null,
  gpsLongitude: null,
  cameraMaker: null,
  cameraModel: null,
  status: 'READY',
  mediaType: 'IMAGE',
  format: 'Jpeg',
}));
