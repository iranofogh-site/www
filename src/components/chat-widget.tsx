"use client"

import Script from "next/script"

const config = {
  apiBase: "https://j1h7d5xp9cd1-d.space-z.ai/",
  position: "bottom-left",
  title: "افق",
  subtitle: "دستیار هوشمند ایران افق · آنلاین",
}

export function ChatWidget() {
  const scriptBody = `window.IranOfoghChat = {
    apiBase: ${JSON.stringify(config.apiBase)},
    position: ${JSON.stringify(config.position)},
    title: ${JSON.stringify(config.title)},
    subtitle: ${JSON.stringify(config.subtitle)},
  };`

  return (
    <>
      <Script id="iranofogh-chat-config" strategy="afterInteractive">
        {scriptBody}
      </Script>
      <Script
        src="https://j1h7d5xp9cd1-d.space-z.ai/iranofogh-chat.js"
        strategy="afterInteractive"
      />
    </>
  )
}
