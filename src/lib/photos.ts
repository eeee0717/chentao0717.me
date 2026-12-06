import { blurhashToCssGradient } from './blurhash'

export interface PhotoItem {
  id: string
  src: string
  ratio: number
  dateStr?: string
  placeholderBg?: string
}

interface PhotoMeta {
  ratio?: number
  blurhash?: string
}

const imageModules = import.meta.glob('/photos/*.{jpg,jpeg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const metaModules = import.meta.glob('/photos/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, PhotoMeta>

function parsePhotoDate(filename: string): string | undefined {
  const match = filename.match(/^(\d{4})(\d{2})(\d{2})_/)
  if (!match)
    return undefined
  return `${match[1]}-${match[2]}-${match[3]}`
}

export function getPhotos(): PhotoItem[] {
  return Object.entries(imageModules)
    .map(([path, src]) => {
      const id = path.split('/').pop() ?? path
      const baseName = id.replace(/\.(jpg|jpeg|png|webp)$/i, '')
      const meta = metaModules[`/photos/${baseName}.json`]

      return {
        id,
        src,
        ratio: typeof meta?.ratio === 'number' && meta.ratio > 0 ? meta.ratio : 1,
        dateStr: parsePhotoDate(id),
        placeholderBg: blurhashToCssGradient(meta?.blurhash),
      }
    })
    .sort((a, b) => b.id.localeCompare(a.id))
}
