export interface DownloadFile {
  id: string
  title: string
  description: string
  fileUrl: string
  fileSize: string
  fileType: string
  icon: string
  color: string
  downloadCount: number
  createdAt: string
}

export const downloadFiles: DownloadFile[] = [
  {
    id: "dl1",
    title: "کاتالوگ کامل پروژکتورها ۱۴۰۳",
    description: "فایل PDF شامل مشخصات فنی و قیمت تمام مدل‌های پروژکتورهای موجود در ایران افق",
    fileUrl: "#",
    fileSize: "۱۲ MB",
    fileType: "PDF",
    icon: "FileText",
    color: "from-amber-500 to-orange-600",
    downloadCount: 342,
    createdAt: "۱۴۰۳/۰۸/۲۰",
  },
  {
    id: "dl2",
    title: "راهنمای نصب دوربین مداربسته",
    description: "فایل PDF گام به گام برای نصب صحیح دوربین‌های داهوا شامل نقشه کشی کابل و تنظیمات NVR",
    fileUrl: "#",
    fileSize: "۸ MB",
    fileType: "PDF",
    icon: "Download",
    color: "from-violet-500 to-purple-600",
    downloadCount: 218,
    createdAt: "۱۴۰۳/۰۸/۱۵",
  },
  {
    id: "dl3",
    title: "نرم‌افزار محاسبه برق خورشیدی",
    description: "اپلیکیشن دسکتاپ برای محاسبه توان مورد نیاز، تعداد پنل و اینورتر مناسب برای پروژه خورشیدی",
    fileUrl: "#",
    fileSize: "۲۵ MB",
    fileType: "EXE",
    icon: "Zap",
    color: "from-yellow-500 to-amber-500",
    downloadCount: 156,
    createdAt: "۱۴۰۳/۰۸/۱۰",
  },
  {
    id: "dl4",
    title: "فرم درخواست مشاوره رایگان",
    description: "فرم Word قابل ویرایش برای ارسال درخواست مشاوره با تکمیل اطلاعات پروژه",
    fileUrl: "#",
    fileSize: "۱ MB",
    fileType: "DOCX",
    icon: "FileSpreadsheet",
    color: "from-amber-500 to-orange-600",
    downloadCount: 89,
    createdAt: "۱۴۰۳/۰۸/۰۵",
  },
]
