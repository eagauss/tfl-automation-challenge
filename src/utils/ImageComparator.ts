import * as fs from 'fs';
import * as path from 'path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

export class ImageComparator {
  private baselineDir: string;
  private downloadedDir: string;
  private diffDir: string;

  constructor() {
    // Baselines are stored in the repo (committed), not in test-results (transient)
    this.baselineDir = path.join(process.cwd(), 'baseline-images');
    this.downloadedDir = path.join(process.cwd(), 'test-results', 'images', 'downloaded');
    this.diffDir = path.join(process.cwd(), 'test-results', 'images', 'diff');

    [this.baselineDir, this.downloadedDir, this.diffDir].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  isValidImageFile(filepath: string): boolean {
    if (!fs.existsSync(filepath)) {
      return false;
    }

    const buffer = fs.readFileSync(filepath);
    if (buffer.length === 0) return false;

    // Check JPEG magic bytes (FF D8 FF)
    const isJpeg = buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF;
    // Check PNG magic bytes (89 50 4E 47)
    const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47;

    return isJpeg || isPng;
  }

  async compareImages(filename: string, threshold: number = 0.1): Promise<boolean> {
    const baselinePath = path.join(this.baselineDir, filename);
    const downloadedPath = path.join(this.downloadedDir, filename);
    const diffPath = path.join(this.diffDir, filename.replace(/\.(jpg|jpeg)$/, '.png'));

    // If baseline doesn't exist, create it from downloaded
    if (!fs.existsSync(baselinePath)) {
      console.log(`Creating baseline image for ${filename}`);
      fs.copyFileSync(downloadedPath, baselinePath);
      return true;
    }

    // For JPEG files, compare file contents byte-by-byte
    if (filename.endsWith('.jpg') || filename.endsWith('.jpeg')) {
      const baselineBuffer = fs.readFileSync(baselinePath);
      const downloadedBuffer = fs.readFileSync(downloadedPath);
      const match = baselineBuffer.equals(downloadedBuffer);
      console.log(`JPEG byte comparison for ${filename}: ${match ? 'MATCH' : 'MISMATCH'}`);
      return match;
    }

    // For PNG files, do pixel comparison
    try {
      const baseline = PNG.sync.read(fs.readFileSync(baselinePath));
      const downloaded = PNG.sync.read(fs.readFileSync(downloadedPath));
      const { width, height } = baseline;
      const diff = new PNG({ width, height });

      const numDiffPixels = pixelmatch(
        baseline.data,
        downloaded.data,
        diff.data,
        width,
        height,
        { threshold }
      );

      fs.writeFileSync(diffPath, PNG.sync.write(diff));

      const totalPixels = width * height;
      const diffPercentage = (numDiffPixels / totalPixels) * 100;

      console.log(`Image comparison for ${filename}: ${diffPercentage.toFixed(2)}% difference`);

      return diffPercentage < 5;
    } catch (error) {
      console.error(`Error comparing images: ${error}`);
      return false;
    }
  }
}
