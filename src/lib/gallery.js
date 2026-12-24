const fullModules = import.meta.glob('../assets/preweed-optimized/*.webp', {
  eager: true,
  import: 'default',
})

const thumbModules = import.meta.glob('../assets/preweed-thumbs/*.webp', {
  eager: true,
  import: 'default',
})

const selectedNumbers = new Set([2, 3, 4, 5, 7, 9, 10, 15, 16, 21, 22, 24, 29, 44])
const isSelected = (key) => selectedNumbers.has(Number(key.match(/(\d+)\.webp$/)?.[1]))

export const GALLERY_PHOTOS = Object.keys(fullModules).sort().filter(isSelected).map((key) => fullModules[key])
export const GALLERY_THUMBS = Object.keys(thumbModules).sort().filter(isSelected).map((key) => thumbModules[key])

