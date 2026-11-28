// Checks the running site the way a visitor sees it: scrolls the whole page, then reports text that is hard to read,
// text that never became visible, things that don't fit their card, script errors, heavy pictures, and a page that did not get its styles.
// Screenshots (after the scroll) go to ./verify/.
//   npm run build && npm run start      (in another shell)
//   node scripts/check-page.mjs [url] [path …]       default http://127.0.0.1:3000/ and /
import { existsSync, mkdirSync } from "node:fs"

// The machine's own copy first (/opt/brainer), then one installed with the app.
let chromium
for (const from of ["/opt/brainer/node_modules/playwright-core/index.mjs", "playwright-core", "playwright"]) {
  if (from.startsWith("/") && !existsSync(from)) continue
  try {
    ;({ chromium } = await import(from))
    break
  } catch {}
}
if (!chromium) {
  console.log("No browser library found: run `npm i -D playwright-core` once, then run this again.")
  process.exit(1)
}

const [base = "http://127.0.0.1:3000", ...paths] = process.argv.slice(2)
const pages = paths.length ? paths : ["/"]
mkdirSync("verify", { recursive: true })

// On the agent's machine the browser is /usr/bin/chromium; elsewhere Playwright finds its own.
const browser = await chromium.launch({
  args: ["--no-sandbox"],
  ...(existsSync("/usr/bin/chromium") ? { executablePath: "/usr/bin/chromium" } : {}),
})
let problems = 0

for (const [name, width, height] of [["desktop", 1440, 900], ["laptop", 1280, 720], ["phone", 390, 844]]) {
  for (const path of pages) {
    const page = await browser.newPage({ viewport: { width, height } })
    // A script error can stop the page's motion while it still looks right in a screenshot.
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))
    // The dev server's live-reload socket isn't the page's own error.
    page.on("console", (message) => message.type() === "error" && !message.text().includes("/_next/hmr") && errors.push(message.text()))
    await page.goto(new URL(path, base).href, { waitUntil: "networkidle" })
    await page.evaluate(() => document.fonts.ready)
    // Remembers the most visible each piece of text got, so a scene that fades it out on purpose is not reported.
    const sample = () =>
      page.evaluate(() => {
        const seen = (window.__seenOpacity ??= new WeakMap())
        const own = new Map()
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        for (let t = walker.nextNode(); t; t = walker.nextNode()) {
          if (t.textContent.trim() && t.parentElement) own.set(t.parentElement, 1)
        }
        const cache = new Map()
        const effective = (el) => {
          if (!el) return 1
          if (!cache.has(el)) cache.set(el, Number(getComputedStyle(el).opacity) * effective(el.parentElement))
          return cache.get(el)
        }
        for (const el of own.keys()) seen.set(el, Math.max(seen.get(el) ?? 0, effective(el)))
      })
    // Scroll in steps so scroll-driven scenes run.
    const total = await page.evaluate(() => document.documentElement.scrollHeight)
    await sample()
    for (let y = 0; y < total; y += Math.round(height * 0.6)) {
      await page.evaluate((top) => window.scrollTo(0, top), y)
      await page.waitForTimeout(250)
      await sample()
    }
    await page.waitForTimeout(600)

    const found = await page.evaluate(() => {
      // Any CSS colour (rgb, oklch, hex…) as rgba, read back from a one-pixel canvas.
      const paint = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
      const parse = (css) => {
        if (!css || css === "transparent") return null
        paint.clearRect(0, 0, 1, 1)
        paint.fillStyle = "rgba(0,0,0,0)"
        paint.fillStyle = css
        paint.fillRect(0, 0, 1, 1)
        const [r, g, b, a] = paint.getImageData(0, 0, 1, 1).data
        return { r, g, b, a: a / 255 }
      }
      const lum = ({ r, g, b }) => {
        const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
      }
      const over = (top, under) => ({
        r: top.r * top.a + under.r * (1 - top.a),
        g: top.g * top.a + under.g * (1 - top.a),
        b: top.b * top.a + under.b * (1 - top.a),
        a: 1,
      })
      // The colour behind an element: the nearest ancestors' backgrounds, stacked. Null where an image or gradient is.
      const behind = (el) => {
        const layers = []
        for (let node = el; node; node = node.parentElement) {
          const style = getComputedStyle(node)
          if (style.backgroundImage !== "none") return null
          const bg = parse(style.backgroundColor)
          if (bg && bg.a > 0) {
            layers.push(bg)
            if (bg.a >= 1) break
          }
        }
        let out = { r: 255, g: 255, b: 255, a: 1 }
        for (const layer of layers.reverse()) out = over(layer, out)
        return out
      }
      const label = (el) =>
        `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${[...el.classList].slice(0, 2).map((c) => `.${c}`).join("")}`
      const low = []
      const hidden = []
      const seen = new Set()
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      for (let t = walker.nextNode(); t; t = walker.nextNode()) {
        const text = t.textContent.trim()
        const el = t.parentElement
        if (!text || !el || seen.has(el) || ["SCRIPT", "STYLE", "NOSCRIPT"].includes(el.tagName)) continue
        seen.add(el)
        const style = getComputedStyle(el)
        const box = el.getBoundingClientRect()
        if (style.display === "none" || box.width === 0 || box.height === 0) continue
        // Hidden on purpose (a closed menu, decorative words): not a reader's problem.
        if (style.visibility === "hidden" || el.closest("[aria-hidden='true'],[inert],.sr-only")) continue
        let opacity = 1
        for (let n = el; n; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity)
        // Text that was readable earlier in the scroll and was faded out by a scene is the design working.
        if (opacity < 0.15 && (window.__seenOpacity?.get(el) ?? 0) >= 0.15) continue
        if (opacity < 0.15) {
          hidden.push(`${label(el)} "${text.slice(0, 40)}" (opacity ${opacity.toFixed(2)})`)
          continue
        }
        const fg = parse(style.color)
        const bg = behind(el)
        if (!fg || !bg) continue
        const ink = over({ ...fg, a: fg.a * opacity }, bg)
        const [hi, lo] = [lum(ink), lum(bg)].sort((a, b) => b - a)
        const ratio = (hi + 0.05) / (lo + 0.05)
        const size = parseFloat(style.fontSize)
        const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700)
        if (ratio < (large ? 3 : 4.5)) low.push(`${label(el)} "${text.slice(0, 40)}" ${ratio.toFixed(2)}:1 at ${Math.round(size)}px`)
      }
      // Text and buttons that hang out of the card they sit in (copy longer than a fixed-size box holds).
      const spills = []
      for (const el of document.querySelectorAll("h1,h2,h3,h4,p,li,a,button,label")) {
        const box = el.getBoundingClientRect()
        const style = getComputedStyle(el)
        if (box.width === 0 || box.height === 0 || style.position === "fixed" || el.closest("[aria-hidden='true'],.sr-only")) continue
        let card = el.parentElement
        for (let depth = 0; card && card !== document.body && depth < 6; depth++, card = card.parentElement) {
          const cs = getComputedStyle(card)
          if (/(auto|scroll)/.test(cs.overflowX + cs.overflowY)) break
          const filled = (parse(cs.backgroundColor)?.a ?? 0) > 0 || cs.backgroundImage !== "none"
          if (filled && parseFloat(cs.borderTopLeftRadius) > 0) break
        }
        if (!card || card === document.body) continue
        const edge = card.getBoundingClientRect()
        // Wholly outside is a slide waiting off-screen in a scene, not text that spills.
        if (box.left >= edge.right || box.right <= edge.left) continue
        // Up and down only: copy that is too long pushes out of the bottom; sideways is how carousels and tracks work.
        const out = Math.max(box.bottom - edge.bottom, edge.top - box.top)
        if (out > 4) {
          const clipped = getComputedStyle(card).overflow !== "visible"
          spills.push(`${label(el)} "${el.textContent.trim().slice(0, 30)}" ${clipped ? "is cut off by" : "spills"} ${Math.round(out)}px ${clipped ? "" : "out of "}${label(card)}`)
        }
      }
      const bodyFont = getComputedStyle(document.body).fontFamily
      const unstyled = document.styleSheets.length === 0 || /^(times|"times new roman"|serif)/i.test(bodyFont)
      // Pictures that keep the page heavy: not WebP (the logo aside), or large once downloaded.
      const heavy = []
      for (const entry of performance.getEntriesByType("resource")) {
        if (entry.initiatorType !== "img" && !/\.(png|jpe?g|webp|avif|gif|tiff?|bmp)(\?|$)/i.test(entry.name)) continue
        const url = new URL(entry.name)
        if (url.origin !== location.origin || /\/brand\/|\.svg|\.ico|^data:|\/_next\/image/.test(url.pathname)) continue
        const kb = Math.round((entry.encodedBodySize || entry.transferSize || 0) / 1024)
        if (!/\.webp$/i.test(url.pathname)) heavy.push(`${url.pathname} is not WebP (${kb} KB)`)
        else if (kb > 400) heavy.push(`${url.pathname} is ${kb} KB`)
      }
      return { low, hidden, spills, heavy, unstyled, bodyFont, overflow: document.documentElement.scrollWidth > innerWidth + 1 }
    })

    await page.screenshot({ path: `verify/${name}${path.replace(/\W+/g, "-")}.jpg`, fullPage: true, type: "jpeg", quality: 70 })
    await page.close()

    const here = `${name} ${path}`
    for (const line of [...new Set(errors)].slice(0, 10)) (problems++, console.log(`${here}: SCRIPT ERROR ${line.slice(0, 200)}`))
    if (found.unstyled) (problems++, console.log(`${here}: the page looks UNSTYLED (body font ${found.bodyFont}). Stop and fix the CSS first.`))
    if (found.overflow) (problems++, console.log(`${here}: the page scrolls sideways.`))
    for (const line of found.hidden.slice(0, 15)) (problems++, console.log(`${here}: NEVER VISIBLE while scrolling: ${line}`))
    for (const line of found.low.slice(0, 25)) (problems++, console.log(`${here}: LOW CONTRAST ${line}`))
    if (found.low.length > 25) console.log(`${here}: …and ${found.low.length - 25} more low-contrast items.`)
    for (const line of found.spills.slice(0, 15)) (problems++, console.log(`${here}: DOESN'T FIT ${line}`))
    if (name === "desktop") for (const line of found.heavy.slice(0, 15)) (problems++, console.log(`${here}: HEAVY PICTURE ${line} (npm run images)`))
  }
}
await browser.close()
console.log(problems === 0 ? "No problems found. Still look at verify/*.jpg: text over photos and gradients is not measured." : `${problems} things to look at. Fix what is really wrong; one run is enough.`)
process.exit(problems === 0 ? 0 : 1)
