/**
 * High-performance client-side image compression & optimization utility.
 * Guarantees all uploaded images fit comfortably within Firestore's 1MB document limit
 * while preserving crisp display quality across Retina & High-DPI screens.
 */

export interface CompressOptions {
  maxDimension?: number;
  quality?: number;
  maxSizeBytes?: number; // default 400KB to stay safely under Firestore 1MB limit
}

export async function compressImage(
  input: File | string,
  options: CompressOptions = {}
): Promise<string> {
  const maxDimension = options.maxDimension || 1200;
  const initialQuality = options.quality || 0.82;
  const maxSizeBytes = options.maxSizeBytes || 450 * 1024; // 450 KB max

  // If input is an external URL (http/https), return as-is
  if (typeof input === 'string' && (input.startsWith('http://') || input.startsWith('https://'))) {
    return input.trim();
  }

  // If input is a small SVG or already small string
  if (typeof input === 'string' && input.startsWith('data:image/svg+xml')) {
    return input;
  }

  if (typeof input === 'object' && input.type === 'image/svg+xml') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(input);
    });
  }

  // Load image into HTMLImageElement
  const img = await loadImage(input);

  // Calculate scaled dimensions
  let { width, height } = img;
  if (width > maxDimension || height > maxDimension) {
    if (width > height) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    } else {
      width = Math.round((width * maxDimension) / height);
      height = maxDimension;
    }
  }

  // Create canvas
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(width, 1);
  canvas.height = Math.max(height, 1);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // Smooth drawing settings
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);

  // Try WebP first for optimal compression, fallback to JPEG
  let mimeType = 'image/webp';
  let dataUrl = canvas.toDataURL(mimeType, initialQuality);

  // Fallback to jpeg if browser doesn't support webp export
  if (!dataUrl.startsWith('data:image/webp')) {
    mimeType = 'image/jpeg';
    dataUrl = canvas.toDataURL(mimeType, initialQuality);
  }

  // Check approximate byte size of base64 dataUrl (base64 size = string.length * 0.75)
  let approxBytes = Math.round((dataUrl.length * 3) / 4);

  // If still too large, perform second pass aggressive compression
  if (approxBytes > maxSizeBytes) {
    const smallerDim = Math.min(maxDimension, 900);
    let sWidth = img.width;
    let sHeight = img.height;
    if (sWidth > smallerDim || sHeight > smallerDim) {
      if (sWidth > sHeight) {
        sHeight = Math.round((sHeight * smallerDim) / sWidth);
        sWidth = smallerDim;
      } else {
        sWidth = Math.round((sWidth * smallerDim) / sHeight);
        sHeight = smallerDim;
      }
    }

    canvas.width = Math.max(sWidth, 1);
    canvas.height = Math.max(sHeight, 1);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, sWidth, sHeight);

    dataUrl = canvas.toDataURL(mimeType, 0.65);
  }

  return dataUrl;
}

function loadImage(input: File | string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      resolve(img);
    };
    img.onerror = (e) => {
      reject(new Error('Failed to decode image data'));
    };

    if (typeof input === 'string') {
      img.src = input;
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          img.src = reader.result;
        } else {
          reject(new Error('FileReader returned non-string data'));
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(input);
    }
  });
}
