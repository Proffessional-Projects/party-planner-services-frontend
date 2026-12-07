import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { FALLBACK_IMAGE_URL } from '@/module/listing/constants/listingCards'
import { getBulkPresignedDownloadUrls } from '@/module/media/services'
import type { PresignDownloadRequest } from '@/module/media/types'

interface ListingImageWithUrl extends PresignDownloadRequest {
  url: string
  alt?: string
  id?: string
}

interface ListingImageGalleryProps {
  images?: PresignDownloadRequest[]
  title: string
  currentImageIndex: number
  onImageIndexChange: (index: number) => void
  trigger: React.ReactNode
}

const ListingImageGallery = ({
  images,
  title,
  currentImageIndex,
  onImageIndexChange,
  trigger
}: ListingImageGalleryProps) => {
  const [internalIndex, setInternalIndex] = useState(currentImageIndex)
  const [imagesWithUrls, setImagesWithUrls] = useState<ListingImageWithUrl[]>(
    []
  )
  const currentImage = imagesWithUrls?.[internalIndex] ?? imagesWithUrls?.[0]

  const fetchImageUrls = useCallback(async () => {
    if (!images || images.length === 0) {
      setImagesWithUrls([])
      return
    }

    const presignedUrls = await getBulkPresignedDownloadUrls({
      fileNames: images.map((img) => img.fileName),
      folderName: images[0]?.folderName
    })

    const imagesWithUrlData: ListingImageWithUrl[] = images.map(
      (img, index) => ({
        ...img,
        url: presignedUrls[index]?.url || FALLBACK_IMAGE_URL,
        id: `${img.folderName}-${img.fileName}-${index}`
      })
    )

    setImagesWithUrls(imagesWithUrlData)
  }, [images])

  const handlePreviousImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (imagesWithUrls && imagesWithUrls.length > 0) {
      const newIndex =
        internalIndex === 0 ? imagesWithUrls.length - 1 : internalIndex - 1
      setInternalIndex(newIndex)
      onImageIndexChange(newIndex)
    }
  }

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (imagesWithUrls && imagesWithUrls.length > 0) {
      const newIndex =
        internalIndex === imagesWithUrls.length - 1 ? 0 : internalIndex + 1
      setInternalIndex(newIndex)
      onImageIndexChange(newIndex)
    }
  }

  const handleThumbnailClick = (index: number) => {
    setInternalIndex(index)
    onImageIndexChange(index)
  }

  useEffect(() => {
    setInternalIndex(currentImageIndex)
  }, [currentImageIndex])

  useEffect(() => {
    fetchImageUrls()
  }, [fetchImageUrls])

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        hideCloseIcon
        className="max-w-3xl border-none bg-transparent p-0"
      >
        <div className="relative">
          {/* Main Image */}
          <div className="relative">
            {currentImage ? (
              <img
                src={currentImage.url}
                alt={currentImage.alt ?? title}
                className="max-h-[70vh] w-full rounded-xl object-contain"
                onError={(event) => {
                  if (event.currentTarget.src !== FALLBACK_IMAGE_URL) {
                    event.currentTarget.src = FALLBACK_IMAGE_URL
                  }
                }}
              />
            ) : (
              <img
                src={FALLBACK_IMAGE_URL}
                alt={title}
                className="max-h-[70vh] w-full rounded-xl object-contain"
              />
            )}
            {(imagesWithUrls?.length ?? 0) > 1 && (
              <>
                {/* Navigation Arrows in Dialog */}
                <button
                  type="button"
                  className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow-lg transition hover:bg-white"
                  onClick={handlePreviousImage}
                  aria-label="Previous image"
                >
                  <ChevronLeft className="size-5 text-party-charcoal" />
                </button>
                <button
                  type="button"
                  className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow-lg transition hover:bg-white"
                  onClick={handleNextImage}
                  aria-label="Next image"
                >
                  <ChevronRight className="size-5 text-party-charcoal" />
                </button>
              </>
            )}
          </div>
          {/* Thumbnail Navigation Below Main Image */}
          {imagesWithUrls && imagesWithUrls.length > 0 && (
            <div className="scrollbar-hide flex gap-2 overflow-x-auto pt-4">
              {imagesWithUrls.map((image, index) => (
                <button
                  key={`${image.folderName}-${image.fileName}-${index}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleThumbnailClick(index)
                  }}
                  className={cn(
                    'relative flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all',
                    internalIndex === index
                      ? 'border-party-pink ring-party-pink/20 shadow-md ring-2'
                      : 'border-transparent opacity-70 hover:border-party-gray/30 hover:opacity-100'
                  )}
                  aria-label={`Go to image ${index + 1}`}
                >
                  <img
                    src={image.url}
                    alt={image.alt ?? `${title} - Image ${index + 1}`}
                    className="size-20 object-cover"
                    onError={(event) => {
                      if (event.currentTarget.src !== FALLBACK_IMAGE_URL) {
                        event.currentTarget.src = FALLBACK_IMAGE_URL
                      }
                    }}
                  />
                  {internalIndex === index && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                      <div className="bg-party-pink size-2 rounded-full" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ListingImageGallery
