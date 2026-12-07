import React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'

import { cn } from '@/lib/utils'
import { POSITION } from '@/module/common/constants/common'
import { Slot } from '@radix-ui/react-slot'

export type ButtonVariant =
  | 'default'
  | 'destructive'
  | 'outline'
  | 'secondary'
  | 'ghost'
  | 'link'
  | 'gradient'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary hover:bg-primary/90 text-primary-foreground',
        destructive:
          'bg-destructive hover:bg-destructive/90 text-destructive-foreground',
        outline:
          'hover:bg-accent border border-black bg-background hover:text-accent-foreground',
        secondary:
          'bg-secondary hover:bg-secondary/80 text-secondary-foreground',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
        gradient:
          'bg-gradient-primary transition-all duration-300 hover:scale-105 hover:bg-gradient-secondary hover:shadow-lg'
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3 text-xs md:text-sm',
        lg: 'h-11 rounded-md px-8 text-sm md:text-base',
        icon: 'size-10'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
)
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  icon?: React.ReactNode
  iconPosition?: POSITION
  isLoading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      icon,
      iconPosition = POSITION.LEFT,
      isLoading = false,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : 'button'
    const computedDisabled = disabled ?? isLoading

    const content = (
      <>
        {isLoading && <Loader2 className="size-4 animate-spin" />}
        {!isLoading && icon && iconPosition === POSITION.LEFT && icon}
        {children}
        {!isLoading && icon && iconPosition === POSITION.RIGHT && icon}
      </>
    )

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        aria-busy={isLoading}
        disabled={asChild ? undefined : computedDisabled}
        {...props}
      >
        {asChild ? <span className="contents">{content}</span> : content}
      </Comp>
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
