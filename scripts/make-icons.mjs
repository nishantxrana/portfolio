#!/usr/bin/env node
// Regenerates the raster favicons from app/icon.svg (run after changing the logo):
//   node scripts/make-icons.mjs
// Writes app/favicon.ico (16/32/48, served at the stable /favicon.ico that Google falls back to)
// and app/icon1.png (192x192). Uses sharp, which ships with Next.js.
import { readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const svg = await readFile(new URL('../app/icon.svg', import.meta.url))
const png = (size) =>
  sharp(svg, { density: Math.ceil((72 * size) / 32) * 2 })
    .resize(size, size)
    .png()
    .toBuffer()

// ICO container holding PNG-encoded images (supported by every current browser and by Google).
const sizes = [16, 32, 48]
const images = await Promise.all(sizes.map(png))
const header = Buffer.alloc(6)
header.writeUInt16LE(0, 0) // reserved
header.writeUInt16LE(1, 2) // type: icon
header.writeUInt16LE(images.length, 4)
let offset = 6 + 16 * images.length
const entries = images.map((img, i) => {
  const e = Buffer.alloc(16)
  e.writeUInt8(sizes[i], 0) // width
  e.writeUInt8(sizes[i], 1) // height
  e.writeUInt8(0, 2) // palette
  e.writeUInt8(0, 3) // reserved
  e.writeUInt16LE(1, 4) // colour planes
  e.writeUInt16LE(32, 6) // bits per pixel
  e.writeUInt32LE(img.length, 8)
  e.writeUInt32LE(offset, 12)
  offset += img.length
  return e
})
await writeFile(new URL('../app/favicon.ico', import.meta.url), Buffer.concat([header, ...entries, ...images]))
await writeFile(new URL('../app/icon1.png', import.meta.url), await png(192))
console.log('wrote app/favicon.ico (16, 32, 48) and app/icon1.png (192)')
