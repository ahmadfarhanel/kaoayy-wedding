const SELECTED = [3, 4, 5, 7, 9, 10, 15, 16, 21, 22, 24, 29, 44]
const pad = (value) => String(value).padStart(2, '0')
const fullPatterns = SELECTED.map((n) => `../assets/preweed-optimized/prewed-${pad(n)}.webp`)
const thumbPatterns = SELECTED.map((n) => `../assets/preweed-thumbs/prewed-${pad(n)}.webp`)

const fullModules = import.meta.glob(fullPatterns, { eager: true, import: 'default' })
const thumbModules = import.meta.glob(thumbPatterns, { eager: true, import: 'default' })

export const GALLERY_PHOTOS = SELECTED.map((n) => fullModules[`../assets/preweed-optimized/prewed-${pad(n)}.webp`]).filter(Boolean)
export const GALLERY_THUMBS = SELECTED.map((n) => thumbModules[`../assets/preweed-thumbs/prewed-${pad(n)}.webp`]).filter(Boolean)
