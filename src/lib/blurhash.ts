import { decode as decodeBlurhash } from 'blurhash'

export function blurhashToCssGradient(hash?: string): string | undefined {
  if (!hash)
    return undefined

  try {
    const width = 4
    const height = 3
    const pixels = decodeBlurhash(hash, width, height)
    const rowColors: string[] = []

    for (let y = 0; y < height; y++) {
      let r = 0
      let g = 0
      let b = 0
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4
        r += pixels[idx]
        g += pixels[idx + 1]
        b += pixels[idx + 2]
      }
      rowColors.push(`rgb(${Math.round(r / width)}, ${Math.round(g / width)}, ${Math.round(b / width)})`)
    }

    return `linear-gradient(180deg, ${rowColors.join(', ')})`
  }
  catch {
    return undefined
  }
}
