import { Filter } from 'lucide-react'

import SearchBar from '@/components/core/SearchBar'
import Typography from '@/components/core/Typography'
import Dropdown from '@/components/fields/Dropdown'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import type { SORT_OPTION } from '@/module/common/constants/common'
import type { DropdownOption } from '@/module/common/types'
import {
  LISTING_SORT_OPTIONS,
  LISTING_TYPE_FILTER_OPTIONS
} from '@/module/listing/constants/browseFilters'
import { LISTING_TYPE } from '@/module/listing/constants/enums'

const { browsePage } = strings

interface BrowseHeaderProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  filterListingType: LISTING_TYPE | null
  onListingTypeChange: (value: LISTING_TYPE | null) => void
  sortOption: SORT_OPTION | 'ALL'
  onSortChange: (
    value: DropdownOption['value'] | Array<DropdownOption['value']>
  ) => void
  isFiltersOpen: boolean
  onToggleFilters: () => void
  activeFiltersCount: number
  isLoading: boolean
  resultsCount?: number
  totalItems?: number
}

const BrowseHeader = ({
  searchQuery,
  onSearchChange,
  filterListingType,
  onListingTypeChange,
  sortOption,
  onSortChange,
  isFiltersOpen,
  onToggleFilters,
  activeFiltersCount,
  isLoading,
  resultsCount,
  totalItems
}: BrowseHeaderProps) => {
  return (
    <header className="space-y-6">
      <div className="text-center">
        <Typography
          variant="title"
          className="text-2xl font-semibold text-party-charcoal md:text-3xl"
        >
          {browsePage.title}
        </Typography>
        <Typography className="mt-2 text-sm text-party-gray md:text-base">
          {browsePage.description}
        </Typography>
      </div>

      <div className="mx-auto max-w-2xl">
        <SearchBar
          value={searchQuery}
          setSearchQuery={onSearchChange}
          placeholder={browsePage.searchPlaceholder}
          className="w-full"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {LISTING_TYPE_FILTER_OPTIONS.map((option) => {
          const IconComponent = option.icon
          const isSelected =
            option.value === null
              ? filterListingType === null
              : filterListingType === option.value

          return (
            <Button
              key={option.value}
              variant={isSelected ? 'default' : 'outline'}
              size="sm"
              onClick={() => onListingTypeChange(option.value)}
              className={cn(
                'gap-2 rounded-full',
                isSelected &&
                  'bg-party-charcoal text-white hover:bg-party-charcoal/90'
              )}
            >
              <IconComponent className="size-4" />
              {option.label}
            </Button>
          )
        })}
      </div>

      <div className="flex items-center justify-between gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={onToggleFilters}
          className={cn(
            'gap-2',
            isFiltersOpen && 'bg-muted',
            activeFiltersCount > 0 && 'border-primary'
          )}
        >
          <Filter className="size-4" />
          {browsePage.filters}
          {activeFiltersCount > 0 && (
            <span className="ml-1 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
              {activeFiltersCount}
            </span>
          )}
        </Button>

        <div className="w-48">
          <Dropdown
            name="sortOption"
            options={LISTING_SORT_OPTIONS}
            value={sortOption}
            onChange={(value) => {
              if (Array.isArray(value)) {
                const [first] = value
                if (first !== undefined) onSortChange(first)
                return
              }
              onSortChange(value)
            }}
            placeholder={browsePage.sort}
          />
        </div>
      </div>

      {!isLoading && resultsCount !== undefined && (
        <Typography className="text-sm text-party-gray">
          {browsePage.resultsCount.showing} {resultsCount}{' '}
          {resultsCount !== 1
            ? browsePage.resultsCount.results
            : browsePage.resultsCount.result}
          {totalItems !== undefined &&
            ` ${browsePage.resultsCount.of} ${totalItems}`}
        </Typography>
      )}
    </header>
  )
}

export default BrowseHeader
