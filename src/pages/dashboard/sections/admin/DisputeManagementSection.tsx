import { useCallback, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useSearchParams } from 'react-router-dom'

import { DataTable } from '@/components/core/DataTable'
import ConfirmationModal from '@/components/core/Modal/ConfirmationModal'
import SearchBar from '@/components/core/SearchBar'
import Typography from '@/components/core/Typography'
import Dropdown from '@/components/fields/Dropdown'
import strings from '@/locales/en.json'
import { getInitialDisputeStatusFromSearch } from '@/module/admin/utils'
import {
  DEFAULT_PAGE_SIZE,
  MODAL_STATE
} from '@/module/common/constants/common'
import useDebounce from '@/module/common/hooks/debounce'
import type { DropdownOption } from '@/module/common/types'
import { buildGmailComposeUrl } from '@/module/common/utils/email'
import {
  DISPUTE_SORT,
  DISPUTE_SORT_OPTIONS,
  DISPUTE_STATUS,
  DISPUTE_STATUS_OPTIONS
} from '@/module/dispute/constants'
import {
  useDisputes,
  useRefundDispute,
  useResolveDispute
} from '@/module/dispute/hooks'
import type { Dispute } from '@/module/dispute/types'

import { getDisputeColumns } from './columns/disputeColumns'
import DisputeInformation from './components/DisputeInformation'
import RefundDisputeModal from './components/RefundDisputeModal'

const { disputes } = strings

const STATUS_PARAM = 'status'

const DisputeManagementSection = () => {
  const [, setSearchParams] = useSearchParams()
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<DISPUTE_STATUS | 'all'>(
    getInitialDisputeStatusFromSearch
  )
  const [sortOption, setSortOption] = useState<DISPUTE_SORT | 'all'>('all')
  const [selectedDisputeId, setSelectedDisputeId] = useState<string | null>(
    null
  )
  const [actionDispute, setActionDispute] = useState<Dispute | null>(null)
  const [actionType, setActionType] = useState<'resolve' | 'refund' | null>(
    null
  )

  const debouncedSearch = useDebounce(searchQuery, 500)

  const { data, isLoading } = useDisputes({
    page: currentPage,
    limit: DEFAULT_PAGE_SIZE,
    status: statusFilter === 'all' ? undefined : statusFilter,
    search: debouncedSearch || undefined,
    sort: sortOption === 'all' ? undefined : sortOption
  })

  const totalPages = data?.pagination?.totalPages ?? 1
  const disputesData = data?.disputes ?? []

  const { mutate: resolveDisputeMutation, isPending: isResolving } =
    useResolveDispute({
      onSuccess: () => {
        setActionDispute(null)
        setActionType(null)
      }
    })

  const { mutate: refundDisputeMutation, isPending: isRefunding } =
    useRefundDispute({
      onSuccess: () => {
        setActionDispute(null)
        setActionType(null)
      }
    })

  const handleSearchChange = useMemo(() => {
    return (value: string) => {
      setSearchQuery(value)
      setCurrentPage(1)
    }
  }, [])

  const handleStatusChange = (
    value: DropdownOption['value'] | Array<DropdownOption['value']>
  ) => {
    const next = value as DISPUTE_STATUS | 'all'
    setStatusFilter(next)
    setCurrentPage(1)
    setSearchParams(
      (prev) => {
        const nextParams = new URLSearchParams(prev)
        if (next === 'all') nextParams.delete(STATUS_PARAM)
        else nextParams.set(STATUS_PARAM, next)
        return nextParams
      },
      { replace: true }
    )
  }

  const handleView = useCallback((dispute: Dispute) => {
    setSelectedDisputeId(dispute._id)
  }, [])

  const handleSendEmail = useCallback((dispute?: Dispute) => {
    if (!dispute) return
    const recipients = [
      dispute.customerId?.email,
      dispute.vendorId?.email
    ].filter(Boolean) as string[]

    if (!recipients.length) {
      toast.error('No recipient email found')
      return
    }

    const url = buildGmailComposeUrl({
      to: recipients,
      subject: disputes.actions.emailSubject,
      body: disputes.actions.emailBody
    })
    window.open(url, '_blank', 'noopener,noreferrer')
  }, [])

  const handleResolve = useCallback((dispute?: Dispute) => {
    if (!dispute) return
    setActionDispute(dispute)
    setActionType('resolve')
  }, [])

  const handleRefund = useCallback((dispute?: Dispute) => {
    if (!dispute) return
    setActionDispute(dispute)
    setActionType('refund')
  }, [])

  const handleCloseModal = useCallback(() => {
    setSelectedDisputeId(null)
    setActionDispute(null)
    setActionType(null)
  }, [])

  const handleResolveConfirm = useCallback(
    (adminNotes?: string) => {
      if (!actionDispute || actionType !== 'resolve') return
      const resolutionMessage = adminNotes?.trim() || ''

      resolveDisputeMutation({
        disputeId: actionDispute._id,
        payload: {
          resolution: 'Resolved by admin',
          adminNotes: resolutionMessage
        }
      })
    },
    [actionDispute, actionType, resolveDisputeMutation]
  )

  const columns = useMemo(
    () =>
      getDisputeColumns({
        onView: handleView,
        onSendEmail: handleSendEmail,
        onResolve: handleResolve,
        onRefund: handleRefund
      }),
    [handleView, handleSendEmail, handleResolve, handleRefund]
  )

  return (
    <>
      <section className="space-y-6 pb-4">
        <header>
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <Typography
                variant="title"
                className="text-lg font-semibold text-party-charcoal md:text-2xl"
              >
                {disputes.title}
              </Typography>
              <Typography className="mt-1 text-sm text-party-gray">
                {disputes.subtitle}
              </Typography>
            </div>
          </div>

          <div className="mt-3 flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-center">
            <SearchBar
              value={searchQuery}
              setSearchQuery={handleSearchChange}
              className="w-full"
              placeholder="Search by customer, vendor, booking ID, or listing..."
            />

            <div className="w-full md:w-48">
              <Dropdown
                name="disputeStatusFilter"
                options={DISPUTE_STATUS_OPTIONS}
                value={statusFilter}
                onChange={handleStatusChange}
              />
            </div>

            <div className="w-full md:w-48">
              <Dropdown
                name="disputeSort"
                options={DISPUTE_SORT_OPTIONS}
                value={sortOption}
                onChange={(value) => setSortOption(value as DISPUTE_SORT)}
              />
            </div>
          </div>
        </header>

        <DataTable
          columns={columns}
          data={disputesData}
          loading={isLoading}
          page={currentPage}
          setPage={setCurrentPage}
          pageCount={totalPages}
        />
      </section>

      {selectedDisputeId ? (
        <DisputeInformation
          open={!!selectedDisputeId}
          handleCloseModal={() => setSelectedDisputeId(null)}
          disputeId={selectedDisputeId}
          handleResolve={handleResolve}
          handleRefund={handleRefund}
          handleSendEmail={handleSendEmail}
          isResolving={isResolving}
          isRefunding={isRefunding}
        />
      ) : null}

      <ConfirmationModal
        isOpen={!!actionDispute && actionType === 'resolve'}
        onClose={handleCloseModal}
        state={
          actionType === 'refund' ? MODAL_STATE.WARNING : MODAL_STATE.SUCCESS
        }
        label={
          actionType === 'refund'
            ? disputes.actions.processRefund
            : disputes.actions.resolveDispute
        }
        description={
          actionType === 'refund'
            ? disputes.modal.confirmRefundDescription
            : disputes.modal.confirmResolveDescription
        }
        primaryBtnLabel="Confirm"
        secondaryBtnLabel={strings.common.cancel}
        reasonKey="adminNotes"
        reasonLabel={disputes.modal.adminNotesLabel}
        reasonPlaceholder={disputes.modal.adminNotesPlaceholder}
        primaryBtnAction={handleResolveConfirm}
        loading={actionType === 'resolve' ? isResolving : isRefunding}
      />

      <RefundDisputeModal
        open={!!actionDispute && actionType === 'refund'}
        onClose={handleCloseModal}
        dispute={actionDispute}
        isLoading={isRefunding}
        onConfirm={(payload) => {
          if (!actionDispute) return
          refundDisputeMutation({ disputeId: actionDispute._id, payload })
        }}
      />
    </>
  )
}

export default DisputeManagementSection
