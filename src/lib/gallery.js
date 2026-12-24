const fullModules = import.meta.glob('../assets/preweed-optimized/*.webp', {
  eager: true,
  import: 'default',
})

const thumbModules = import.meta.glob('../assets/preweed-thumbs/*.webp', {
  eager: true,
  import: 'default',
})

export const GALLERY_PHOTOS = Object.keys(fullModules).sort().map((key) => fullModules[key])
export const GALLERY_THUMBS = Object.keys(thumbModules).sort().map((key) => thumbModules[key])

