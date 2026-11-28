// Turns the site's pictures into compressed WebP files and points the code at them. Resizes, never crops.
// Leaves public/brand/ (the logo) and files that are already WebP, SVG, GIF or icons alone.
//   npm run images                       every picture in public/
//   npm run images -- public/photos/team.png --width 1600       only these, at most this wide (2000 by default)
import { existsSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from "node:fs"
import { extname, join, relative } from "node:path"
import sharp from "sharp"

const args = process.argv.slice(2)
const widthAt = args.indexOf("--width")
const maxWidth = widthAt >= 0 ? Number(args[widthAt + 1]) : 2000
const given = args.filter((arg, index) => !arg.startsWith("--") && index !== widthAt + 1)
const CONVERT = new Set([".png", ".jpg", ".jpeg", ".avif", ".tif", ".tiff", ".bmp"])

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : [path]
  })

const pictures = (given.length ? given : existsSync("public") ? walk("public") : []).filter(
  (path) => CONVERT.has(extname(path).toLowerCase()) && !relative("public", path).startsWith("brand"),
)
const code = existsSync("src") ? walk("src").filter((path) => /\.(tsx?|jsx?|css|mdx?|json)$/.test(path)) : []

let before = 0
let after = 0
for (const path of pictures) {
  const target = path.slice(0, -extname(path).length) + ".webp"
  const input = readFileSync(path)
  const { width = maxWidth } = await sharp(input).metadata()
  const output = await sharp(input)
    .rotate()
    .resize({ width: Math.min(width, maxWidth), withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer()
  writeFileSync(target, output)
  unlinkSync(path)
  before += input.length
  after += output.length
  // The code names it by its path from the site's root or by its file name: either way it now ends in .webp.
  const from = `/${relative("public", path).split("\\").join("/")}`
  const to = `/${relative("public", target).split("\\").join("/")}`
  const name = from.split("/").pop()
  const named = new RegExp(`(^|[/'"\`(])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=[?#'"\`)\s]|$)`, "g")
  for (const file of code) {
    const text = readFileSync(file, "utf8")
    const next = text.replace(named, `$1${to.split("/").pop()}`)
    if (next !== text) writeFileSync(file, next)
  }
  console.log(`${from} → ${to}  ${Math.round(input.length / 1024)} KB → ${Math.round(output.length / 1024)} KB`)
}
console.log(
  pictures.length
    ? `${pictures.length} pictures: ${(before / 1048576).toFixed(2)} MB → ${(after / 1048576).toFixed(2)} MB`
    : "No pictures to convert.",
)
