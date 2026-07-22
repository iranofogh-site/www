import fs from "fs";

describe('Deleted Components و فایل‌های حذف شده', () => {
  it('QuickView کامپوننت وجود ندارد', () => {
    const files = [
      'src/components/QuickView.tsx',
      'src/components/QuickView/index.tsx',
      'src/components/QuickView/QuickView.tsx',
    ];
    const exists = files.some((file) => fs.existsSync(file));
    expect(exists).toBe(false);
  });

  it('PriceAlert کامپوننت وجود ندارد', () => {
    const files = [
      'src/components/PriceAlert.tsx',
      'src/components/PriceAlert/index.tsx',
    ];
    const exists = files.some((file) => fs.existsSync(file));
    expect(exists).toBe(false);
  });

  it('PriceAlertsPanel کامپوننت وجود ندارد', () => {
    const files = [
      'src/components/PriceAlertsPanel.tsx',
      'src/components/PriceAlertsPanel/index.tsx',
    ];
    const exists = files.some((file) => fs.existsSync(file));
    expect(exists).toBe(false);
  });

  it('SocialProof کامپوننت وجود ندارد', () => {
    const files = [
      'src/components/SocialProof.tsx',
      'src/components/SocialProof/index.tsx',
    ];
    const exists = files.some((file) => fs.existsSync(file));
    expect(exists).toBe(false);
  });

  it('MouseCursor کامپوننت وجود ندارد', () => {
    const files = [
      'src/components/MouseCursor.tsx',
      'src/components/MouseCursor/index.tsx',
    ];
    const exists = files.some((file) => fs.existsSync(file));
    expect(exists).toBe(false);
  });
});
