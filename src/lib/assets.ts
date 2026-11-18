/**
 * Asset manifest — MỘT chỗ khai báo mọi đường dẫn. Thay file thật trong public/assets/... rồi giữ nguyên tên,
 * hoặc đổi đường dẫn ở đây. `status`: ready = có file thật; needed = đang chờ ảnh (UI có fallback).
 */
const img = (n: string) => `/assets/img/${n}`;
const vid = (n: string) => `/assets/video/${n}`;

export const ASSETS = {
  logo: img("logo-ikova.png"), // logo gốc iKova, alpha thật
  // ảnh lớn
  coreTorus: img("core-torus.png"), // alpha (tách từ nền đen)
  webGlass: img("web-glass.png"), // alpha
  printHero: img("print-hero.jpg"),
  archNight: img("arch-night.jpg"),
  spaceHero: img("space-hero.jpg"),
  printIdentity: img("print-identity.jpg"),
  printEditorial: img("print-editorial.jpg"),
  printMenu: img("print-menu.jpg"),
  spaceQuiet: img("space-quiet.jpg"),
  spaceSora: img("space-sora.jpg"),
  spaceSignage: img("space-signage.jpg"),
  webSora: img("web-sora.jpg"),
  webMaison: img("web-maison.jpg"),
  // 6 thumbnail Pulse Content (cắt từ mk-sheet)
  mk: [1, 2, 3, 4, 5, 6].map((i) => img(`mk-${i}.jpg`)),
  // video loop portal trang chủ (muted, loop, playsInline)
  video: {
    marketing: { src: vid("portal-marketing.mp4"), poster: img("portal-marketing-poster.jpg") },
    webapp: { src: vid("portal-webapp.mp4"), poster: img("portal-webapp-poster.jpg") },
    print: { src: vid("portal-print.mp4"), poster: img("portal-print-poster.jpg") },
    design: { src: vid("portal-design.mp4"), poster: img("portal-design-poster.jpg") },
  },
} as const;
