import { fromUrl } from "geotiff";

// Keep the native scan resolution and reuse it when the map view reopens.
const images = new Map();

export default function historicalMapImage(quad) {
  const key = `${quad.url}|${quad.pixelWindow.join(",")}`;
  if (!images.has(key)) images.set(key, readMapImage(quad));
  return images.get(key);
}

async function readMapImage(quad) {
  const tiff = await fromUrl(quad.url);
  const image = await tiff.getImage();
  const window = quad.pixelWindow;
  const cropWidth = window[2] - window[0];
  const cropHeight = window[3] - window[1];
  const width = cropWidth;
  const height = cropHeight;
  // readRGB converts the scans' YCbCr JPEG bands to full-color RGB.
  const rgb = await image.readRGB({ window, width, height });
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  const pixels = context.createImageData(width, height);
  for (let i = 0; i < width * height; i++) {
    const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
    const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    pixels.data[i * 4] = gray;
    pixels.data[i * 4 + 1] = gray;
    pixels.data[i * 4 + 2] = gray;
    pixels.data[i * 4 + 3] = 255;
  }
  context.putImageData(pixels, 0, 0);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  return URL.createObjectURL(blob);
}