import { useEffect, useMemo, useState } from 'react'
import { type Resolver, useForm, useWatch } from 'react-hook-form'
import dayjs from 'dayjs'
import { Calendar as CalendarIcon } from 'lucide-react'

import Modal from '@/components/core/Modal'
import Typography from '@/components/core/Typography'
import FormFieldRenderer from '@/components/fields/FormFieldRenderer'
import { Calendar } from '@/components/ui/calendar'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import {
  BOOKING_MODAL_DEFAULT_VALUES,
  BOOKING_MODAL_MODE,
  type BookingModalFormValues,
  getBookingModalFieldsConfig
} from '@/module/bookings/constants'
import { useCreateBooking } from '@/module/bookings/hooks'
import { getBookingModalSchema } from '@/module/bookings/schema'
import {
  buildEquipmentLineItems,
  calculateSummaryRate,
  calculateTotalPrice,
  createBookingPayloadFromForm,
  isBookingFormValid,
  resolveRateTypeFlags,
  shouldRequireAddress
} from '@/module/bookings/utils'
import {
  extractVendorAvailability,
  getAvailableTimeSlots,
  isDateAvailable
} from '@/module/bookings/utils/vendorAvailability'
import { useAddToCart, useUpdateCartItem } from '@/module/cart/hooks'
import type { CartItem } from '@/module/cart/types'
import {
  buildCartPayload,
  buildUpdateCartPayload,
  getPrimaryButtonConfig,
  prefillBookingFormFromCartItem
} from '@/module/cart/utils'
import { LISTING_TYPE } from '@/module/listing/constants/enums'
import { PER_HEAD_EQUIPMENT_CATEGORIES } from '@/module/listing/constants/rateRules'
import type { CreateListingResponse } from '@/module/listing/types'
import { zodResolver } from '@hookform/resolvers/zod'

import BookingModalListingInfo from './BookingModalListingInfo'
import BookingModalSummary from './BookingModalSummary'

const { bookings } = strings

interface BookingModalProps {
  isOpen: boolean
  onClose: () => void
  listing: CreateListingResponse
  onSuccess?: () => void
  mode?: BOOKING_MODAL_MODE
  cartItem?: CartItem
}

const BookingModal = ({
  isOpen,
  onClose,
  listing,
  onSuccess,
  mode = BOOKING_MODAL_MODE.BOOK_NOW,
  cartItem
}: BookingModalProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>()
  const [visibleMonth, setVisibleMonth] = useState<Date>(new Date())
  const [showDateError, setShowDateError] = useState(false)

  const form = useForm<BookingModalFormValues>({
    resolver: zodResolver(
      getBookingModalSchema(listing)
    ) as unknown as Resolver<BookingModalFormValues>,
    defaultValues: BOOKING_MODAL_DEFAULT_VALUES,
    mode: 'onChange'
  })

  const { control, formState, trigger } = form
  const watched = useWatch({ control }) as BookingModalFormValues

  useEffect(() => {
    if (mode !== BOOKING_MODAL_MODE.EDIT_CART_ITEM || !cartItem) return

    const { date, values } = prefillBookingFormFromCartItem(cartItem)
    setSelectedDate(date)
    if (date) setVisibleMonth(date)
    form.reset(values)
  }, [mode, cartItem, form])

  const mutationConfig = {
    onSuccess: () => {
      onSuccess?.()
      handleClose()
    }
  }

  const { mutateAsync: createBooking, isPending: isCreatingBooking } =
    useCreateBooking(mutationConfig)

  const { mutateAsync: addToCart, isPending: isAddingToCart } =
    useAddToCart(mutationConfig)

  const { mutateAsync: updateCartItem, isPending: isUpdatingCart } =
    useUpdateCartItem(mutationConfig)

  const handleClose = () => {
    setSelectedDate(undefined)
    setVisibleMonth(new Date())
    setShowDateError(false)
    form.reset(BOOKING_MODAL_DEFAULT_VALUES)
    onClose()
  }

  const handleMonthChange = (date?: Date) => {
    if (!date) return

    const currentMonth = dayjs().startOf('month')
    const selectedMonth = dayjs(date).startOf('month')

    // If user tries to go before current month → snap to current month
    if (selectedMonth.isBefore(currentMonth)) {
      setVisibleMonth(currentMonth.toDate())
      return
    }

    // Otherwise allow navigation
    setVisibleMonth(selectedMonth.toDate())
  }

  const rateTypeFlags = useMemo(() => resolveRateTypeFlags(listing), [listing])
  const { category, isFixedRate, isHourlyRate, isPerHeadRate } = rateTypeFlags

  const categoryString = Array.isArray(category) ? category[0] : category

  // Get vendor availability from either listing.vendorAvailability or listing.vendorId
  const vendorAvailability = useMemo(
    () =>
      extractVendorAvailability(listing.vendorId, listing.vendorAvailability),
    [listing.vendorId, listing.vendorAvailability]
  )

  // Get available time slots for the selected date
  const availableTimeSlots = useMemo(() => {
    if (!selectedDate || !isHourlyRate) return undefined
    return getAvailableTimeSlots(selectedDate, vendorAvailability)
  }, [selectedDate, isHourlyRate, vendorAvailability])

  // Clear startTime if it's not available for the newly selected date
  useEffect(() => {
    if (!selectedDate || !isHourlyRate || !watched.startTime) return

    const availableTimes = availableTimeSlots || []
    if (
      availableTimes.length > 0 &&
      !availableTimes.includes(watched.startTime)
    ) {
      form.setValue('startTime', '')
    }
  }, [selectedDate, availableTimeSlots, isHourlyRate, watched.startTime, form])

  // Get field config with dynamic time options
  const bookingFieldsConfig = useMemo(
    () => getBookingModalFieldsConfig(listing, availableTimeSlots),
    [listing, availableTimeSlots]
  )

  const isEquipmentPerItem =
    listing.listingType === LISTING_TYPE.EQUIPMENT &&
    Boolean(categoryString) &&
    PER_HEAD_EQUIPMENT_CATEGORIES.has(categoryString!)

  const shouldRequireAddressValue = useMemo(
    () => shouldRequireAddress(listing.deliveryOptions),
    [listing.deliveryOptions]
  )

  const priceLineItems = useMemo(() => {
    if (!isPerHeadRate || !isEquipmentPerItem || !categoryString) return []

    return buildEquipmentLineItems({
      category: categoryString,
      quantities: {
        table: watched.numberOfTables || 0,
        chair: watched.numberOfSeatings || 0,
        tableLinens: watched.numberOfTableLinens || 0,
        personLinens: watched.numberOfPersonLinens || 0,
        tent: watched.numberOfTents || 0,
        canopy: watched.numberOfCanopies || 0,
        speaker: watched.numberOfSpeakers || 0,
        microphone: watched.numberOfMicrophones || 0,
        stage: watched.numberOfStages || 0,
        flooring: watched.numberOfFlooring || 0
      },
      prices: listing.perHeadPrices ?? {},
      listing
    })
  }, [watched, isPerHeadRate, isEquipmentPerItem, categoryString, listing])

  /* ---------------------------------- Pricing ---------------------------------- */

  const totalPrice = useMemo(
    () =>
      calculateTotalPrice({
        listing,
        isFixedRate,
        isHourlyRate,
        isPerHeadRate,
        isEquipmentPerItem,
        duration: watched.duration,
        numberOfHeads: watched.numberOfHeads,
        normalizedPerHeadPrices: listing.perHeadPrices ?? {},
        lineItems: priceLineItems
      }),
    [
      listing,
      watched,
      isFixedRate,
      isHourlyRate,
      isPerHeadRate,
      isEquipmentPerItem,
      priceLineItems
    ]
  )

  const { rate, rateType } = useMemo(
    () =>
      calculateSummaryRate({
        listing,
        isFixedRate,
        isHourlyRate,
        isPerHeadRate,
        isEquipmentPerItem
      }),
    [listing, isFixedRate, isHourlyRate, isPerHeadRate, isEquipmentPerItem]
  )

  /* -------------------------------- Validation -------------------------------- */

  const isFormValid = useMemo(
    () =>
      isBookingFormValid({
        selectedDate,
        isFixedRate,
        isHourlyRate,
        isPerHeadRate,
        isEquipmentPerItem,
        values: watched,
        category: categoryString,
        shouldRequireAddress: shouldRequireAddressValue,
        minimumHours: listing.minimumHours,
        maximumHours: listing.maximumHours
      }),
    [
      selectedDate,
      watched,
      isFixedRate,
      isHourlyRate,
      isPerHeadRate,
      isEquipmentPerItem,
      categoryString,
      shouldRequireAddressValue,
      listing
    ]
  )

  const submitPayload = async () => {
    if (!isFormValid || !selectedDate) return null

    return createBookingPayloadFromForm({
      listing,
      values: form.getValues(),
      selectedDate,
      rateTypeFlags: { ...rateTypeFlags, isEquipmentPerItem },
      totalPrice,
      shouldRequireAddress: shouldRequireAddressValue
    })
  }

  const handlePrimaryAction = async () => {
    // Trigger validation for all fields
    const isFormValid = await trigger()

    // Check if date is selected
    if (!selectedDate) {
      setShowDateError(true)
      return
    }
    setShowDateError(false)

    // Also check custom validation (business logic)
    const isCustomValid = isBookingFormValid({
      selectedDate,
      isFixedRate,
      isHourlyRate,
      isPerHeadRate,
      isEquipmentPerItem,
      values: form.getValues(),
      category: categoryString,
      shouldRequireAddress: shouldRequireAddressValue,
      minimumHours: listing.minimumHours,
      maximumHours: listing.maximumHours
    })

    if (!isFormValid || !isCustomValid) {
      return
    }

    const payload = await submitPayload()
    if (!payload) return

    switch (mode) {
      case BOOKING_MODAL_MODE.ADD_TO_CART:
        await addToCart(buildCartPayload(payload))
        return
      case BOOKING_MODAL_MODE.EDIT_CART_ITEM:
        if (!cartItem) return
        await updateCartItem({
          itemId: cartItem._id,
          payload: buildUpdateCartPayload(payload)
        })
        return
      default:
        await createBooking(payload)
    }
  }

  const handleDisabledDate = (date: Date) => {
    const today = dayjs().startOf('day')
    const dateToCheck = dayjs(date).startOf('day')
    if (dateToCheck.isBefore(today)) {
      return true
    }

    // Disable dates when vendor is not available
    const isAvailable = isDateAvailable(date, vendorAvailability)
    return !isAvailable
  }

  return (
    <Modal
      open={isOpen}
      handleCloseModal={handleClose}
      title={bookings.modals.bookModal.title.replace(
        '{{title}}',
        listing.title
      )}
      contentClassName="max-w-2xl max-h-[90vh] overflow-y-auto"
      isDismissible
      primaryBtnLabel={getPrimaryButtonConfig(mode)}
      primaryBtnAction={handlePrimaryAction}
      primaryBtnDisabled={isCreatingBooking || isAddingToCart || isUpdatingCart}
      secondaryBtnDisabled={
        isCreatingBooking || isAddingToCart || isUpdatingCart
      }
      isLoading={isCreatingBooking || isAddingToCart || isUpdatingCart}
      secondaryBtnLabel={bookings.modals.bookModal.cancel}
      secondaryBtnAction={handleClose}
    >
      <div className="flex flex-col gap-4 pt-2">
        <BookingModalListingInfo listing={listing} />

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <CalendarIcon className="size-4" />
            <Typography variant="extraSmall" className="font-semibold">
              {bookings.modals.bookModal.selectDate}{' '}
              <span className="text-destructive">*</span>
            </Typography>
          </div>

          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(date) => {
              setSelectedDate(date)
              if (date) setShowDateError(false)
            }}
            month={visibleMonth}
            onMonthChange={handleMonthChange}
            numberOfMonths={2}
            pagedNavigation
            disabled={handleDisabledDate}
            fromDate={new Date()}
            className={cn(
              'w-full rounded-lg border',
              showDateError && 'border-destructive'
            )}
          />
          {showDateError && (
            <Typography variant="verySmall" className="mt-1 text-destructive">
              {strings.validation.booking.dateRequired}
            </Typography>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {bookingFieldsConfig.map((config) => (
            <FormFieldRenderer
              key={String(config.name)}
              config={config}
              control={control}
              errors={formState.errors}
              form={form}
              fullSpanClassName="md:col-span-2"
            />
          ))}
        </div>

        <BookingModalSummary
          rate={rate}
          duration={watched.duration}
          totalPrice={totalPrice}
          rateType={rateType}
          perHeadPrices={listing.perHeadPrices ?? {}}
          lineItems={priceLineItems.length ? priceLineItems : undefined}
        />
      </div>
    </Modal>
  )
}

export default BookingModal
