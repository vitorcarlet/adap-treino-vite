import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Pagination } from 'swiper/modules'
import type { Swiper as SwiperType } from 'swiper'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import toAssetUrl from '@/utils/toAssetUrl'
import { Button } from '@/components/ui/button'

interface Attachment {
  id: number | string
  filePath: string
  fileName: string
  fileType: string
  fileSize?: number
}

interface DocumentAttachmentViewerProps {
  attachments: Attachment[]
  documentTitle?: string
  isOpen: boolean
  onClose: () => void
}

export function DocumentAttachmentViewer({
  attachments,
  documentTitle = 'Documento',
  isOpen,
  onClose,
}: DocumentAttachmentViewerProps) {
  const swiperRef = useRef<SwiperType | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'auto'
    }

    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [isOpen])

  if (!isOpen || attachments.length === 0) {
    return null
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl rounded-lg bg-white dark:bg-gray-900"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-3 top-3 rounded-lg p-1 hover:bg-gray-100 dark:hover:bg-gray-800 z-10"
          aria-label="Fechar"
        >
          <X size={24} className="text-gray-600 dark:text-gray-300" />
        </button>

        <div className="flex flex-col gap-3 p-6">
          <div>
            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">Documento</p>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{documentTitle}</p>
          </div>

          <div className="relative flex items-center justify-center bg-gray-50 p-4 dark:bg-gray-800 rounded-lg group min-h-96">
            {attachments.length > 1 ? (
              <Swiper
                ref={swiperRef}
                modules={[Navigation, Pagination]}
                navigation
                pagination={{ clickable: true }}
                className="w-full h-full"
                onSwiper={(swiper) => {
                  swiperRef.current = swiper
                }}
                onSlideChange={(swiper) => {
                  setActiveIndex(swiper.activeIndex)
                }}
                spaceBetween={0}
              >
                {attachments.map((attachment) => (
                  <SwiperSlide key={attachment.id} className="flex items-center justify-center">
                    <img
                      src={toAssetUrl(attachment.filePath || '')}
                      alt={attachment.fileName}
                      className="max-h-96 w-auto rounded-lg"
                      loading="lazy"
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <img
                src={toAssetUrl(attachments[0].filePath || '')}
                alt={attachments[0].fileName}
                className="max-h-96 w-auto rounded-lg"
              />
            )}

            {attachments.length > 1 && (
              <div className="absolute bottom-4 flex gap-1 rounded-full bg-black/50 px-3 py-1">
                <span className="text-xs text-white">
                  {activeIndex + 1} de {attachments.length}
                </span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Arquivo</p>
              <p className="text-sm text-gray-900 dark:text-gray-100 truncate">
                {attachments[activeIndex]?.fileName}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <a
              href={toAssetUrl(attachments[activeIndex]?.filePath || '')}
              target="_blank"
              rel="noreferrer"
              className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Abrir em nova aba
            </a>
            <Button onClick={onClose} variant="outline" className="flex-1">
              Fechar
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
