import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { cn } from '@/lib/utils'
import { SIDE_DIRECTION } from '@/module/common/constants/common'

interface TooltipProps {
  children: React.ReactNode
  content: string
  position?: SIDE_DIRECTION
  className?: string
  minWidth?: string | number
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

type TooltipSize = { width: number; height: number }

const Tooltip: React.FC<TooltipProps> = ({
  children,
  content,
  position = SIDE_DIRECTION.TOP,
  className,
  minWidth
}) => {
  const [isVisible, setIsVisible] = useState(false)
  const [triggerRect, setTriggerRect] = useState<DOMRect | null>(null)
  const [tooltipSize, setTooltipSize] = useState<TooltipSize | null>(null)
  const triggerRef = useRef<HTMLDivElement | null>(null)
  const tooltipRef = useRef<HTMLDivElement | null>(null)

  const handleMouseEnter = () => {
    if (triggerRef.current) {
      setTriggerRect(triggerRef.current.getBoundingClientRect())
    }
    setTooltipSize(null)
    setIsVisible(true)
  }

  const handleMouseLeave = () => {
    setIsVisible(false)
  }

  useLayoutEffect(() => {
    if (!isVisible) return

    if (triggerRef.current) {
      setTriggerRect(triggerRef.current.getBoundingClientRect())
    }
    if (tooltipRef.current) {
      const rect = tooltipRef.current.getBoundingClientRect()
      setTooltipSize((prev) =>
        prev && prev.width === rect.width && prev.height === rect.height
          ? prev
          : { width: rect.width, height: rect.height }
      )
    }
  }, [isVisible, content, minWidth, position])

  useEffect(() => {
    if (!isVisible) return

    const syncPosition = () => {
      if (triggerRef.current) {
        setTriggerRect(triggerRef.current.getBoundingClientRect())
      }
      if (tooltipRef.current) {
        const rect = tooltipRef.current.getBoundingClientRect()
        setTooltipSize((prev) =>
          prev && prev.width === rect.width && prev.height === rect.height
            ? prev
            : { width: rect.width, height: rect.height }
        )
      }
    }

    const handleScroll = () => syncPosition()
    const handleResize = () => syncPosition()

    window.addEventListener('scroll', handleScroll, true)
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('scroll', handleScroll, true)
      window.removeEventListener('resize', handleResize)
    }
  }, [isVisible])

  const getTooltipPresentation = (): {
    tooltipStyle?: React.CSSProperties
    arrowClassName: string
    arrowStyle?: React.CSSProperties
  } => {
    if (!triggerRect) return { arrowClassName: '' }

    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    const padding = 16
    const offset = 8
    const arrowEdgePadding = 12

    let numericMinWidth = 0
    if (typeof minWidth === 'number') numericMinWidth = minWidth
    else if (typeof minWidth === 'string')
      numericMinWidth = parseInt(minWidth, 10) || 0

    const estimatedWidth = tooltipSize?.width ?? (numericMinWidth || 200)
    const estimatedHeight = tooltipSize?.height ?? 40
    const maxWidth = Math.max(0, viewportWidth - padding * 2)
    const maxHeight = Math.max(0, viewportHeight - padding * 2)
    const width = Math.min(estimatedWidth, maxWidth)
    const height = Math.min(estimatedHeight, maxHeight)

    const triggerCenterX = triggerRect.left + triggerRect.width / 2
    const triggerCenterY = triggerRect.top + triggerRect.height / 2

    let finalPosition = position
    if (
      finalPosition === SIDE_DIRECTION.TOP &&
      triggerRect.top - offset - height < padding
    ) {
      finalPosition = SIDE_DIRECTION.BOTTOM
    } else if (
      finalPosition === SIDE_DIRECTION.BOTTOM &&
      triggerRect.bottom + offset + height > viewportHeight - padding
    ) {
      finalPosition = SIDE_DIRECTION.TOP
    } else if (
      finalPosition === SIDE_DIRECTION.LEFT &&
      triggerRect.left - offset - width < padding
    ) {
      finalPosition = SIDE_DIRECTION.RIGHT
    } else if (
      finalPosition === SIDE_DIRECTION.RIGHT &&
      triggerRect.right + offset + width > viewportWidth - padding
    ) {
      finalPosition = SIDE_DIRECTION.LEFT
    }

    const computeBox = (pos: SIDE_DIRECTION) => {
      let top = triggerCenterY - height / 2
      let left = triggerCenterX - width / 2

      if (pos === SIDE_DIRECTION.TOP) top = triggerRect.top - offset - height
      if (pos === SIDE_DIRECTION.BOTTOM) top = triggerRect.bottom + offset
      if (pos === SIDE_DIRECTION.LEFT) left = triggerRect.left - offset - width
      if (pos === SIDE_DIRECTION.RIGHT) left = triggerRect.right + offset

      const maxLeft = Math.max(padding, viewportWidth - width - padding)
      const maxTop = Math.max(padding, viewportHeight - height - padding)
      return {
        left: clamp(left, padding, maxLeft),
        top: clamp(top, padding, maxTop)
      }
    }

    const box = computeBox(finalPosition)
    const arrowX = clamp(
      triggerCenterX - box.left,
      arrowEdgePadding,
      width - arrowEdgePadding
    )
    const arrowY = clamp(
      triggerCenterY - box.top,
      arrowEdgePadding,
      height - arrowEdgePadding
    )

    const base = 'absolute w-0 h-0 border-4'
    let arrowClassName = ''
    let arrowStyle: React.CSSProperties | undefined

    switch (finalPosition) {
      case SIDE_DIRECTION.BOTTOM:
        arrowClassName = `${base} bottom-full -translate-x-1/2 border-l-transparent border-r-transparent border-t-transparent border-b-gray-800`
        arrowStyle = { left: arrowX }
        break
      case SIDE_DIRECTION.LEFT:
        arrowClassName = `${base} left-full -translate-y-1/2 border-t-transparent border-b-transparent border-r-transparent border-l-gray-800`
        arrowStyle = { top: arrowY }
        break
      case SIDE_DIRECTION.RIGHT:
        arrowClassName = `${base} right-full -translate-y-1/2 border-t-transparent border-b-transparent border-l-transparent border-r-gray-800`
        arrowStyle = { top: arrowY }
        break
      case SIDE_DIRECTION.TOP:
      default:
        arrowClassName = `${base} top-full -translate-x-1/2 border-l-transparent border-r-transparent border-b-transparent border-t-gray-800`
        arrowStyle = { left: arrowX }
        break
    }

    const tooltipStyle: React.CSSProperties = {
      top: box.top,
      left: box.left,
      maxWidth: `${maxWidth}px`,
      maxHeight: `${maxHeight}px`,
      visibility: tooltipSize ? 'visible' : 'hidden',
      ...(minWidth && {
        minWidth: typeof minWidth === 'number' ? `${minWidth}px` : minWidth
      })
    }

    return { tooltipStyle, arrowClassName, arrowStyle }
  }

  const { tooltipStyle, arrowClassName, arrowStyle } = getTooltipPresentation()

  const tooltipNode = isVisible
    ? createPortal(
        <div className="pointer-events-none fixed inset-0 z-[9999]">
          <div
            ref={tooltipRef}
            className={cn(
              'absolute whitespace-normal break-words rounded-md bg-gray-800 px-3 py-2 text-left text-sm text-white shadow-lg',
              minWidth ? '' : 'max-w-xs sm:max-w-sm',
              'transition-opacity duration-150',
              isVisible ? 'opacity-100' : 'opacity-0'
            )}
            style={tooltipStyle}
          >
            <div className="break-words">{content}</div>
            <div className={arrowClassName} style={arrowStyle} />
          </div>
        </div>,
        document.body
      )
    : null

  return (
    <>
      <div
        ref={triggerRef}
        className={cn('relative inline-block', className)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {children}
      </div>
      {tooltipNode}
    </>
  )
}

export default Tooltip
