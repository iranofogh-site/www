export interface CategoryItem {
  id: string;
  title: string;
  image: string;
}

export const categories: CategoryItem[] = [
  { id: "projector", title: "ویدئو پروژکتور", image: "/images/duc/Modern home theater with sci-fi projection (1).png" },
  { id: "security", title: "امنیت و دوربین", image: "/images/duc/Modern security monitoring system setup.png" },
  { id: "solar", title: "برق خورشیدی", image: "/images/duc/Solar panel and inverter setup (1).png" },
  { id: "pc", title: "قطعات کامپیوتر", image: "/images/duc/Sleek desktop with futuristic display.png" },
];
