export interface ImageCompressionOptions {
  maxWidth?: number
  maxHeight?: number
  quality?: number
  maxSizeMB?: number
}

const DEFAULT_OPTIONS: Required<ImageCompressionOptions> = {
  maxWidth: 1280,
  maxHeight: 1280,
  quality: 0.82,
  maxSizeMB: 0.6,
}

function shouldCompress(file: File, maxSizeMB: number) {
  if (!file.type.startsWith('image/')) return false
  return file.size > maxSizeMB * 1024 * 1024
}

function getOutputMimeType(file: File) {
  if (file.type === 'image/png') return 'image/png'
  if (file.type === 'image/webp') return 'image/webp'
  return 'image/jpeg'
}

function replaceExtension(filename: string, extension: string) {
  const idx = filename.lastIndexOf('.')
  if (idx === -1) return `${filename}.${extension}`
  return `${filename.slice(0, idx)}.${extension}`
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Nao foi possivel carregar a imagem'))
    }
    img.src = url
  })
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Nao foi possivel converter a imagem'))
          return
        }
        resolve(blob)
      },
      mimeType,
      quality
    )
  })
}

export async function compressImageForUpload(
  file: File,
  options: ImageCompressionOptions = {}
): Promise<File> {
  const { maxWidth, maxHeight, quality, maxSizeMB } = { ...DEFAULT_OPTIONS, ...options }

  if (!shouldCompress(file, maxSizeMB)) {
    return file
  }

  try {
    const image = await loadImage(file)
    const widthRatio = maxWidth / image.width
    const heightRatio = maxHeight / image.height
    const ratio = Math.min(1, widthRatio, heightRatio)

    const outputWidth = Math.max(1, Math.round(image.width * ratio))
    const outputHeight = Math.max(1, Math.round(image.height * ratio))

    const canvas = document.createElement('canvas')
    canvas.width = outputWidth
    canvas.height = outputHeight

    const context = canvas.getContext('2d')
    if (!context) {
      return file
    }

    context.drawImage(image, 0, 0, outputWidth, outputHeight)

    const mimeType = getOutputMimeType(file)
    const blob = await canvasToBlob(canvas, mimeType, quality)

    if (blob.size >= file.size) {
      return file
    }

    const extension = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg'

    return new File([blob], replaceExtension(file.name, extension), {
      type: mimeType,
      lastModified: Date.now(),
    })
  } catch {
    return file
  }
}
