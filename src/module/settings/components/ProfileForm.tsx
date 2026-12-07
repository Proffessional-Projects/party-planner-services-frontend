import React, { useEffect, useRef, useState } from 'react'
import { type SubmitHandler, useForm, useWatch } from 'react-hook-form'

import ProfileAvatar from '@/components/core/ProfileAvatar'
import Typography from '@/components/core/Typography'
import FormFieldRenderer from '@/components/fields/FormFieldRenderer'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'
import { USER_ROLE } from '@/module/common/constants/common'
import { FOLDER_NAME } from '@/module/media/constant'
import {
  useBulkPresignedUploadUrls,
  useDeleteFilesBulk,
  useFileDownloadUrl,
  useMultipleFileDownloadUrls,
  useUploadFileAsMediaFile
} from '@/module/media/hooks'
import type { PresignDownloadRequest } from '@/module/media/types'
import { getFileContentType, uploadToPresignedUrl } from '@/module/media/utils'
import { zodResolver } from '@hookform/resolvers/zod'

import {
  getProfileFieldsConfig,
  PROFILE_FORM_DEFAULT_VALUES
} from '../constants'
import { useUpdateUser } from '../hooks'
import { getUpdateProfileSchema, type UpdateProfileFormData } from '../schema'
import { buildUpdatePayload, hasChanges } from '../utils'

const { common, settings } = strings

export const ProfileForm: React.FC = () => {
  const { user } = useAuthStore()
  const { mutateAsync: updateUser, isPending: isUpdating } = useUpdateUser()
  const { mutateAsync: uploadFile, isPending: isUploadingAvatar } =
    useUploadFileAsMediaFile()
  const {
    mutateAsync: getBulkPresignedUrls,
    isPending: isUploadingVerification
  } = useBulkPresignedUploadUrls()
  const { mutateAsync: deleteFiles } = useDeleteFilesBulk()

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedAvatarFile, setSelectedAvatarFile] = useState<File | null>(
    null
  )
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null)
  const [isAvatarRemoved, setIsAvatarRemoved] = useState(false)

  // Get presigned download URL for avatar if it's a MediaFile
  // Don't fetch if avatar was removed
  const avatarMediaFile =
    user?.avatar && typeof user.avatar === 'object' && !isAvatarRemoved
      ? user.avatar
      : null
  const { data: avatarDownloadUrl } = useFileDownloadUrl(
    avatarMediaFile
      ? {
          fileName: avatarMediaFile.fileName,
          folderName: avatarMediaFile.folderName as FOLDER_NAME | undefined
        }
      : null,
    !!avatarMediaFile && !isAvatarRemoved
  )

  // Track existing verification images with MediaFile reference and URL
  interface VerificationImageWithMediaFile {
    url: string
    mediaFile: PresignDownloadRequest
  }

  // Get existing verification MediaFiles
  const existingVerificationMediaFiles: PresignDownloadRequest[] =
    user?.verificationId && Array.isArray(user.verificationId)
      ? user.verificationId
      : []

  // Fetch presigned URLs for existing verification images
  const { data: verificationDownloadUrls } = useMultipleFileDownloadUrls(
    existingVerificationMediaFiles.length > 0
      ? {
          fileNames: existingVerificationMediaFiles.map(
            (file) => file.fileName
          ),
          folderName: existingVerificationMediaFiles[0]?.folderName as
            | FOLDER_NAME
            | undefined
        }
      : null,
    existingVerificationMediaFiles.length > 0
  )

  // Map MediaFiles to objects with URLs for display
  const getVerificationImagesWithUrls =
    (): VerificationImageWithMediaFile[] => {
      if (!verificationDownloadUrls || !existingVerificationMediaFiles.length) {
        return []
      }

      return existingVerificationMediaFiles.map((mediaFile, index) => ({
        url:
          typeof verificationDownloadUrls[index]?.url === 'string'
            ? verificationDownloadUrls[index].url
            : '',
        mediaFile
      }))
    }

  const [existingVerificationImages, setExistingVerificationImages] = useState<
    VerificationImageWithMediaFile[]
  >(getVerificationImagesWithUrls())

  // Convert to format expected by FormFieldRenderer
  const existingImagesForDisplay = existingVerificationImages.map((img) => ({
    url: typeof img.url === 'string' ? img.url : '',
    fileName: img.mediaFile.fileName
  }))

  // Handle changes from FormFieldRenderer (which removes by index)
  // Since ImageUploadField removes by index, we need to track which images remain
  const handleExistingImagesChange = (images: { url: string }[]): void => {
    // Create a map of URLs to MediaFiles for quick lookup
    const urlToMediaFileMap = new Map(
      existingVerificationImages.map((img) => [img.url, img])
    )

    // Find kept images by matching URLs
    // Note: This works because presigned URLs are stable within the same query
    const keptImages = images
      .map((newImg) => urlToMediaFileMap.get(newImg.url))
      .filter((img): img is VerificationImageWithMediaFile => img !== undefined)

    setExistingVerificationImages(keptImages)
  }

  const resolvedSchema = getUpdateProfileSchema(user?.role)
  const form = useForm<UpdateProfileFormData>({
    resolver: zodResolver(resolvedSchema),
    defaultValues: PROFILE_FORM_DEFAULT_VALUES(user ?? null),
    mode: 'onChange'
  })

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty }
  } = form

  const documents = useWatch({
    control,
    name: 'verificationId'
  })

  const fieldsConfig = getProfileFieldsConfig(user?.role ?? USER_ROLE.CUSTOMER)

  const hasNoChanges =
    !isDirty &&
    (documents?.length ?? 0) === 0 &&
    existingVerificationImages.length ===
      existingVerificationMediaFiles.length &&
    !selectedAvatarFile

  const isSubmitDisabled = hasNoChanges || isUpdating

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }

    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return
    }

    // Set the selected file and create preview URL
    setSelectedAvatarFile(file)
    setIsAvatarRemoved(false)
    const previewUrl = URL.createObjectURL(file)
    setAvatarPreviewUrl(previewUrl)
  }

  const handleRemoveAvatar = () => {
    // Clean up preview URL
    if (avatarPreviewUrl) {
      URL.revokeObjectURL(avatarPreviewUrl)
    }
    setSelectedAvatarFile(null)
    setAvatarPreviewUrl(null)
    setIsAvatarRemoved(true)
  }

  const handleFormSubmit: SubmitHandler<UpdateProfileFormData> = async (
    values
  ) => {
    // Upload avatar if a new file is selected
    // If avatar was removed (isAvatarRemoved is true and no new file), set to null
    let avatar: PresignDownloadRequest | null | undefined = undefined
    if (isAvatarRemoved && !selectedAvatarFile) {
      // Explicitly remove avatar by setting to null
      avatar = null
    } else if (selectedAvatarFile) {
      avatar = await uploadFile({
        file: selectedAvatarFile,
        folderName: FOLDER_NAME.PROFILE
      })
    }

    // Determine which existing images were kept (not removed by user)
    const keptMediaFiles = existingVerificationImages.map(
      (img) => img.mediaFile
    )

    // Determine which existing images were removed (will be deleted after successful update)
    const removedMediaFiles = existingVerificationMediaFiles.filter(
      (mediaFile) =>
        !keptMediaFiles.some(
          (kept) =>
            kept.fileName === mediaFile.fileName &&
            kept.folderName === mediaFile.folderName
        )
    )

    // Upload new verification files if provided (only when user clicks save)
    let newVerificationFiles: PresignDownloadRequest[] = []
    const hasNewVerificationFiles = (values.verificationId?.length ?? 0) > 0
    if (hasNewVerificationFiles) {
      const files = values.verificationId ?? []
      const fileNames = files.map((file) => file.name)
      const defaultContentType = getFileContentType(files[0])

      // Step 1: Get bulk presigned upload URLs
      const presignResponses = await getBulkPresignedUrls({
        fileNames,
        folderName: FOLDER_NAME.PROFILE,
        contentType: defaultContentType
      })

      // Step 2: Upload files to S3 using presigned URLs
      const uploadPromises = presignResponses.map((presignResponse, index) => {
        const fileContentType = files[index].type || defaultContentType
        return uploadToPresignedUrl(
          files[index],
          presignResponse.uploadUrl,
          fileContentType
        )
      })

      await Promise.all(uploadPromises)

      // Step 3: Map to MediaFile format
      newVerificationFiles = presignResponses.map((presignResponse) => ({
        folderName: FOLDER_NAME.PROFILE,
        fileName: presignResponse.fileName
      }))
    }

    // Combine kept existing images with newly uploaded images
    const allVerificationFiles: PresignDownloadRequest[] = [
      ...keptMediaFiles,
      ...newVerificationFiles
    ]

    // Determine if verification files changed
    const verificationChanged =
      removedMediaFiles.length > 0 ||
      newVerificationFiles.length > 0 ||
      allVerificationFiles.length !== existingVerificationMediaFiles.length

    const updatePayload = await buildUpdatePayload({
      values,
      user,
      avatar,
      verificationFiles: verificationChanged ? allVerificationFiles : undefined
    })

    if (hasChanges(updatePayload)) {
      await updateUser(updatePayload)

      // Delete removed images from S3 ONLY AFTER successful profile update
      if (removedMediaFiles.length > 0) {
        // Group removed files by folderName
        const filesByFolder = removedMediaFiles.reduce(
          (acc, file) => {
            const folderName = file.folderName || FOLDER_NAME.PROFILE
            if (!acc[folderName]) {
              acc[folderName] = []
            }
            if (file.fileName && typeof file.fileName === 'string') {
              acc[folderName].push(file.fileName)
            }
            return acc
          },
          {} as Record<string, string[]>
        )

        // Delete files grouped by folder - only if profile update succeeded
        const deletePromises = Object.entries(filesByFolder).map(
          ([folderName, fileNames]) => {
            if (fileNames.length > 0) {
              return deleteFiles({
                fileNames,
                folderName: folderName as FOLDER_NAME
              })
            }
            return Promise.resolve()
          }
        )

        await Promise.all(deletePromises)
      }

      // Clean up preview URL after successful upload
      if (avatarPreviewUrl) {
        URL.revokeObjectURL(avatarPreviewUrl)
        setAvatarPreviewUrl(null)
      }
      setSelectedAvatarFile(null)
      setIsAvatarRemoved(false)
    }
  }

  // Update form when user changes or verification URLs are fetched
  useEffect(() => {
    if (user) {
      const imagesWithUrls = getVerificationImagesWithUrls()
      setExistingVerificationImages(imagesWithUrls)
      form.reset(PROFILE_FORM_DEFAULT_VALUES(user))
      // Reset avatar selection when user data changes
      if (avatarPreviewUrl) {
        URL.revokeObjectURL(avatarPreviewUrl)
        setAvatarPreviewUrl(null)
      }
      setSelectedAvatarFile(null)
      setIsAvatarRemoved(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, form, verificationDownloadUrls])

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (avatarPreviewUrl) {
        URL.revokeObjectURL(avatarPreviewUrl)
      }
    }
  }, [avatarPreviewUrl])

  // Determine avatar source URL
  // If avatar was removed, return undefined to show initials
  const avatarSrc = (() => {
    // If avatar was explicitly removed, don't show any image (show initials)
    if (isAvatarRemoved) return undefined
    // Show preview if a new file is selected
    if (avatarPreviewUrl) return avatarPreviewUrl
    // Show existing avatar from user object only if not removed
    if (user?.avatar && typeof user.avatar === 'object' && !isAvatarRemoved) {
      return avatarDownloadUrl?.url
    }
    if (typeof user?.avatar === 'string' && !isAvatarRemoved) {
      return user.avatar
    }
    // No avatar - show initials
    return undefined
  })()

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)}>
      <div className="flex items-center gap-4 rounded-xl border border-gray-100 bg-gray-50/60 p-4">
        <ProfileAvatar
          key={`avatar-${isAvatarRemoved ? 'removed' : 'active'}-${user?.avatar ? 'has-avatar' : 'no-avatar'}`}
          src={avatarSrc}
          name={user?.name}
          size="lg"
          showName={false}
          containerClassName="flex-shrink-0"
        />
        <div className="flex flex-col gap-2">
          <Typography className="text-lg font-semibold text-party-charcoal">
            {user?.name ?? common.user}
          </Typography>
          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              {settings.profile.changeAvatar}
            </Button>
            {selectedAvatarFile && (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={handleRemoveAvatar}
              >
                {settings.profile.removeAvatar}
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {fieldsConfig.map((config) => (
          <FormFieldRenderer
            key={String(config.name)}
            config={config}
            control={control}
            errors={errors}
            form={form}
            runtimeProps={
              config.name === 'verificationId'
                ? {
                    imageUpload: {
                      existingImages: existingImagesForDisplay,
                      onExistingImagesChange: handleExistingImagesChange
                    }
                  }
                : undefined
            }
          />
        ))}
      </div>

      <Button
        type="submit"
        className="mt-6 w-full"
        variant="gradient"
        isLoading={isUpdating || isUploadingAvatar || isUploadingVerification}
        disabled={isSubmitDisabled}
      >
        {settings.profile.saveChanges}
      </Button>
    </form>
  )
}
