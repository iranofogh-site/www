import fs from 'fs';
import path from 'path';

describe('تصاویر محصولات — باید وجود داشته باشند', () => {
  const imagesDir = path.join(process.cwd(), 'public', 'images', 'products');

  it('پوشه تصاویر محصولات وجود دارد', () => {
    expect(fs.existsSync(imagesDir)).toBe(true);
  });

  it('حداقل ۳۱ تصویر محصول وجود دارد', () => {
    if (!fs.existsSync(imagesDir)) return;

    const countImages = (dir: string): number => {
      let count = 0;
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      entries.forEach((entry) => {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          count += countImages(fullPath);
        } else if (/\.(jpg|jpeg|png|webp|svg)$/i.test(entry.name)) {
          count++;
        }
      });
      return count;
    };

    expect(countImages(imagesDir)).toBeGreaterThanOrEqual(31);
  });
});

describe('تصاویر وبلاگ — باید وجود داشته باشند', () => {
  const blogDir = path.join(process.cwd(), 'public', 'images', 'blog');

  it('پوشه وبلاگ وجود دارد', () => {
    expect(fs.existsSync(blogDir)).toBe(true);
  });

  it('حداقل ۱۰۰ تصویر وبلاگ وجود دارد', () => {
    if (!fs.existsSync(blogDir)) return;

    const countImages = (dir: string): number => {
      let count = 0;
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      entries.forEach((entry) => {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          count += countImages(fullPath);
        } else if (/\.(jpg|jpeg|png|webp|svg)$/i.test(entry.name)) {
          count++;
        }
      });
      return count;
    };

    expect(countImages(blogDir)).toBeGreaterThanOrEqual(100);
  });
});
