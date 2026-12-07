import { ChevronsLeft, ChevronsRight } from 'lucide-react'

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from '@/components/ui/pagination'
import { cn } from '@/lib/utils'

interface PaginationWrapperProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  maxVisiblePages?: number
  className?: string
}

const PaginationWrapper = ({
  currentPage,
  totalPages,
  onPageChange,
  maxVisiblePages = 3,
  className
}: PaginationWrapperProps) => {
  if (totalPages <= 1) return null

  const isFirstPage = currentPage <= 1
  const isLastPage = currentPage >= totalPages

  const visiblePages: (number | 'ellipsis')[] = (() => {
    if (totalPages <= maxVisiblePages) {
      return Array.from({ length: totalPages }, (_, index) => index + 1)
    }

    const pages: (number | 'ellipsis')[] = []
    const middleCount = maxVisiblePages - 2 // first + last + middleCount
    const half = Math.floor(middleCount / 2)

    const start = Math.max(2, currentPage - half)
    const end = Math.min(totalPages - 1, start + middleCount - 1)

    pages.push(1)

    if (start > 2) {
      pages.push('ellipsis')
    }

    for (let page = start; page <= end; page += 1) {
      pages.push(page)
    }

    if (end < totalPages - 1) {
      pages.push('ellipsis')
    }

    pages.push(totalPages)

    return pages
  })()

  const navButtonClassName = 'size-6 md:size-8 text-xs'

  return (
    <Pagination className={className}>
      <PaginationContent className="flex w-full items-center justify-center gap-2 rounded-xl bg-pastel-blue/25 p-2">
        <PaginationItem>
          <PaginationLink
            aria-label="Go to first page"
            size="icon"
            className={cn(navButtonClassName, {
              'pointer-events-none opacity-50': isFirstPage
            })}
            onClick={() => {
              if (!isFirstPage) {
                onPageChange(1)
              }
            }}
          >
            <ChevronsLeft className="size-4" />
          </PaginationLink>
        </PaginationItem>

        <PaginationItem>
          <PaginationPrevious
            className={cn(navButtonClassName, {
              'pointer-events-none opacity-50': isFirstPage
            })}
            onClick={() => {
              if (!isFirstPage) {
                onPageChange(currentPage - 1)
              }
            }}
          />
        </PaginationItem>

        <div className="flex items-center gap-2">
          {visiblePages.map((page, index) => (
            <PaginationItem key={`${page}-${index}`}>
              {page === 'ellipsis' ? (
                <PaginationEllipsis className="h-8 min-h-8" />
              ) : (
                <PaginationLink
                  size="icon"
                  className={navButtonClassName}
                  isActive={page === currentPage}
                  onClick={() => onPageChange(page)}
                >
                  {page}
                </PaginationLink>
              )}
            </PaginationItem>
          ))}
        </div>

        <PaginationItem>
          <PaginationNext
            className={cn(navButtonClassName, {
              'pointer-events-none opacity-50': isLastPage
            })}
            onClick={() => {
              if (!isLastPage) {
                onPageChange(currentPage + 1)
              }
            }}
          />
        </PaginationItem>

        <PaginationItem>
          <PaginationLink
            aria-label="Go to last page"
            size="icon"
            className={cn(navButtonClassName, {
              'pointer-events-none opacity-50': isLastPage
            })}
            onClick={() => {
              if (!isLastPage) {
                onPageChange(totalPages)
              }
            }}
          >
            <ChevronsRight className="size-4" />
          </PaginationLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

export default PaginationWrapper
