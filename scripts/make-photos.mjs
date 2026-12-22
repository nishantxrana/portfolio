#!/usr/bin/env node
// Builds the two crops of every photograph listed in content/photos.json:
//   npm run photos            all photos that don't have files yet
//   npm run photos -- <id>…   rebuild these photos
// Writes to public/photos/, ready to serve (nothing is resized when a visitor arrives):
//   <id>-tall-{600,900,1200}.avif  the picture beside the text (3:5)
//   <id>-wide-{480,800,1200}.avif  the picture inside the text, on phones (4:3)
//   <id>-tall.jpg, <id>-wide.jpg   for browsers without AVIF, and for the share images
// Widths must match PHOTO_WIDTHS in lib/photos.ts.
// `crop.trim` cuts [left, top, right, bottom] fractions (print borders and printed captions);
// `crop.x` / `crop.y` (0–1) choose which part the tall and the wide crop keep. Uses sharp, which ships with Next.js.
import { existsSync } from 'node:fs'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = new URL('../', import.meta.url)
const photos = JSON.parse(await readFile(new URL('content/photos.json', root), 'utf8'))
const out = (file) => fileURLToPath(new URL(`public/photos/${file}`, root))
const headers = { 'user-agent': 'portfolio-photos/1.0' }

/** `commons:<file name>` resolves to a 3840px rendition on Wikimedia Commons; anything else is a direct URL. */
async function original(download) {
  let url = download
  if (download.startsWith('commons:')) {
    const q = new URLSearchParams({
      action: 'query',
      format: 'json',
      prop: 'imageinfo',
      iiprop: 'url',
      iiurlwidth: '3840',
      titles: `File:${download.slice(8)}`,
    })
    const res = await fetch(`https://commons.wikimedia.org/w/api.php?${q}`, { headers })
    url = Object.values((await res.json()).query.pages)[0].imageinfo[0].thumburl
  }
  const res = await fetch(url, { headers })
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}

const clamp = (v, max) => Math.max(0, Math.min(max, v))

async function make(id) {
  const { download, crop } = photos[id]
  const input = await original(download)
  const { width, height } = await sharp(input).metadata()
  const [l, t, r, b] = crop.trim
  const box = { x: width * l, y: height * t, w: width * (1 - l - r), h: height * (1 - t - b) }
  for (const [kind, w, h, widths] of [
    ['tall', 1200, 2000, [600, 900, 1200]],
    ['wide', 1200, 900, [480, 800, 1200]],
  ]) {
    const scale = Math.min(box.w / w, box.h / h)
    const cw = w * scale
    const ch = h * scale
    const cropped = await sharp(input)
      .extract({
        left: Math.round(box.x + clamp(box.w * crop.x - cw / 2, box.w - cw)),
        top: Math.round(box.y + (box.h - ch) * crop.y),
        width: Math.floor(cw),
        height: Math.floor(ch),
      })
      .resize(w, h)
      .png()
      .toBuffer()
    await Promise.all([
      sharp(cropped)
        .jpeg({ quality: 74, mozjpeg: true })
        .toFile(out(`${id}-${kind}.jpg`)),
      ...widths.map((width) =>
        sharp(cropped)
          .resize(width)
          .avif({ quality: 52, effort: 5 })
          .toFile(out(`${id}-${kind}-${width}.avif`)),
      ),
    ])
  }
  console.log(`made ${id}`)
}

await mkdir(new URL('public/photos/', root), { recursive: true })
const wanted = process.argv.slice(2)
for (const id of wanted) if (!photos[id]) throw new Error(`"${id}" is not in content/photos.json`)
const ids = wanted.length ? wanted : Object.keys(photos).filter((id) => !existsSync(out(`${id}-tall.jpg`)))
await Promise.all(ids.map(make))
