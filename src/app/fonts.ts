import localFont from "next/font/local"

// Geist Mono, la police à chasse fixe (numéros, codes) : même fichier que le paquet
// « geist », mais sans préchargement. Elle ne sert que sur quelques écrans : le
// navigateur la télécharge seulement là où elle s'affiche, au lieu de 70 Ko de plus
// au premier chargement de chaque page.
export const GeistMono = localFont({
  src: "../../node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  preload: false,
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
  weight: "100 900",
})
