// Audit responsive de toutes les pages de l'application avec Playwright.
//
// Usage (serveur lancé, par exemple `npm run build && npm start`) :
//   node scripts/audit-responsive.mjs
// Variables utiles :
//   AUDIT_URL=http://localhost:3000   adresse de l'application
//   AUDIT_EMAIL / AUDIT_PASSWORD      compte utilisé pour les pages connectées
//   AUDIT_OUT=./audit-responsive      dossier du rapport (JSON + Markdown + captures)
//   AUDIT_ONLY=/sales,/billing        ne tester que les pages qui commencent par ces chemins
//   CHROMIUM_PATH=/chemin/chromium    navigateur à utiliser si Playwright n'a pas le sien
//
// Pour chaque page et chaque largeur (téléphone, tablette, ordinateur), le script relève :
//   - les éléments qui dépassent la largeur de l'écran (défilement horizontal de la page) ;
//   - les textes coupés (débordement masqué, points de suspension, texte qui sort de son bloc) ;
//   - les boutons mal alignés (boutons voisins décalés en hauteur, libellé qui déborde) ;
//   - les tableaux non adaptés (plus larges que l'écran sans zone de défilement).

import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"

// require() trouve aussi un Playwright installé globalement (NODE_PATH)
const { chromium } = createRequire(import.meta.url)("playwright")

const BASE = process.env.AUDIT_URL || "http://localhost:3000"
const EMAIL = process.env.AUDIT_EMAIL || "admin@erp.com"
const PASSWORD = process.env.AUDIT_PASSWORD || "password123"
const OUT = path.resolve(process.env.AUDIT_OUT || "audit-responsive")
const ONLY = (process.env.AUDIT_ONLY || "").split(",").filter(Boolean)

const VIEWPORTS = [
  { name: "petit-telephone", width: 320, height: 640 },
  { name: "telephone", width: 360, height: 780 },
  { name: "iphone", width: 375, height: 812 },
  { name: "telephone-moderne", width: 390, height: 844 },
  { name: "grand-telephone", width: 430, height: 932 },
  { name: "tablette", width: 768, height: 1024 },
  { name: "tablette-large", width: 1024, height: 768 },
  { name: "ordinateur", width: 1280, height: 800 },
  { name: "grand-ecran", width: 1536, height: 864 },
]
// Liste réduite (AUDIT_QUICK=1) : une largeur par famille d'appareils
if (process.env.AUDIT_QUICK) VIEWPORTS.splice(0, VIEWPORTS.length, ...VIEWPORTS.filter(v => [320, 768, 1280].includes(v.width)))

// Pages publiques : testées sans session
const PUBLIC = ["/about", "/careers", "/documentation", "/login", "/partners", "/privacy", "/register"]

function listRoutes() {
  const root = path.resolve("src/app")
  const routes = []
  const walk = dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (entry.name === "page.tsx") {
        const rel = path.relative(root, path.dirname(full)).split(path.sep).filter(s => !s.startsWith("("))
        routes.push("/" + rel.join("/"))
      }
    }
  }
  walk(root)
  return routes.map(r => (r === "/" ? "/" : r.replace(/\/$/, ""))).sort()
}

// Mesures faites dans la page
function inspect() {
  const vw = document.documentElement.clientWidth
  const issues = []
  const describe = el => {
    let s = el.tagName.toLowerCase()
    if (el.id) s += "#" + el.id
    const cls = (el.getAttribute("class") || "").split(/\s+/).filter(Boolean).slice(0, 4)
    if (cls.length) s += "." + cls.join(".")
    const text = (el.innerText || el.value || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 60)
    return text ? `${s} « ${text} »` : s
  }
  const visible = el => {
    const st = getComputedStyle(el)
    if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) === 0) return false
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0
  }
  // Un ancêtre qui défile ou coupe horizontalement : le débordement est voulu (tableau défilant, carrousel)
  // La zone principale (<main>) et ses parents ne comptent pas : s'ils défilent ou coupent, c'est la page qui déborde.
  const mainEl = document.querySelector("main")
  const clippedByAncestor = el => {
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      if (a === mainEl || a.contains(mainEl)) return null
      const ox = getComputedStyle(a).overflowX
      if (ox === "auto" || ox === "scroll" || ox === "hidden" || ox === "clip") return a
    }
    return null
  }
  // Ignore les éléments hors écran voulus (menu mobile fermé, éléments sr-only, impression)
  const ignored = el => {
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      const st = getComputedStyle(a)
      if (st.position === "fixed" && a.getBoundingClientRect().right <= 0) return true
      if (st.transform !== "none" && a.getBoundingClientRect().right <= 1) return true
      if (a.classList?.contains("sr-only")) return true
    }
    return false
  }

  const all = [...document.body.querySelectorAll("*")].filter(el => !["SCRIPT", "STYLE", "NOSCRIPT", "svg", "path"].includes(el.tagName))

  // 1. Page plus large que l'écran
  const docOverflow = document.documentElement.scrollWidth - vw
  if (docOverflow > 1) issues.push({ type: "page-trop-large", detail: `La page défile horizontalement de ${docOverflow}px` })
  if (mainEl && mainEl.scrollWidth - mainEl.clientWidth > 1) issues.push({ type: "page-trop-large", detail: `La zone principale défile horizontalement de ${mainEl.scrollWidth - mainEl.clientWidth}px` })

  // 2. Éléments qui sortent de l'écran (on ne garde que le plus haut de chaque branche)
  const over = new Set()
  for (const el of all) {
    if (el.closest("svg") || !visible(el) || ignored(el)) continue
    const r = el.getBoundingClientRect()
    if ((r.right > vw + 1 || r.left < -1) && !clippedByAncestor(el)) over.add(el)
  }
  for (const el of over) {
    if (el.parentElement && over.has(el.parentElement)) continue
    const r = el.getBoundingClientRect()
    issues.push({ type: "depasse-ecran", detail: `${describe(el)} : ${Math.round(r.left)}→${Math.round(r.right)}px pour ${vw}px` })
  }

  // 3. Textes coupés
  for (const el of all) {
    if (el.closest("svg") || !visible(el) || ignored(el)) continue
    const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 0)
    if (!hasText && !["INPUT", "SELECT", "TEXTAREA"].includes(el.tagName)) continue
    const st = getComputedStyle(el)
    if (["INPUT", "TEXTAREA"].includes(el.tagName)) continue
    if (el.tagName === "SELECT") {
      // libellé de l'option choisie plus large que le champ
      const opt = el.options[el.selectedIndex]
      if (opt && el.clientWidth < 80 && opt.text.length > 6) issues.push({ type: "texte-coupe", detail: `${describe(el)} : liste trop étroite (${el.clientWidth}px)` })
      continue
    }
    const overflowX = el.scrollWidth - el.clientWidth
    const clips = st.overflowX !== "visible" || st.textOverflow === "ellipsis"
    if (overflowX > 1 && clips && st.overflowX !== "auto" && st.overflowX !== "scroll") {
      issues.push({ type: "texte-coupe", detail: `${describe(el)} : ${overflowX}px masqués${st.textOverflow === "ellipsis" ? " (…)" : ""}` })
    } else if (st.webkitLineClamp && st.webkitLineClamp !== "none" && el.scrollHeight - el.clientHeight > 2) {
      issues.push({ type: "texte-coupe", detail: `${describe(el)} : texte limité à ${st.webkitLineClamp} lignes` })
    } else if (overflowX > 2 && st.overflowX === "visible" && st.whiteSpace !== "nowrap" && el.clientWidth > 0 && !clippedByAncestor(el)) {
      issues.push({ type: "texte-deborde", detail: `${describe(el)} : sort de son bloc de ${overflowX}px` })
    }
  }

  // 4. Boutons : libellé qui déborde, et boutons voisins décalés
  const buttons = all.filter(el => visible(el) && (el.tagName === "BUTTON" || el.getAttribute("role") === "button" || (el.tagName === "A" && /\b(rounded|btn|px-\d)/.test(el.className) && /\bpy-/.test(el.className))))
  for (const b of buttons) {
    if (ignored(b)) continue
    if (b.scrollWidth - b.clientWidth > 1) issues.push({ type: "bouton-coupe", detail: `${describe(b)} : libellé plus large que le bouton` })
    const bs = getComputedStyle(b)
    const lh = parseFloat(bs.lineHeight) || parseFloat(bs.fontSize) * 1.25
    const r = b.getBoundingClientRect()
    // nombre de lignes occupées par le texte du bouton (les icônes et avatars ne comptent pas)
    const textLines = new Set()
    const walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT)
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent.trim()) continue
      const rg = document.createRange()
      rg.selectNodeContents(n)
      for (const cr of rg.getClientRects()) textLines.add(Math.round(cr.top / (lh * 0.8)))
    }
    // libellé d'une seule ligne (pas une carte cliquable) passé à la ligne
    const label = (b.innerText || "").trim()
    // (les boutons pleine largeur, comme les questions d'une FAQ, peuvent passer à la ligne)
    if (label.length > 0 && !label.includes("\n") && b.getBoundingClientRect().width < b.parentElement.clientWidth - 1 && !getComputedStyle(b).flexDirection.startsWith("column") && textLines.size > 1) issues.push({ type: "bouton-sur-plusieurs-lignes", detail: `${describe(b)} : libellé sur ${textLines.size} lignes` })
  }
  const groups = new Map()
  for (const b of buttons) {
    if (ignored(b) || b.closest("table")) continue
    const parent = b.parentElement
    if (!parent) continue
    if (!groups.has(parent)) groups.set(parent, [])
    groups.get(parent).push(b)
  }
  for (const [parent, list] of groups) {
    if (list.length < 2) continue
    const st = getComputedStyle(parent)
    if (!st.display.includes("flex") || st.flexDirection.startsWith("column")) continue
    // boutons sur une même ligne (chevauchement vertical) mais centres décalés
    const rects = list.map(b => b.getBoundingClientRect())
    for (let i = 1; i < rects.length; i++) {
      const a = rects[i - 1], b = rects[i]
      const sameRow = a.top < b.bottom && b.top < a.bottom
      const dc = Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2)
      if (sameRow && dc > 3) issues.push({ type: "boutons-decales", detail: `${describe(list[i - 1])} / ${describe(list[i])} : décalage de ${Math.round(dc)}px` })
      if (sameRow && Math.abs(a.height - b.height) > 6) issues.push({ type: "boutons-hauteurs", detail: `${describe(list[i - 1])} (${Math.round(a.height)}px) / ${describe(list[i])} (${Math.round(b.height)}px)` })
    }
  }

  // 5. Zones tactiles : sur écran tactile (< 1024 px), 44 px de haut au minimum pour les commandes
  if (vw < 1024) {
    const controls = all.filter(el => visible(el) && !ignored(el) && (
      ["BUTTON", "SELECT", "TEXTAREA"].includes(el.tagName) ||
      (el.tagName === "INPUT" && !["hidden", "checkbox", "radio"].includes(el.type)) ||
      el.getAttribute("role") === "button" || el.getAttribute("role") === "menuitem" ||
      (el.tagName === "A" && /\brounded/.test(el.className) && /\bp[xy]?-[\d[]/.test(el.className))
    ))
    for (const c of controls) {
      const r = c.getBoundingClientRect()
      if (r.height < 43.5) issues.push({ type: "zone-tactile", detail: `${describe(c)} : ${Math.round(r.width)}×${Math.round(r.height)}px` })
    }
  }

  // 6. Balise viewport et zones de sécurité (encoche iPhone)
  const meta = document.querySelector('meta[name="viewport"]')?.getAttribute("content") || ""
  if (!/width=device-width/.test(meta)) issues.push({ type: "viewport", detail: `balise viewport absente ou incomplète : « ${meta} »` })
  else if (!/viewport-fit=cover/.test(meta)) issues.push({ type: "viewport", detail: "viewport-fit=cover absent : zones de sécurité iOS non gérées" })
  if (/user-scalable=no|maximum-scale=1(\.0)?\b/.test(meta)) issues.push({ type: "viewport", detail: "le zoom est bloqué (accessibilité)" })

  // 7. Tableaux
  for (const t of document.querySelectorAll("table")) {
    if (!visible(t) || ignored(t)) continue
    const r = t.getBoundingClientRect()
    const scroller = clippedByAncestor(t)
    if (r.right > vw + 1 && !scroller) issues.push({ type: "tableau-deborde", detail: `${describe(t)} : ${Math.round(r.width)}px pour ${vw}px, sans défilement` })
    if (scroller && getComputedStyle(scroller).overflowX === "hidden" && t.scrollWidth > scroller.clientWidth + 1) issues.push({ type: "tableau-coupe", detail: `${describe(t)} : colonnes masquées (${t.scrollWidth}px dans ${scroller.clientWidth}px)` })
    // tableau affiché en fiches (en-tête masqué) qui reste plus large que son cadre
    const stackedView = t.tHead && getComputedStyle(t.tHead).display === "none"
    if (scroller && stackedView && t.scrollWidth > scroller.clientWidth + 1) issues.push({ type: "fiche-deborde", detail: `${describe(t)} : fiches de ${t.scrollWidth}px dans ${scroller.clientWidth}px` })
    if (scroller && !stackedView && scroller.scrollWidth > scroller.clientWidth * 1.6 && vw < 640) issues.push({ type: "tableau-defilant", detail: `${describe(t)} : ${t.scrollWidth}px, seul ${Math.round(scroller.clientWidth / t.scrollWidth * 100)}% visible sans défiler` })
    // cellules écrasées : texte coupé mot à mot
    for (const cell of t.querySelectorAll("th, td")) {
      const text = (cell.innerText || "").trim()
      const cr = cell.getBoundingClientRect()
      // texte court passé à la ligne dans une colonne étroite
      const range = document.createRange()
      range.selectNodeContents(cell)
      const lines = new Set([...range.getClientRects()].map(r => Math.round(r.top))).size
      const hidden = [...cell.querySelectorAll(".sr-only")].map(e => e.textContent.trim()).join(" ")
      if (hidden && hidden.toLowerCase() === text.toLowerCase()) continue
      if (text.length > 3 && !text.includes(" ") && cr.width > 0 && cr.width < 64 && lines > 1) {
        issues.push({ type: "tableau-ecrase", detail: `${describe(t)} : colonne « ${text.slice(0, 30)} » de ${Math.round(cr.width)}px` })
        break
      }
    }
  }
  return issues
}

async function main() {
  fs.mkdirSync(path.join(OUT, "captures"), { recursive: true })
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
  const ctx = await browser.newContext()
  const page = await ctx.newPage()

  // Connexion
  await page.goto(BASE + "/login")
  await page.fill('input[name="email"]', EMAIL)
  await page.fill('input[name="password"]', PASSWORD)
  await Promise.all([page.waitForURL(u => !u.pathname.startsWith("/login"), { timeout: 20000 }), page.click('button[type="submit"]')])

  // Résolution des pages dynamiques : premier lien trouvé sur la page liste
  let routes = listRoutes()
  if (ONLY.length) routes = routes.filter(r => ONLY.some(o => r.startsWith(o)))
  const ids = {}
  const resolved = []
  for (const r of routes) {
    if (!r.includes("[id]")) { resolved.push(r); continue }
    const base = r.slice(0, r.indexOf("/[id]"))
    if (!(base in ids)) {
      await page.goto(BASE + base, { waitUntil: "networkidle" }).catch(() => {})
      const hrefs = await page.$$eval("a[href]", as => as.map(a => a.getAttribute("href")))
      const re = new RegExp("^" + base.replace(/\//g, "\\/") + "\\/([^/?#]+)$")
      const match = hrefs.map(h => h && h.match(re)).find(m => m && m[1] !== "new")
      ids[base] = match ? match[1] : null
    }
    if (ids[base]) resolved.push(r.replace("[id]", ids[base]))
    else console.warn("Aucune donnée pour", r)
  }

  const report = []
  for (const route of resolved) {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      const res = await page.goto(BASE + route, { waitUntil: "networkidle" }).catch(e => ({ error: e.message }))
      await page.waitForTimeout(300)
      const finalPath = new URL(page.url()).pathname
      const issues = await page.evaluate(inspect)
      const file = `${route.replace(/\//g, "_").replace(/^_/, "") || "accueil"}-${vp.name}.png`.replace(/[^a-zA-Z0-9_.-]/g, "-")
      if (issues.length) await page.screenshot({ path: path.join(OUT, "captures", file), fullPage: true })
      report.push({ route, viewport: vp.name, width: vp.width, status: res?.status?.() ?? null, finalPath, issues, capture: issues.length ? file : null })
      process.stdout.write(`${issues.length ? "✗" : "✓"} ${route} @${vp.width} ${issues.length ? `(${issues.length})` : ""}\n`)
    }
  }

  // Pages publiques sans session
  const anon = await browser.newContext()
  const p2 = await anon.newPage()
  for (const route of PUBLIC.concat(["/"]).filter(r => !ONLY.length || ONLY.some(o => r.startsWith(o)))) {
    for (const vp of VIEWPORTS) {
      await p2.setViewportSize({ width: vp.width, height: vp.height })
      await p2.goto(BASE + route, { waitUntil: "networkidle" }).catch(() => {})
      await p2.waitForTimeout(300)
      const issues = await p2.evaluate(inspect)
      const file = `public-${route.replace(/\//g, "_").replace(/^_/, "") || "accueil"}-${vp.name}.png`
      if (issues.length) await p2.screenshot({ path: path.join(OUT, "captures", file), fullPage: true })
      report.push({ route: route + " (visiteur)", viewport: vp.name, width: vp.width, finalPath: new URL(p2.url()).pathname, issues, capture: issues.length ? file : null })
      process.stdout.write(`${issues.length ? "✗" : "✓"} ${route} (visiteur) @${vp.width}\n`)
    }
  }
  await browser.close()

  fs.writeFileSync(path.join(OUT, "rapport.json"), JSON.stringify(report, null, 2))

  // Rapport Markdown
  const withIssues = report.filter(r => r.issues.length)
  const byType = {}
  for (const r of withIssues) for (const i of r.issues) byType[i.type] = (byType[i.type] || 0) + 1
  let md = `# Audit responsive\n\n${new Date().toLocaleString("fr-FR")} · ${report.length} écrans testés (${resolved.length + PUBLIC.length + 1} pages × ${VIEWPORTS.map(v => v.width + "px").join(", ")})\n\n`
  md += `**${withIssues.length} écrans avec au moins un problème.**\n\n| Type | Nombre |\n|---|---|\n`
  for (const [t, n] of Object.entries(byType).sort((a, b) => b[1] - a[1])) md += `| ${t} | ${n} |\n`
  md += "\n"
  for (const r of withIssues) {
    md += `## ${r.route} · ${r.viewport} (${r.width}px)\n\n`
    for (const i of r.issues) md += `- **${i.type}** : ${i.detail}\n`
    md += "\n"
  }
  fs.writeFileSync(path.join(OUT, "rapport.md"), md)
  console.log(`\n${withIssues.length}/${report.length} écrans avec problèmes. Rapport : ${path.join(OUT, "rapport.md")}`)
}

main().catch(e => { console.error(e); process.exit(1) })
