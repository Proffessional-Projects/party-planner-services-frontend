import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { DataTable } from '@/components/core/DataTable'
import SearchBar from '@/components/core/SearchBar'
import Typography from '@/components/core/Typography'
import Dropdown from '@/components/fields/Dropdown'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import strings from '@/locales/en.json'
import {
  USER_AVAILABILITY_OPTIONS,
  USER_STATUS,
  USER_STATUS_OPTIONS
} from '@/module/admin/constant'
import { useAllUsers } from '@/module/admin/hooks'
import {
  buildUserFilters,
  getInitialTabFromSearch,
  getInitialUserStatusFromSearch
} from '@/module/admin/utils'
import {
  DEFAULT_PAGE_SIZE,
  STATUS_PARAM,
  TAB_PARAM,
  USER_ROLE
} from '@/module/common/constants/common'
import useDebounce from '@/module/common/hooks/debounce'
import type { DropdownOption } from '@/module/common/types'

import { customerColumns, vendorColumns } from './columns/userColumns'

export const UserManagementSection = () => {
  const [, setSearchParams] = useSearchParams()
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<USER_STATUS | 'ALL'>(
    getInitialUserStatusFromSearch
  )
  const [vendorAvailabilityFilter, setVendorAvailabilityFilter] = useState<
    boolean | 'ALL'
  >('ALL')
  const [selectedTab, setSelectedTab] = useState<'customer' | 'vendor'>(
    getInitialTabFromSearch
  )

  const debouncedSearch = useDebounce(searchQuery, 500)

  // Build API filters
  const queryFilters = buildUserFilters({
    page: currentPage,
    limit: DEFAULT_PAGE_SIZE,
    filter: selectedTab === 'customer' ? USER_ROLE.CUSTOMER : USER_ROLE.VENDOR,
    search: debouncedSearch || undefined,
    status: statusFilter !== 'ALL' ? statusFilter : undefined,
    isAvailableVendor:
      vendorAvailabilityFilter !== 'ALL' ? vendorAvailabilityFilter : undefined
  })

  const { data, isLoading } = useAllUsers(queryFilters)
  const users = data?.users || []
  const totalPages = data?.pagination?.totalPages || 1

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }, [])

  const handleStatusChange = (
    value: DropdownOption['value'] | Array<DropdownOption['value']>
  ) => {
    const statusValue = String(value) as USER_STATUS | 'ALL'
    setStatusFilter(statusValue)
    setCurrentPage(1)
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (statusValue === 'ALL') next.delete(STATUS_PARAM)
        else next.set(STATUS_PARAM, statusValue)
        return next
      },
      { replace: true }
    )
  }

  const handleAvailabilityChange = (
    value: DropdownOption['value'] | Array<DropdownOption['value']>
  ) => {
    setVendorAvailabilityFilter(value as boolean | 'ALL')
    setCurrentPage(1)
  }

  const handleTabChange = (value: string) => {
    const tab = value as 'customer' | 'vendor'
    setSelectedTab(tab)
    setCurrentPage(1)
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set(TAB_PARAM, tab)
        return next
      },
      { replace: true }
    )
  }

  return (
    <section className="space-y-6 pb-4">
      <header>
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <Typography
              variant="title"
              className="text-lg font-semibold text-party-charcoal md:text-2xl"
            >
              {strings.dashboard.userManagement.title}
            </Typography>
            <Typography className="mt-1 text-sm text-party-gray">
              {strings.dashboard.userManagement.subtitle}
            </Typography>
          </div>
        </div>

        <div className="mt-3 flex w-full flex-col gap-3">
          <Tabs
            value={selectedTab}
            onValueChange={handleTabChange}
            className="w-full"
          >
            <TabsList className="h-12 w-fit justify-start gap-1 rounded-lg bg-muted p-1 shadow-sm">
              <TabsTrigger
                value="customer"
                className="flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-muted-foreground data-[state=active]:bg-pastel-pink/70 data-[state=active]:text-party-charcoal md:text-sm"
              >
                {strings.dashboard.userManagement.filters.customers}
              </TabsTrigger>
              <TabsTrigger
                value="vendor"
                className="flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-muted-foreground data-[state=active]:bg-pastel-pink/70 data-[state=active]:text-party-charcoal md:text-sm"
              >
                {strings.dashboard.userManagement.filters.vendors}
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-center">
            <SearchBar
              value={searchQuery}
              setSearchQuery={handleSearchChange}
              className="w-full"
              placeholder={strings.dashboard.userManagement.searchPlaceholder}
            />

            {selectedTab === 'vendor' && (
              <div className="w-full md:w-1/4">
                <Dropdown
                  name="userStatusFilter"
                  options={USER_AVAILABILITY_OPTIONS}
                  value={vendorAvailabilityFilter}
                  onChange={handleAvailabilityChange}
                />
              </div>
            )}
            {selectedTab === 'vendor' && (
              <div className="w-full md:w-1/4">
                <Dropdown
                  name="userStatusFilter"
                  options={USER_STATUS_OPTIONS}
                  value={statusFilter}
                  onChange={handleStatusChange}
                />
              </div>
            )}
          </div>
        </div>
      </header>

      <DataTable
        columns={selectedTab === 'customer' ? customerColumns : vendorColumns}
        data={users}
        loading={isLoading}
        page={currentPage}
        setPage={setCurrentPage}
        pageCount={totalPages}
      />
    </section>
  )
}

export default UserManagementSection
