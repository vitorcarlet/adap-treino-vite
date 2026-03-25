const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333'

function toAssetUrl(path: string | undefined | null): string | undefined {
  if (!path) return undefined
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  return API_BASE_URL + path
}

export default toAssetUrl
