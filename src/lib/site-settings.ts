import fs from "fs"
import path from "path"

const DATA_DIR = path.join(process.cwd(), "data")
const SETTINGS_FILE = path.join(DATA_DIR, "site-settings.json")

export interface SiteSettings {
  siteTitle: string
  siteDescription: string
  siteSlogan: string
  siteNameEn: string
  logoText: string
  contactPhone: string
  contactPhone2: string
  contactMobile: string
  contactMobile2: string
  contactEmail: string
  contactAddress: string
  workingHours: string
  footerText: string
  socialInstagram: string
  socialTelegram: string
  socialWhatsapp: string
  socialAparat: string
  socialRubika: string
  socialBale: string
  socialFacebook: string
  socialX: string
  socialYoutube: string
  socialLinkedin: string
}

export const DEFAULT_SETTINGS: SiteSettings = {
  siteTitle: "ایران افق",
  siteDescription: "فروشگاه اینترنتی ایران افق؛ تجهیزات هوشمند، برق خورشیدی و قطعات کامپیوتر.",
  siteSlogan: "تجهیزات هوشمند، انرژی پاک",
  siteNameEn: "Iran Ofogh",
  logoText: "ایران افق",
  contactPhone: "۰۲۱-۹۱۳۰۰۸۵۸",
  contactPhone2: "۰۲۶-۹۱۳۰۰۸۵۸",
  contactMobile: "۰۹۹۱۲۹۴۲۱۱۷",
  contactMobile2: "۰۹۱۲۷۶۴۱۹۷۴",
  contactEmail: "ad@iranofogh.site",
  contactAddress: "البرز کرج 45 متری گلشهر کوکب غربی ساختمان متین",
  workingHours: "شنبه تا پنجشنبه ۹ صبح تا ۱۸",
  footerText: "ایران افق - ارائه‌دهنده تجهیزات هوشمند و انرژی پاک",
  socialInstagram: "iranofogh",
  socialTelegram: "iranofogh",
  socialWhatsapp: "989121234567",
  socialAparat: "iranofogh",
  socialRubika: "iranofogh",
  socialBale: "iranofogh",
  socialFacebook: "iranofogh",
  socialX: "iranofogh",
  socialYoutube: "@iranofogh",
  socialLinkedin: "iranofogh",
}

function ensureFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
  if (!fs.existsSync(SETTINGS_FILE)) {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(DEFAULT_SETTINGS, null, 2), "utf-8")
  }
}

export function getSiteSettings(): SiteSettings {
  try {
    ensureFile()
    const raw = fs.readFileSync(SETTINGS_FILE, "utf-8")
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export function saveSiteSettings(partial: Partial<SiteSettings>): SiteSettings {
  const current = getSiteSettings()
  const next = { ...current, ...partial }
  ensureFile()
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(next, null, 2), "utf-8")
  return next
}
