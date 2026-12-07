import { useMemo, useState } from 'react'

import AsyncListState from '@/components/core/AsyncListState'
import Typography from '@/components/core/Typography'
import ListingCard from '@/components/listingCard/ListingCard'
import ListingCardSkeleton from '@/components/listingCard/ListingCardSkeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import strings from '@/locales/en.json'
import { AuthModal } from '@/module/auth/components/AuthModal'
import { useAuthStore } from '@/module/auth/store'
import { SORT_OPTION, USER_ROLE } from '@/module/common/constants/common'
import { PACKAGE_CATEGORY_OPTIONS } from '@/module/listing/constants/categories'
import {
  useAllListings,
  useToggleFavoriteListing
} from '@/module/listing/hooks'
import { getFeaturedVendorAvatarBulkInput } from '@/module/listing/utils'
import { useMultipleFileDownloadUrls } from '@/module/media/hooks'

const { featuredListings } = strings

const ALL_CATEGORIES_TAB = 'all'

const FeaturedListingsSection = () => {
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES_TAB)
  const { user } = useAuthStore()
  const { mutate: toggleFavorite } = useToggleFavoriteListing()

  const { data, isLoading } = useAllListings({
    limit: 3,
    sort: SORT_OPTION.MOST_BOOKED,
    userId: user?.role === USER_ROLE.CUSTOMER ? user?._id : undefined,
    category:
      selectedCategory === ALL_CATEGORIES_TAB ? undefined : selectedCategory
  })

  const listings = useMemo(() => data?.listings ?? [], [data?.listings])

  const {
    request: vendorAvatarRequest,
    listingIdToIndex: listingIdToAvatarIndex
  } = useMemo(() => getFeaturedVendorAvatarBulkInput(listings), [listings])

  const { data: vendorAvatarUrls } = useMultipleFileDownloadUrls(
    vendorAvatarRequest,
    vendorAvatarRequest !== null
  )

  const listingIdToVendorAvatarUrl = useMemo(() => {
    if (!vendorAvatarUrls) return new Map<string, string>()
    const map = new Map<string, string>()
    listingIdToAvatarIndex.forEach((index, listingId) => {
      const url = vendorAvatarUrls[index]?.url
      if (url) map.set(listingId, url)
    })
    return map
  }, [vendorAvatarUrls, listingIdToAvatarIndex])

  return (
    <>
      <section className="bg-background py-16">
        <div className="container mx-auto px-4">
          <div className="mb-8 text-center">
            <Typography variant="heading" className="mb-4 text-foreground">
              {featuredListings.title}
            </Typography>
            <Typography className="mx-auto max-w-2xl text-muted-foreground">
              {featuredListings.description}
            </Typography>
          </div>

          <Tabs
            value={selectedCategory}
            onValueChange={setSelectedCategory}
            className="mb-8"
          >
            <TabsList className="scrollbar-hide flex h-auto w-full justify-start gap-2 overflow-x-scroll bg-transparent p-0">
              <TabsTrigger
                value={ALL_CATEGORIES_TAB}
                className="shrink-0 whitespace-nowrap rounded-full border border-border bg-background px-4 py-2 data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                All
              </TabsTrigger>
              {PACKAGE_CATEGORY_OPTIONS.map((category) => (
                <TabsTrigger
                  key={category}
                  value={category}
                  className="shrink-0 whitespace-nowrap rounded-full border border-border bg-background px-4 py-2 data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                >
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <AsyncListState
            isLoading={isLoading}
            items={listings}
            loader={
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <ListingCardSkeleton key={index} />
                ))}
              </div>
            }
            emptyHeading={featuredListings.emptyTitle}
            emptyDescription={featuredListings.emptyDescription}
          >
            {(resolvedListings) => (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {resolvedListings.map((listing) => (
                  <ListingCard
                    key={listing._id}
                    listing={listing}
                    isAuthenticated={!!user}
                    showActions
                    onToggleFavorite={
                      user?.role === USER_ROLE.CUSTOMER
                        ? ({ listingId }) => toggleFavorite({ listingId })
                        : undefined
                    }
                    onOpenAuth={() => setIsAuthOpen(true)}
                    vendorAvatarUrl={listingIdToVendorAvatarUrl.get(
                      listing._id
                    )}
                  />
                ))}
              </div>
            )}
          </AsyncListState>
        </div>
      </section>
      <AuthModal open={isAuthOpen} onOpenChange={setIsAuthOpen} />
    </>
  )
}

export default FeaturedListingsSection
