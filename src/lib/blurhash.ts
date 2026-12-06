import { decode as decodeBlurhash } from 'blurhash'

function toHexChannel(value: number): string {
  return value.toString(16).padStart(2, '0')
}

export function blurhashToCssGradient(hash?: string): string | undefined {
  if (!hash)
    return undefined

  try {
    const width = 5
    const height = 5
    const pixels = decodeBlurhash(hash, width, height)
    const rects: string[] = []

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4
        const hex = `#${toHexChannel(pixels[idx])}${toHexChannel(pixels[idx + 1])}${toHexChannel(pixels[idx + 2])}`
        rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${hex}"/>`)
      }
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none"><filter id="b" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0.65" edgeMode="duplicate"/></filter><g filter="url(#b)">${rects.join('')}</g></svg>`
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
  }
  catch {
    return undefined
  }
}
