// Product photos are stored inside the product document in Firestore (field urlImg) as a
// data URL, because Cloud Storage needs the Blaze plan. A small square JPEG keeps the
// document light: the cards show it at 48x48, so 128x128 is enough for high-density screens.
export const THUMBNAIL_SIZE = 128;
const THUMBNAIL_QUALITY = 0.8;

// Square crop of the centre of the image, scaled to `size`, as a JPEG data URL.
export function squareCrop(width: number, height: number): { sx: number, sy: number, side: number } {
  const side = Math.min(width, height);
  return { sx: (width - side) / 2, sy: (height - side) / 2, side };
}

export async function createThumbnail(file: Blob, size: number = THUMBNAIL_SIZE): Promise<string> {
  // createImageBitmap applies the EXIF orientation, so photos taken in portrait stay upright.
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D not available');

    // JPEG has no transparency: a transparent PNG would otherwise turn black.
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, size, size);
    context.imageSmoothingQuality = 'high';

    const { sx, sy, side } = squareCrop(bitmap.width, bitmap.height);
    context.drawImage(bitmap, sx, sy, side, side, 0, 0, size, size);
    return canvas.toDataURL('image/jpeg', THUMBNAIL_QUALITY);
  } finally {
    bitmap.close();
  }
}

export function isUploadedPhoto(photo: string | undefined): boolean {
  return !!photo && photo.startsWith('data:image/');
}
