import type { Category, Brand, Testimonial, Faq, NavLink } from "@/lib/types"

export const categories: Category[] = [
  {
    id: "projector",
    slug: "projector",
    name: "ویدئو پروژکتور",
    nameEn: "Projector",
    tagline: "تصویر بزرگ، تجربه‌ای بی‌نظیر",
    description:
      "ویدئو پروژکتور استوک و نو با گارانتی معتبر، فول‌اچ‌دی و 4K برندهای اپسون، اپتوما، بنکو، ایسر و ویوسونیک برای خانه، آموزش، سالن و اداری.",
    icon: "Projector",
    color: "from-amber-500 to-orange-600",
    accent: "#f59e0b",
    image: "/images/cat/optimized/Sleek projector in futuristic tech advert.webp",
  },
  {
    id: "solar",
    slug: "solar",
    name: "برق خورشیدی",
    nameEn: "Solar Power",
    tagline: "انرژی پاک، آینده‌ای روشن",
    description:
      "پنل، اینورتر، باطری و کیت‌های کامل برق خورشیدی برای منازل، ویلاها و چاه‌های آب با گارانتی معتبر.",
    icon: "Sun",
    color: "from-yellow-500 to-amber-500",
    accent: "#eab308",
    image: "/images/cat/optimized/Renewable energy at sunset.webp",
  },
  {
    id: "pc",
    slug: "pc",
    name: "قطعات کامپیوتر",
    nameEn: "PC Components",
    tagline: "قدرت بی‌پایان برای گیمینگ و کار",
    description:
      "مانیتور، پردازنده، مادربرد، رم، کیس، کیبورد و موس برندهای Intel، Gigabyte، AOC و گامدیاس.",
    icon: "Cpu",
    color: "from-rose-500 to-red-600",
    accent: "#f43f5e",
    image: "/images/cat/optimized/Futuristic PC hardware showcase with purple accents.webp",
  },
  {
    id: "security",
    slug: "security",
    name: "امنیت و دوربین",
    nameEn: "Security & CCTV",
    tagline: "حفاظت هوشمند، خیال راحت",
    description:
      "دوربین مداربسته نظارتی و امنیتی شامل دام، بولت، PTZ، IP و ضبط‌کننده NVR برندهای Dahua و Hikvision برای اماکن ورزشی، آموزشی، اداری و صنعتی.",
    icon: "Camera",
    color: "from-emerald-500 to-teal-600",
    accent: "#10b981",
    image: "/images/cat/optimized/Futuristic surveillance in purple hues.webp",
  },
]

export const brands: Brand[] = [
  { id: "epson", name: "Epson", nameFa: "اپسون", logoText: "EPSON", category: "projector" },
  { id: "optoma", name: "Optoma", nameFa: "اپتوما", logoText: "OPTOMA", category: "projector" },
  { id: "benq", name: "BenQ", nameFa: "بنکو", logoText: "BenQ", category: "projector" },
  { id: "acer", name: "Acer", nameFa: "ایسر", logoText: "acer", category: "projector" },
  { id: "viewsonic", name: "ViewSonic", nameFa: "ویوسونیک", logoText: "ViewSonic", category: "projector" },
  { id: "dahua-security", name: "Dahua", nameFa: "داهوا", logoText: "dahua", category: "security" },
  { id: "sun", name: "SUN", nameFa: "سان", logoText: "SUN", category: "solar" },
  { id: "intel", name: "Intel", nameFa: "اینتل", logoText: "intel", category: "pc" },
  { id: "gigabyte", name: "Gigabyte", nameFa: "گیگابایت", logoText: "GIGABYTE", category: "pc" },
  { id: "aoc", name: "AOC", nameFa: "ای‌او‌سی", logoText: "AOC", category: "pc" },
  { id: "gamdias", name: "GAMDIAS", nameFa: "گامدیاس", logoText: "GAMDIAS", category: "pc" },
  { id: "tsco", name: "TSCO", nameFa: "تسکو", logoText: "TSCO", category: "pc" },
  { id: "neo-forza", name: "Neo Forza", nameFa: "نئو فورزا", logoText: "NEO FORZA", category: "pc" },
  { id: "msi", name: "MSI", nameFa: "ام‌اس‌آی", logoText: "MSI", category: "pc" },
  { id: "hikvision", name: "Hikvision", nameFa: "هایک ویژن", logoText: "HIKVISION", category: "security" },
  { id: "dahua", name: "Dahua", nameFa: "داهوا", logoText: "dahua", category: "security" },
]

export const mainNav: NavLink[] = [
  { label: "ویدئو پروژکتور", href: "/category/projector", category: "projector", icon: "Video" },
  { label: "برق خورشیدی", href: "/category/solar", category: "solar", icon: "Zap" },
  { label: "قطعات کامپیوتر", href: "/category/pc", category: "pc", icon: "Cpu" },
  { label: "امنیت و دوربین", href: "/category/security", category: "security", icon: "Camera" },
  { label: "خدمات", href: "/services", icon: "Wrench" },
  { label: "نمونه کارها", href: "/portfolio", icon: "Briefcase" },
  { label: "وبلاگ", href: "/blog", icon: "FileText" },
  { label: "تماس با ما", href: "/contact", icon: "Phone" },
  { label: "سبد خرید", href: "/cart", icon: "ShoppingCart" },
]

export const testimonials: Testimonial[] = [
  {
    id: "t1",
    name: "محمد رضایی",
    role: "مدیر فنی",
    city: "تهران",
    rating: 5,
    text: "ویدئو پروژکتور اپسون را از ایران افق خریداری کردم. کیفیت تصویر فوق‌العاده است و مشاوره تخصصی قبل از خرید کمک زیادی کرد.",
    initial: "م",
  },
  {
    id: "t2",
    name: "فاطمه احمدی",
    role: "مدیر فروشگاه",
    city: "اصفهان",
    rating: 5,
    text: "سیستم دوربین مداربسته داهوا کاملاً نصب شد. پشتیبانی عالی و قیمت منصفانه. حرفه‌ای کار می‌کنند.",
    initial: "ف",
  },
  {
    id: "t3",
    name: "علی کریمی",
    role: "مهندس برق",
    city: "شیراز",
    rating: 5,
    text: "کیت برق خورشیدی ۳ کیلووات برای ویلام خریدم. نصب سریع و کیفیتی بی‌نقص. برق کل ویلا را تامین می‌کند.",
    initial: "ع",
  },
  {
    id: "t4",
    name: "سحر موسوی",
    role: "گیمر حرفه‌ای",
    city: "مشهد",
    rating: 5,
    text: "سیستم گیمینگ Master Tech را سفارش دادم. اجرای بازی‌های سنگین بدون لگ و با گرافیک عالی. ممنون از ایران افق.",
    initial: "س",
  },
  {
    id: "t5",
    name: "حسین نوری",
    role: "صاحب آموزشگاه",
    city: "تبریز",
    rating: 4,
    text: "چند ویدئو پروژکتور برای کلاس‌ها خریدیم. تنوع مدل‌ها زیاد و راهنمایی خوبی شد. ارسال هم سریع بود.",
    initial: "ح",
  },
  {
    id: "t6",
    name: "مریم عباسی",
    role: "مدیر اداره",
    city: "کرج",
    rating: 5,
    text: "نصب دوربین‌های PTZ برای پارکینگ اداره. کیفیت تصویر شبانه عالی و قابلیت ردیابی هوشمند کاربردی است.",
    initial: "م",
  },
]

export const faqs: Faq[] = [
  {
    id: "f1",
    question: "گارانتی محصولات چگونه است؟",
    answer:
      "تمامی محصولات ایران افق دارای گارانتی اصالت و سلامت کالا هستند. ویدئو پروژکتورها ۲۴ ماه، دوربین‌های داهوا ۱۸ ماه، پنل‌های خورشیدی ۲۵ سال و قطعات کامپیوتر طبق گارانتی برند ارائه می‌شوند.",
    category: "عمومی",
  },
  {
    id: "f2",
    question: "آیا نصب و راه‌اندازی انجام می‌دهید؟",
    answer:
      "بله، تیم فنی ایران افق خدمات نصب و راه‌اندازی ویدئو پروژکتور، سیستم‌های مداربسته و کیت‌های برق خورشیدی را در سراسر کشور ارائه می‌دهد. برای کیت‌های خورشیدی نصب رایگان است.",
    category: "خدمات",
  },
  {
    id: "f3",
    question: "روش‌های ارسال و تحویل چگونه است؟",
    answer:
      "ارسال در تهران همان روز انجام می‌شود و برای شهرستان‌ها بین ۲ تا ۵ روز کاری زمان می‌برد. ارسال رایگان برای سفارش‌های بالای ۵ میلیون تومان در سراسر کشور ارائه می‌گردد.",
    category: "ارسال",
  },
  {
    id: "f4",
    question: "چه روش‌های پرداختی پشتیبانی می‌شود؟",
    answer:
      "پرداخت از طریق کارت بانکی، درگاه آنلاین، کارت به کارت و پرداخت در محل (برای تهران) امکان‌پذیر است. برای سفارش‌های سازمانی پرداخت اقساطی نیز ارائه می‌شود.",
    category: "پرداخت",
  },
  {
    id: "f5",
    question: "آیا مشاوره قبل از خرید رایگان است؟",
    answer:
      "بله، کارشناسان ما از طریق چت آنلاین، تلفن و حضوری به‌صورت کاملاً رایگان شما را در انتخاب بهترین محصول متناسب با نیاز و بودجه راهنمایی می‌کنند.",
    category: "خدمات",
  },
  {
    id: "f6",
    question: "برای خرید ویدئو پروژکتور کدام مدل مناسب من است؟",
    answer:
      "انتخاب ویدئو پروژکتور به کاربرد (سینمای خانگی/آموزش/سالن)، روشنایی محیط و متراژ بستگی دارد. برای کلاس و سالن مدل‌های ۴۰۰۰ لومن اپسون و برای سینمای خانگی مدل‌های 4K اپتوما پیشنهاد می‌شود.",
    category: "محصول",
  },
  {
    id: "f7",
    question: "مبلغ از حساب کسر شده اما سفارش ثبت نشده است",
    answer:
      "در صورت کسر شدن مبلغ و عدم ثبت سفارش، مبلغ طی ۲۴ تا ۷۲ ساعت به حساب شما بازگردانده می‌شود. اگر مبلغ برگشت نخورد، با پشتیبانی ایران افق تماس بگیرید تا مشکل را پیگیری کنیم.",
    category: "پرداخت",
  },
  {
    id: "f8",
    question: "سفارش من در زمان مقرر تحویل داده نشده است",
    answer:
      "از طریق پنل کاربری می‌توانید وضعیت سفارش خود را پیگیری کنید. برای بررسی دقیق‌تر، با پشتیبانی تماس بگیرید و کد سفارش را ارائه دهید. تیم پیگیری سفارشات مشکل را بررسی و نتیجه را اطلاع‌رسانی می‌کند.",
    category: "ارسال",
  },
  {
    id: "f9",
    question: "چگونه می‌توانم آدرس یا زمان تحویل را تغییر دهم؟",
    answer:
      "تا پیش از ارسال سفارش، می‌توانید از طریق پنل کاربری اقدام به تغییر آدرس یا زمان تحویل کنید. پس از ارسال، امکان تغییر وجود ندارد. برای تغییرات فوری با پشتیبانی تماس بگیرید.",
    category: "ارسال",
  },
  {
    id: "f10",
    question: "چگونه می‌توانم سفارش خود را لغو کنم؟",
    answer:
      "برای لغو سفارش، از طریق پنل کاربری گزینه لغو سفارش را انتخاب کنید. در صورت پرداخت، مبلغ ظرف ۲۴ تا ۷۲ ساعت به حساب شما بازگردانده می‌شود. سفارش‌های در حال ارسال قابل لغو نیستند.",
    category: "پرداخت",
  },
  {
    id: "f11",
    question: "مشکلات فنی سایت را چگونه گزارش کنم؟",
    answer:
      "برای گزارش خطاهای فنی، از طریق چت آنلاین یا تماس تلفنی با پشتیبانی در میان بگذارید. ایران افق برای گزارش‌های خطای مفید، هدایایی در نظر گرفته است. همچنین می‌توانید از طریق صفحه تماس با ما، گزارش خود را ثبت کنید.",
    category: "عمومی",
  },
  {
    id: "f12",
    question: "راه‌های ارتباطی با پشتیبانی چیست؟",
    answer:
      "راه‌های ارتباطی: چت آنلاین در سایت، تماس تلفنی با شماره ۰۲۱-۱۲۳۴۵۶۷۸، صفحه تماس با ما، پیگیری از طریق پنل کاربری. در صورت عدم حل مشکل، می‌توانید از طریق سامانه ثبت شکایات اقدام کنید.",
    category: "عمومی",
  },
]

export const trustBadges = [
  { icon: "ShieldCheck", title: "ضمانت اصالت کالا", desc: "تمامی محصولات اصل و معتبر" },
  { icon: "Truck", title: "ارسال سریع", desc: "همان روز در تهران، ۲-۵ روز شهرستان" },
  { icon: "Headphones", title: "پشتیبانی ۲۴ ساعته", desc: "مشاوره و راهنمایی رایگان" },
  { icon: "RefreshCw", title: "۷ روز ضمانت بازگشت", desc: "بازگشت کالا بدون شرط" },
  { icon: "CreditCard", title: "پرداخت امن", desc: "درگاه بانکی معتبر" },
  { icon: "Wrench", title: "نصب و راه‌اندازی", desc: "تیم فنی حرفه‌ای" },
]

export const announcementMessages = [
  "🎉 جشنواره فروش پاییزه — تا ۳۰٪ تخفیف ویژه!",
  "🚚 ارسال رایگان برای سفارش‌های بالای ۵ میلیون تومان",
  "⚡ نصب رایگان کیت‌های برق خورشیدی در سراسر کشور",
  "📞 مشاوره تخصصی رایگان: ۰۲۱-۹۱۰۰۲۰۳۰",
  "🔒 پرداخت اقساطی برای سفارش‌های سازمانی",
]

export const promoBanners = [
  {
    id: "b1",
    title: "سینمای خانگی ۴K",
    subtitle: "پروژکتورهای اپتوما و ویوسونیک",
    desc: "تجربه سینما در خانه با کیفیت بی‌نظیر 4K و HDR",
    cta: "مشاهده پروژکتورها",
    href: "#products",
    category: "projector" as const,
    gradient: "from-amber-600 via-orange-600 to-red-600",
  },
  {
    id: "b2",
    title: "امنیت هوشمند داهوا",
    subtitle: "دوربین‌های مداربسته با AI",
    desc: "محافظت از کسب‌وکار و منزل با فناوری WizSense",
    cta: "مشاهده دوربین‌ها",
    href: "#products",
    category: "security" as const,
    gradient: "from-violet-600 via-purple-600 to-purple-600",
  },
]

export const companyInfo = {
  name: "ایران افق | Iran Ofogh",
  nameEn: "Iran Ofogh",
  slogan: "فناوری برای زندگی بهتر",
  description:
    "ایران افق | Iran Ofogh با بیش از ۱۵ سال تجربه، ارائه‌دهنده تخصصی ویدئو پروژکتور استوک با گارانتی، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر با گارانتی معتبر و پشتیبانی حرفه‌ای در سراسر کشور.",
  phones: ["۰۲۱-۹۱۳۰۰۸۵۸", "۰۲۶-۹۱۳۰۰۸۵۸"],
  phone: "۰۲۱-۹۱۳۰۰۸۵۸",
  mobile: "۰۹۹۱۲۹۴۲۱۱۷",
  mobile2: "۰۹۱۲۷۶۴۱۹۷۴",
  email: "ad@iranofogh.site",
  address: "البرز کرج 45 متری گلشهر کوکب غربی ساختمان متین",
  workingHours: "شنبه تا پنجشنبه ۹ صبح تا ۱۸",
  social: {
    instagram: "@iran_ofogh",
    telegram: "@iranofogh",
    whatsapp: "989912942117",
    aparat: "iranofogh",
    rubika: "iranofogh",
    bale: "iranofogh",
    facebook: "iranofogh",
    x: "iranofogh",
    youtube: "@iranofogh",
    linkedin: "iranofogh",
  },
}

export const footerLinks = [
  {
    title: "دسته‌بندی‌ها",
    links: [
      { label: "ویدئو پروژکتور", href: "/category/projector" },
      { label: "امنیت و دوربین", href: "/category/security" },
      { label: "برق خورشیدی", href: "/category/solar" },
      { label: "قطعات کامپیوتر", href: "/category/pc" },
    ],
  },
  {
    title: "خدمات",
    links: [
      { label: "خدمات ما", href: "/services" },
      { label: "نمونه کارها", href: "/portfolio" },
      { label: "وبلاگ", href: "/blog" },
      { label: "سوالات متداول", href: "/#faq" },
    ],
  },
  {
    title: "با ما",
    links: [
      { label: "درباره ایران افق", href: "/about" },
      { label: "تماس با ما", href: "/contact" },
      { label: "حریم خصوصی", href: "/privacy" },
      { label: "قوانین", href: "/terms" },
    ],
  },
]
