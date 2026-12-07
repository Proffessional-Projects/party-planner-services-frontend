import Typography from '@/components/core/Typography'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { getUserInitials } from '@/module/common/utils/common'

type AvatarSize = 'sm' | 'md' | 'lg'

const sizeClassMap: Record<AvatarSize, string> = {
  sm: 'size-8 text-xs',
  md: 'size-12 text-sm',
  lg: 'size-16 text-base'
}

interface ProfileAvatarProps {
  src?: string | null
  name?: string
  size?: AvatarSize
  containerClassName?: string
  avatarClassName?: string
  imageClassName?: string
  textClassName?: string
  subtitle?: string
  subtitleClassName?: string
  showName?: boolean
}

export const ProfileAvatar = ({
  src,
  name,
  size = 'sm',
  containerClassName,
  avatarClassName,
  imageClassName,
  textClassName,
  subtitle,
  subtitleClassName,
  showName = true
}: ProfileAvatarProps) => {
  const initials = getUserInitials(name)

  return (
    <div className={cn('flex flex-row items-center gap-3', containerClassName)}>
      <Avatar
        className={cn(
          'ring-1 ring-gray-400',
          sizeClassMap[size],
          avatarClassName
        )}
      >
        {src ? (
          <AvatarImage
            src={src}
            alt="Profile image"
            className={cn('size-full object-cover', imageClassName)}
          />
        ) : null}
        <AvatarFallback
          className={cn(
            'flex size-full items-center justify-center bg-pastel-blue/40 font-semibold uppercase text-party-charcoal',
            sizeClassMap[size]
          )}
        >
          {initials}
        </AvatarFallback>
      </Avatar>

      {(showName || subtitle) && (
        <div className="flex flex-col items-start">
          {showName && name && (
            <Typography
              variant="extraSmall"
              className={cn('break-all font-semibold', textClassName)}
            >
              {name}
            </Typography>
          )}

          {subtitle && (
            <Typography
              variant="extraSmall"
              className={cn(
                'break-all text-muted-foreground',
                subtitleClassName
              )}
            >
              {subtitle}
            </Typography>
          )}
        </div>
      )}
    </div>
  )
}

export default ProfileAvatar
