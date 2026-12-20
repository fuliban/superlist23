import { isUploadedPhoto, squareCrop } from './create-thumbnail';

describe('squareCrop', () => {
  it('takes the centre of a landscape image', () => {
    expect(squareCrop(400, 300)).toEqual({ sx: 50, sy: 0, side: 300 });
  });

  it('takes the centre of a portrait image', () => {
    expect(squareCrop(300, 500)).toEqual({ sx: 0, sy: 100, side: 300 });
  });

  it('keeps a square image whole', () => {
    expect(squareCrop(200, 200)).toEqual({ sx: 0, sy: 0, side: 200 });
  });
});

describe('isUploadedPhoto', () => {
  it('recognises a data URL image as an uploaded photo', () => {
    expect(isUploadedPhoto('data:image/jpeg;base64,AAAA')).toBe(true);
  });

  it('does not treat external URLs or an empty photo as uploaded', () => {
    expect(isUploadedPhoto('https://example.com/photo.jpg')).toBe(false);
    expect(isUploadedPhoto('')).toBe(false);
    expect(isUploadedPhoto(undefined)).toBe(false);
  });
});
