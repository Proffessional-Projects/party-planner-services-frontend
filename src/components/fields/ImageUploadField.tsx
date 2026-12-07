import React, { useState } from 'react'
import type { FieldErrors } from 'react-hook-form'
import { Upload, X } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'

interface ImageUploadFieldProps {
  name: string
  label: string
  files: File[]
  maxFiles?: number
  onFilesChange: (files: File[]) => void
  isRequired?: boolean
  className?: string
  variant?: 'compact' | 'panel'
  existingImages?: { url: string; fileName?: string }[]
  onExistingImagesChange?: (images: { url: string }[]) => void
  errors?: FieldErrors
}

const { common } = strings

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  name,
  label,
  files,
  maxFiles = 2,
  onFilesChange,
  isRequired = false,
  className,
  variant = 'compact',
  existingImages = [],
  onExistingImagesChange,
  errors
}) => {
  const totalImagesCount = files.length + existingImages.length
  const canAddMore = totalImagesCount < maxFiles
  const [isDragging, setIsDragging] = useState(false)

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    const selectedFiles = Array.from(event.target.files ?? [])

    if (!selectedFiles.length) {
      return
    }

    const remainingSlots = Math.max(0, maxFiles - totalImagesCount)
    const nextFiles = [...files, ...selectedFiles.slice(0, remainingSlots)]

    onFilesChange(nextFiles)
    event.target.value = ''
  }

  const handleRemoveFile = (index: number): void => {
    const nextFiles = files.filter((_, fileIndex) => fileIndex !== index)
    onFilesChange(nextFiles)
  }

  const handleRemoveExistingImage = (index: number): void => {
    if (!onExistingImagesChange) return
    const nextImages = existingImages.filter(
      (_, imageIndex) => imageIndex !== index
    )
    onExistingImagesChange(nextImages)
  }

  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>): void => {
    event.preventDefault()
    if (!canAddMore) return
    setIsDragging(true)
  }

  const handleDragLeave = (event: React.DragEvent<HTMLLabelElement>): void => {
    event.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>): void => {
    event.preventDefault()
    setIsDragging(false)
    if (!canAddMore) return

    const droppedFiles = Array.from(event.dataTransfer.files ?? []).filter(
      (file) => file.type.startsWith('image/')
    )

    if (!droppedFiles.length) {
      return
    }

    const remainingSlots = Math.max(0, maxFiles - totalImagesCount)
    const nextFiles = [...files, ...droppedFiles.slice(0, remainingSlots)]
    onFilesChange(nextFiles)
  }

  const chips = [
    ...existingImages.map((image, index) => ({
      key: `existing-${image.url}-${index}`,
      label: image.fileName || image.url.split('/').pop() || image.url,
      onRemove:
        onExistingImagesChange !== undefined
          ? () => handleRemoveExistingImage(index)
          : undefined
    })),
    ...files.map((file, index) => ({
      key: `new-${file.name}-${index}`,
      label: file.name,
      onRemove: () => handleRemoveFile(index)
    }))
  ]

  const renderCompactVariant = () => (
    <div className="rounded-xl border border-dashed border-party-gray/40 bg-white/60 p-3">
      <label className="flex cursor-pointer items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="bg-party-pink/5 text-party-pink flex size-9 items-center justify-center rounded-lg">
            <Upload className="size-4" />
          </div>
          <div>
            <Typography variant="extraSmall" className="font-medium">
              {common.uploadImagesLabel} {isRequired ? '*' : ''} (max {maxFiles}
              )
            </Typography>
            <Typography variant="extraSmall" className="text-party-gray">
              {common.uploadImagesFormats}
            </Typography>
          </div>
        </div>

        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          disabled={!canAddMore}
          className="hidden"
        />

        <span className="bg-party-pink rounded-md px-3 py-1 text-xs font-semibold text-white">
          {canAddMore ? common.uploadChooseFiles : common.uploadLimitReached}
        </span>
      </label>
    </div>
  )

  const renderPanelVariant = () => (
    <div>
      <div className="flex flex-col items-baseline justify-between gap-1">
        <Typography
          variant="extraSmall"
          className="font-medium text-party-charcoal"
        >
          {label} ({totalImagesCount}/{maxFiles})
        </Typography>
        <Typography variant="verySmall" className="text-party-gray">
          {common.uploadPanelHint}
        </Typography>
      </div>

      <label
        className={cn(
          'mt-2 flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-party-gray/40 bg-muted/40 py-4 text-center transition-colors',
          isDragging && 'border-party-charcoal bg-white'
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center gap-3">
          <div className="flex size-14 items-center justify-center rounded-full bg-white shadow-sm">
            <Upload className="size-6 text-party-charcoal" />
          </div>

          <div className="space-y-1">
            <Typography className="text-sm font-medium text-party-charcoal">
              {common.uploadPanelTitle}
            </Typography>
            <Typography variant="extraSmall" className="text-party-gray">
              {common.uploadPanelSubtitle}
            </Typography>
          </div>

          <span className="inline-flex items-center rounded-md border border-party-charcoal/20 bg-white px-4 py-1.5 text-xs font-semibold text-party-charcoal shadow-sm">
            {common.uploadPanelSelectImages}
          </span>
        </div>

        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          disabled={!canAddMore}
          className="hidden"
        />
      </label>
    </div>
  )

  return (
    <div className={cn('space-y-2', className)}>
      {variant === 'compact' && (
        <Typography variant="extraSmall" className="mb-1">
          {label}
        </Typography>
      )}

      {variant === 'compact' ? renderCompactVariant() : renderPanelVariant()}

      {(existingImages.length > 0 || files.length > 0) && (
        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <div
              key={chip.key}
              className="flex items-center gap-2 rounded-full bg-party-charcoal/5 px-3 py-1 text-[11px]"
            >
              <span className="max-w-[140px] truncate text-party-charcoal">
                {chip.label}
              </span>
              {chip.onRemove && (
                <button
                  type="button"
                  onClick={chip.onRemove}
                  className="text-party-gray hover:text-party-charcoal"
                  aria-label="Remove image"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {name && errors?.[name]?.message && (
        <Typography variant="verySmall" className="mt-1 text-destructive">
          {String(errors[name]?.message)}
        </Typography>
      )}
    </div>
  )
}

export default ImageUploadField
