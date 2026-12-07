import { useEffect, useRef, useState } from 'react'
import { Info } from 'lucide-react'

import Tooltip from '@/components/core/Tooltip'
import Typography from '@/components/core/Typography'
import Dropdown from '@/components/fields/Dropdown'
import AddressAutocomplete from '@/components/fields/GoogleMapAutocomplete'
import { InputField } from '@/components/fields/InputField'
import { Button } from '@/components/ui/button'
// import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import strings from '@/locales/en.json'
import { SIDE_DIRECTION } from '@/module/common/constants/common'
import {
  BROWSE_FILTER_DELIVERY_OPTIONS,
  BROWSE_FILTER_KEYS,
  BROWSE_FILTER_RADIUS_OPTIONS,
  // BROWSE_FILTER_RATING_OPTIONS,
  CLEARED_BROWSE_FILTERS,
  getDefaultBrowseFilters
} from '@/module/listing/constants/browseFilters'
import { PRICE_MAX, PRICE_MIN } from '@/module/listing/constants/listingCards'
import type { ListingFilters } from '@/module/listing/types'
import {
  buildBrowseFiltersToApply,
  getActiveFilterBadges,
  getUpdatedMaxPriceFromInputWithValidation,
  getUpdatedMinPriceFromInput,
  getUpdatedPriceRange,
  hasActiveBrowseFilters,
  hasUnsavedBrowseFilters,
  validatePriceRange
} from '@/module/listing/utils'

const { browsePage } = strings

interface BrowseFiltersProps {
  filters: Partial<ListingFilters>
  onFiltersChange: (filters: Partial<ListingFilters>) => void
  onRequestCurrentLocation?: () => Promise<{
    latitude: number
    longitude: number
    address?: string
  } | null>
  isRequestingCurrentLocation?: boolean
}

const BrowseFilters = ({
  filters,
  onFiltersChange,
  onRequestCurrentLocation,
  isRequestingCurrentLocation = false
}: BrowseFiltersProps) => {
  const [localFilters, setLocalFilters] = useState<Partial<ListingFilters>>(
    getDefaultBrowseFilters(filters)
  )
  const [priceRangeError, setPriceRangeError] = useState<string | null>(null)
  // Store address separately to preserve it even when excluded from payload
  const preservedAddressRef = useRef<string>(filters.address || '')

  const handleFilterChange = (key: keyof ListingFilters, value: any) => {
    setLocalFilters((prev) => ({ ...prev, [key]: value }))
    // Preserve address value when it's updated
    if (key === 'address') {
      preservedAddressRef.current = value || ''
    }
  }

  const handleApplyFilters = () => {
    onFiltersChange(buildBrowseFiltersToApply(localFilters))
  }

  // For slider, cap at PRICE_MAX, but allow input values above it
  const priceRangeValue: [number, number] = [
    localFilters.minPrice ?? PRICE_MIN,
    Math.min(localFilters.maxPrice ?? PRICE_MAX, PRICE_MAX)
  ]

  // Format max price display: show "2000+" if value exceeds PRICE_MAX
  const formatMaxPriceDisplay = (value: number | undefined): string => {
    if (value === undefined) return `$${PRICE_MAX}`
    if (value > PRICE_MAX) return `$${PRICE_MAX}+`
    return `$${value}`
  }

  // Handle blur to ensure valid values are set and apply cross-field constraints
  const handleMaxPriceBlur = () => {
    setLocalFilters((prev) => {
      const min = prev.minPrice ?? PRICE_MIN
      const max = prev.maxPrice ?? PRICE_MAX

      // Validate using utility function
      const error = validatePriceRange(
        prev.minPrice,
        prev.maxPrice,
        browsePage.filtersPanel.priceRange.maxPriceError
      )
      setPriceRangeError(error)

      // Auto-correct: set max to min if it's lower
      const clampedMax = Math.max(max, min)

      return {
        ...prev,
        maxPrice:
          clampedMax === PRICE_MAX && prev.maxPrice === undefined
            ? undefined
            : clampedMax
      }
    })
  }

  const handleMinPriceBlur = () => {
    setLocalFilters((prev) => {
      const min = prev.minPrice ?? PRICE_MIN
      const max = prev.maxPrice ?? PRICE_MAX
      const clampedMin = Math.min(min, max) // Ensure min <= max

      return {
        ...prev,
        minPrice:
          clampedMin === PRICE_MIN && prev.minPrice === undefined
            ? undefined
            : clampedMin
      }
    })
  }

  const handleClearFilters = () => {
    preservedAddressRef.current = ''
    setLocalFilters(CLEARED_BROWSE_FILTERS)

    // Immediately apply cleared filters
    const clearedFiltersToApply = BROWSE_FILTER_KEYS.reduce((acc, key) => {
      acc[key] = undefined
      return acc
    }, {} as Partial<ListingFilters>)
    onFiltersChange(clearedFiltersToApply)
  }

  const hasActiveFilters = hasActiveBrowseFilters(localFilters)
  const hasUnsavedChanges = () => hasUnsavedBrowseFilters(filters, localFilters)

  useEffect(() => {
    // Preserve address value from localFilters even if it's not in applied filters
    // (address is excluded from payload when radius filter is active, but should remain visible)
    const appliedFilters = getDefaultBrowseFilters(filters)
    const hasRadiusFilter =
      appliedFilters.radius !== undefined &&
      appliedFilters.latitude !== undefined &&
      appliedFilters.longitude !== undefined

    setLocalFilters((prev) => {
      const currentAddress = prev.address || ''
      return {
        ...appliedFilters,
        // If radius filter is active, preserve address from local state
        // Otherwise, use address from applied filters
        address: hasRadiusFilter
          ? preservedAddressRef.current || currentAddress || ''
          : appliedFilters.address || ''
      }
    })
  }, [filters])

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <Typography className="text-lg font-semibold text-party-charcoal">
          {browsePage.filters}
        </Typography>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearFilters}
              className="text-sm text-party-gray hover:text-party-charcoal"
            >
              {browsePage.filtersPanel.clearAll}
            </Button>
          )}
          <Button
            variant="default"
            size="sm"
            onClick={handleApplyFilters}
            disabled={!hasUnsavedChanges()}
            className="bg-party-charcoal text-white hover:bg-party-charcoal/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {browsePage.filtersPanel.applyFilters}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Location */}
        <div className="space-y-2">
          <AddressAutocomplete
            name="address"
            label={browsePage.filtersPanel.location.label}
            value={localFilters.address || ''}
            onChange={(value) => {
              // If user is typing, we don't have reliable coordinates anymore.
              handleFilterChange('address', value)
              handleFilterChange('latitude', undefined)
              handleFilterChange('longitude', undefined)
            }}
            placeholder={browsePage.filtersPanel.location.placeholder}
            onSelectAddress={(data) => {
              handleFilterChange('address', data.address)
              handleFilterChange('latitude', data.lat)
              handleFilterChange('longitude', data.lng)
            }}
          />
          <Dropdown
            name="radius"
            options={BROWSE_FILTER_RADIUS_OPTIONS}
            value={localFilters.radius ?? ''}
            onChange={(value) =>
              handleFilterChange('radius', value ? Number(value) : undefined)
            }
            placeholder={browsePage.filtersPanel.location.radiusPlaceholder}
            disabled={
              localFilters.latitude === undefined ||
              localFilters.longitude === undefined
            }
          />
          <div className="flex items-center gap-2">
            <Button
              variant="link"
              size="sm"
              className="h-fit px-0 text-blue-800 underline"
              type="button"
              onClick={async () => {
                if (!onRequestCurrentLocation) return
                const locationData = await onRequestCurrentLocation()
                if (locationData) {
                  // Update local filters only (don't trigger API call)
                  const newAddress = locationData.address || ''
                  preservedAddressRef.current = newAddress
                  setLocalFilters((prev) => ({
                    ...prev,
                    latitude: locationData.latitude,
                    longitude: locationData.longitude,
                    address: newAddress
                  }))
                }
              }}
              disabled={
                !onRequestCurrentLocation || isRequestingCurrentLocation
              }
            >
              {isRequestingCurrentLocation
                ? browsePage.filtersPanel.location.gettingLocation
                : browsePage.filtersPanel.location.getMyLocation}
            </Button>
            <Tooltip
              content={browsePage.filtersPanel.location.getMyLocationTooltip}
              minWidth="100px"
              position={SIDE_DIRECTION.TOP}
            >
              <Info className="size-4" />
            </Tooltip>
          </div>
        </div>

        {/* Price Range */}
        <div className="space-y-4">
          <Typography variant="extraSmall">
            {browsePage.filtersPanel.priceRange.label}
          </Typography>
          <div className="space-y-2">
            <Slider
              value={priceRangeValue}
              onValueChange={(values) => {
                const [min, max] = values
                setLocalFilters((prev) => getUpdatedPriceRange(prev, min, max))
              }}
              min={PRICE_MIN}
              max={PRICE_MAX}
              step={10}
              className="w-full"
            />
            <div className="flex items-center justify-between text-xs text-party-gray">
              <span>${priceRangeValue[0]}</span>
              <span>
                {formatMaxPriceDisplay(localFilters.maxPrice ?? PRICE_MAX)}
              </span>
            </div>
            <div className="flex gap-2">
              <InputField
                name="minPrice"
                type="number"
                placeholder={browsePage.filtersPanel.priceRange.minPlaceholder}
                value={
                  localFilters.minPrice !== undefined
                    ? localFilters.minPrice.toString()
                    : ''
                }
                onChange={(e) =>
                  setLocalFilters((prev) =>
                    getUpdatedMinPriceFromInput(prev, e.target.value)
                  )
                }
                onBlur={handleMinPriceBlur}
                min={PRICE_MIN}
                max={PRICE_MAX}
                inputClassName="w-full"
              />
              <InputField
                name="maxPrice"
                type="number"
                placeholder={browsePage.filtersPanel.priceRange.maxPlaceholder}
                value={
                  localFilters.maxPrice !== undefined
                    ? localFilters.maxPrice.toString()
                    : ''
                }
                onChange={(e) => {
                  const { filters: updated, error } =
                    getUpdatedMaxPriceFromInputWithValidation(
                      localFilters,
                      e.target.value,
                      browsePage.filtersPanel.priceRange.maxPriceError
                    )
                  setLocalFilters(updated)
                  setPriceRangeError(error)
                }}
                onBlur={handleMaxPriceBlur}
                min={PRICE_MIN}
                max={PRICE_MAX}
                errors={
                  priceRangeError
                    ? ({
                        maxPrice: {
                          message: priceRangeError,
                          type: 'manual'
                        }
                      } as Record<string, { message: string; type: string }>)
                    : undefined
                }
                inputClassName="w-full"
              />
            </div>
          </div>
        </div>

        {/* Rating */}
        <div className="space-y-2">
          {/* <Dropdown
            title={browsePage.filtersPanel.rating.title}
            name="minRating"
            options={BROWSE_FILTER_RATING_OPTIONS}
            value={localFilters.minRating?.toString() || ''}
            onChange={(value) =>
              handleFilterChange('minRating', value ? Number(value) : undefined)
            }
            placeholder={browsePage.filtersPanel.rating.minRatingPlaceholder}
          /> */}
          <Dropdown
            title={browsePage.filtersPanel.rating.title}
            name="deliveryOptions"
            options={BROWSE_FILTER_DELIVERY_OPTIONS}
            value={localFilters.deliveryOptions || ''}
            onChange={(value) => handleFilterChange('deliveryOptions', value)}
            placeholder={browsePage.filtersPanel.rating.deliveryPlaceholder}
          />
          {hasActiveFilters && (
            <div className="mt-2">
              <Typography variant="extraSmall">
                {browsePage.filtersPanel.activeFilters.label}
              </Typography>
              <div className="mt-1 flex flex-wrap gap-1">
                {getActiveFilterBadges(localFilters).map((badge) => (
                  <span
                    key={badge.key}
                    className="rounded-full bg-muted px-2 py-1 text-xs text-party-gray"
                  >
                    {badge.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Vendor Options */}
        {/* <div className="space-y-2">
          <Typography variant="extraSmall">
            {browsePage.filtersPanel.vendorOptions.label}
          </Typography>
          <div className="flex items-center gap-2">
            <Checkbox
              id="verifiedVendors"
              className="size-4 rounded border-gray-300"
              checked={Boolean(localFilters.verifiedOnly)}
              onCheckedChange={(checked) =>
                handleFilterChange('verifiedOnly', checked === true)
              }
            />
            <label
              htmlFor="verifiedVendors"
              className="text-sm text-party-gray"
            >
              {browsePage.filtersPanel.vendorOptions.verifiedOnly}
            </label>
          </div>
          {hasActiveFilters && (
            <div className="mt-2">
              <Typography variant="extraSmall">
                {browsePage.filtersPanel.activeFilters.label}
              </Typography>
              <div className="mt-1 flex flex-wrap gap-1">
                {getActiveFilterBadges(localFilters).map((badge) => (
                  <span
                    key={badge.key}
                    className="rounded-full bg-muted px-2 py-1 text-xs text-party-gray"
                  >
                    {badge.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div> */}
      </div>
    </div>
  )
}

export default BrowseFilters
