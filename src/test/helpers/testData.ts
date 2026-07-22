export const mockProducts = [
  {
    id: '1',
    name: 'دریل چکشی بوش GBH 2-26',
    category: 'tools',
    price: 12500000,
    discount: 15,
    image: '/images/products/bosch-gbh-2-26.png',
  },
  {
    id: '2',
    name: 'بتن‌کن رونیکس ۲۷۱۰',
    category: 'tools',
    price: 8900000,
    discount: 10,
    image: '/images/products/ronix-2710.png',
  },
  {
    id: '3',
    name: 'أرايجه铣床',
    category: 'components',
    price: 15800000,
    discount: 0,
    image: '/images/products/component-1.png',
  },
  {
    id: '4',
    name: 'پرژکتور ال ای دی',
    category: 'electronics',
    price: 3200000,
    discount: 20,
    image: '/images/products/projector-led.png',
  },
];

export const mockCategories = [
  { id: 'tools', name: 'ابزار برقی' },
  { id: 'components', name: 'قطعات' },
  { id: 'electronics', name: 'الکترونیک' },
];

export const mockUser = {
  id: 'u1',
  name: 'کاربر تست',
  email: 'test@example.com',
  phone: '۰۹۱۲۱۲۳۴۵۶۷',
};

export const mockBlogPosts = [
  {
    slug: 'post-1',
    title: 'نحوه انتخاب دریل مناسب',
    excerpt: 'در این مقاله به بررسی معیارهای انتخاب دریل می‌پردازیم.',
    description: 'در این مقاله به بررسی معیارهای انتخاب دریل مناسب برای استفاده خانگی و حرفه‌ای می‌پردازیم.',
    image: '/images/blog/drill-guide.png',
    date: '۱۴۰۳/۰۱/۱۵',
    readTime: '۵ دقیقه',
  },
  {
    slug: 'post-2',
    title: 'بهترین ابزارهای باغبانی',
    excerpt: 'معرفی بهترین ابزارهای باغبانی برای فصل بهار.',
    description: 'معرفی بهترین ابزارهای باغبانی برای فصل بهار و راهنمای خرید آن‌ها.',
    image: '/images/blog/garden-tools.png',
    date: '۱۴۰۳/۰۲/۱۰',
    readTime: '۴ دقیقه',
  },
];
