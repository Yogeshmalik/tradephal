export const brandTagline = "Know the outcome before you trade.";
export const brandColors = [
  ["Brand green", "#0B6B4F"],
  ["Dark UI accent", "#13D18A"],
  ["Navy", "#0F1E3A"],
  ["Dark background", "#0B151C"],
  ["Mint", "#D1F5E0"],
  ["Loss red", "#EF4444"],
  ["Warning", "#F59E0B"],
  ["Light text", "#F3F7F9"],
];
export const brandLogos = [
  ["Horizontal logo", "logo-horizontal-color", false],
  ["Horizontal with tagline", "logo-horizontal-color-tagline", false],
  ["Dark background logo", "logo-horizontal-inverse", true],
  ["Dark background with tagline", "logo-horizontal-inverse-tagline", true],
  ["Stacked logo", "logo-stacked-color", false],
  ["Stacked with tagline", "logo-stacked-color-tagline", false],
  ["Stacked dark background", "logo-stacked-inverse", true],
  ["Stacked dark with tagline", "logo-stacked-inverse-tagline", true],
  ["Monochrome horizontal", "logo-horizontal-mono", false],
  ["Monochrome horizontal with tagline", "logo-horizontal-mono-tagline", false],
  ["Monochrome stacked", "logo-stacked-mono", false],
  ["Monochrome stacked with tagline", "logo-stacked-mono-tagline", false],
];
export const brandMarks = [
  ["Colour mark", "mark-color", false],
  ["Inverse mark", "mark-inverse", true],
  ["Monochrome mark", "mark-mono", false],
  ["Micro mark", "mark-color-micro", false],
  ["Inverse micro mark", "mark-inverse-micro", true],
  ["Monochrome micro mark", "mark-mono-micro", false],
];
export const brandIcons = [
  ["Favicon (ICO)", "/favicon.ico"],
  ["Favicon (SVG)", "/favicon.svg"],
  ...[16, 32, 48, 64, 96, 128, 256].map((n) => [
    `Favicon ${n} px`,
    `/icons/favicon-${n}.png`,
  ]),
  ["Apple touch icon (180 px)", "/apple-touch-icon.png"],
  ...[192, 512, 1024].map((n) => [`App icon ${n} px`, `/icons/app-${n}.png`]),
  ...[192, 512].map((n) => [
    `Maskable icon ${n} px`,
    `/icons/maskable-${n}.png`,
  ]),
  ["Social preview PNG", "/icons/social-preview.png"],
  ["Social preview SVG", "/icons/brand/social-preview.svg"],
];
