import React from 'react'
import dayjs from 'dayjs'
import { CheckCircle, MessageCircle, XCircle } from 'lucide-react'

import type { ButtonProps } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { TIME_OPTIONS } from '@/module/availability/constants'
import { FIELDS, USER_ROLE } from '@/module/common/constants/common'
import { defineFormFields } from '@/module/common/form/fieldConfig'
import type { DropdownOption } from '@/module/common/types'
import {
  DELIVERY_OPTION,
  LISTING_TYPE,
  RATE_TYPE
} from '@/module/listing/constants/enums'
import type { CreateListingResponse } from '@/module/listing/types'

import {
  CATEGORY_RATE_TYPE,
  getCategoryRateType,
  PER_HEAD_EQUIPMENT_CATEGORIES
} from '../listing/constants/rateRules'

import type { Booking } from './types'
import { type BookingNextStatusAction, getDeliveryOptionLabel } from './utils'

const { bookings, dashboard, common } = strings

export enum CalendarTab {
  CALENDAR = 'calendar',
  AVAILABILITY = 'availability'
}

export enum BOOKING_MODAL_MODE {
  BOOK_NOW = 'bookNow',
  ADD_TO_CART = 'addToCart',
  EDIT_CART_ITEM = 'editCartItem'
}

export enum BOOKING_STATUS {
  NEW_REQUESTS = 'new_requests',
  CONFIRMED = 'confirmed',
  DELIVERED = 'delivered',
  IN_DISPUTE = 'in_dispute',
  DISPUTE_RESOLVED = 'dispute_resolved',
  REFUNDED = 'refunded',
  CANCELLED = 'cancelled'
  // IN_PROGRESS = 'in_progress',
  // READY_FOR_PICKUP = 'ready_for_pickup',
  // OUT_FOR_DELIVERY = 'out_for_delivery',
  // IN_USE = 'in_use',
  // AWAITING_RETURN = 'awaiting_return',
  // RETURNED = 'returned',
  // COMPLETED = 'completed',
}

export enum BOOKING_SORT {
  MOST_URGENT = 'most_urgent',
  NEWEST = 'newest',
  OLDEST = 'oldest',
  HIGHEST_PRICE = 'highest_price',
  LOWEST_PRICE = 'lowest_price',
  STATUS_PRIORITY = 'status_priority'
}

export const CALENDAR_TABS = [
  {
    id: CalendarTab.CALENDAR,
    label: dashboard.calendar
  },
  {
    id: CalendarTab.AVAILABILITY,
    label: bookings.calendar.availability
  }
]

export const BOOKING_SORT_OPTIONS = [
  {
    label: common.all,
    value: 'ALL'
  },
  {
    label: bookings.sortOptions.mostUrgent,
    value: BOOKING_SORT.MOST_URGENT
  },
  {
    label: bookings.sortOptions.newest,
    value: BOOKING_SORT.NEWEST
  },
  {
    label: bookings.sortOptions.oldest,
    value: BOOKING_SORT.OLDEST
  },
  {
    label: bookings.sortOptions.highestPrice,
    value: BOOKING_SORT.HIGHEST_PRICE
  },
  {
    label: bookings.sortOptions.lowestPrice,
    value: BOOKING_SORT.LOWEST_PRICE
  }
  // {
  //   label: bookings.sortOptions.statusPriority,
  //   value: BOOKING_SORT.STATUS_PRIORITY
  // }
]

export type BookingStatusFilterOption = {
  label: string
  value: BOOKING_STATUS | 'all'
}

export const BOOKING_STATUS_FILTER_OPTIONS: BookingStatusFilterOption[] = [
  { label: common.all, value: 'all' },
  { label: bookings.status.new_requests, value: BOOKING_STATUS.NEW_REQUESTS },
  { label: bookings.status.confirmed, value: BOOKING_STATUS.CONFIRMED },
  { label: bookings.status.delivered, value: BOOKING_STATUS.DELIVERED },
  { label: bookings.status.in_dispute, value: BOOKING_STATUS.IN_DISPUTE },
  {
    label: bookings.status.dispute_resolved,
    value: BOOKING_STATUS.DISPUTE_RESOLVED
  },
  { label: bookings.status.refunded, value: BOOKING_STATUS.REFUNDED },
  { label: bookings.status.cancelled, value: BOOKING_STATUS.CANCELLED }
]

export const BOOKING_STATUS_FILTER_OPTIONS_WITHOUT_NEW_REQUESTS: BookingStatusFilterOption[] =
  BOOKING_STATUS_FILTER_OPTIONS.filter(
    (option) => option.value !== BOOKING_STATUS.NEW_REQUESTS
  )

export type BookingRequestCardDetailItem = {
  label: string
  value: string
  valueClass?: string
}

export const BOOKING_REQUEST_CARD_DETAIL_ITEMS = (
  booking: Booking,
  viewerRole?: USER_ROLE
): BookingRequestCardDetailItem[] => {
  const deliveryLabel = getDeliveryOptionLabel(booking.listingDeliveryOptions)

  const baseItems: BookingRequestCardDetailItem[] = [
    {
      label: bookings.newRequestsSection.card.date,
      value: dayjs(booking.date).format('DD/MM/YYYY')
    },
    { label: bookings.newRequestsSection.card.time, value: booking.time },
    {
      label: bookings.newRequestsSection.card.duration,
      value: booking.duration
    },
    {
      label: bookings.newRequestsSection.card.amount,
      value: `$${booking.price.toFixed(2)}`
    },
    {
      label: bookings.newRequestsSection.card.paymentStatus,
      value: booking.isPaid ? 'Paid' : 'Pending',
      valueClass: booking.isPaid
        ? 'text-white bg-green-600 py-1 px-2 rounded-md !text-[11px]'
        : 'text-white bg-amber-600 py-1 px-2 rounded-md !text-[11px]'
    },
    {
      label: strings.listing.form.fields.deliveryOptions,
      value: deliveryLabel
    },
    {
      label: strings.listing.form.fields.category,
      value: booking.listingId?.category?.join(', ') ?? '-'
    }
  ]

  const partyItems: BookingRequestCardDetailItem[] =
    viewerRole === USER_ROLE.CUSTOMER
      ? [
          {
            label: bookings.newRequestsSection.card.vendorName,
            value:
              booking.vendorId?.businessName || booking.vendorId?.name || '-',
            valueClass: 'font-medium'
          },
          {
            label: bookings.newRequestsSection.card.vendorEmail,
            value: booking.vendorId?.email ?? '-',
            valueClass: 'font-medium'
          }
        ]
      : [
          {
            label: bookings.newRequestsSection.card.customerName,
            value: booking.customerId?.name ?? '-',
            valueClass: 'font-medium'
          },
          {
            label: bookings.newRequestsSection.card.customerPhone,
            value: booking.customerId?.phone ?? '-',
            valueClass: 'font-medium'
          }
        ]

  return [...partyItems, ...baseItems]
}

export const BOOKING_REQUEST_CARD_ACTION_BUTTONS = ({
  viewerRole,
  nextAction,
  nextActionLabel,
  nextAcceptStatus,
  nextDeclineStatus,
  isPending,
  isOpeningChat,
  handleAcceptClick,
  handleDeclineClick,
  handleMessageCustomerClick
}: {
  viewerRole: USER_ROLE | undefined
  nextAction: BookingNextStatusAction | null | undefined
  nextActionLabel: string | null
  nextAcceptStatus: BOOKING_STATUS | null | undefined
  nextDeclineStatus: BOOKING_STATUS | null | undefined
  isPending: boolean
  isOpeningChat: boolean
  handleAcceptClick: () => void
  handleDeclineClick: () => void
  handleMessageCustomerClick: () => void
}): { key: string; show: boolean; props: ButtonProps }[] => [
  {
    key: 'next-action',
    show: viewerRole === USER_ROLE.VENDOR && !!nextAction && !!nextAcceptStatus,
    props: {
      size: 'sm',
      className: 'bg-green-600 hover:bg-green-600/80',
      icon: React.createElement(CheckCircle, { className: 'size-4' }),
      disabled: isPending || !nextAcceptStatus,
      onClick: handleAcceptClick,
      children:
        nextActionLabel === bookings.actions.confirm ? null : nextActionLabel
    }
  },
  {
    key: 'decline',
    show: viewerRole === USER_ROLE.VENDOR && !!nextDeclineStatus,
    props: {
      size: 'sm',
      variant: 'destructive',
      disabled: isPending,
      onClick: handleDeclineClick,
      icon: React.createElement(XCircle, { className: 'size-4' })
    }
  },
  {
    key: 'message',
    show: true,
    props: {
      size: 'sm',
      variant: 'outline',
      onClick: handleMessageCustomerClick,
      disabled: isOpeningChat,
      icon: React.createElement(MessageCircle, { className: 'size-4' })
    }
  }
]

export type BookingModalFormValues = {
  startTime: string
  duration: string
  address?: { address: string; latitude?: number; longitude?: number }
  specialRequests: string
  // Per-head quantity fields
  numberOfHeads?: number
  // Per-item quantity fields for equipment
  numberOfTables?: number
  numberOfSeatings?: number
  numberOfTableLinens?: number
  numberOfPersonLinens?: number
  numberOfTents?: number
  numberOfCanopies?: number
  numberOfSpeakers?: number
  numberOfMicrophones?: number
  numberOfStages?: number
  numberOfFlooring?: number
}

export const BOOKING_MODAL_DEFAULT_VALUES: BookingModalFormValues = {
  startTime: '',
  duration: '',
  address: { address: '', latitude: undefined, longitude: undefined },
  specialRequests: '',
  numberOfHeads: undefined,
  numberOfTables: undefined,
  numberOfSeatings: undefined,
  numberOfTableLinens: undefined,
  numberOfPersonLinens: undefined,
  numberOfTents: undefined,
  numberOfCanopies: undefined,
  numberOfSpeakers: undefined,
  numberOfMicrophones: undefined,
  numberOfStages: undefined,
  numberOfFlooring: undefined
}

/**
 * Generates duration options based on listing's minimum and maximum hours
 */
export const getBookingModalDurationOptions = (
  minimumHours: number,
  maximumHours: number
): DropdownOption[] => {
  const min = Math.max(1, Math.floor(minimumHours))
  const max = Math.max(min, Math.ceil(maximumHours))
  const length = max - min + 1

  return Array.from({ length }, (_, i) => {
    const hours = min + i
    return {
      label: `${hours} ${hours === 1 ? 'hour' : 'hours'}`,
      value: `${hours} hours`
    }
  })
}

export const BOOKING_MODAL_START_TIME_OPTIONS: DropdownOption[] =
  TIME_OPTIONS.map((time) => ({
    label: time,
    value: time
  }))

/**
 * Gets booking form fields configuration based on listing's rate type
 */
export const getBookingModalFieldsConfig = (
  listing: CreateListingResponse,
  availableTimeSlots?: string[]
) => {
  const category = Array.isArray(listing.category)
    ? listing.category[0]
    : listing.category
  const rateTypeConfig = category
    ? getCategoryRateType(category, listing.listingType)
    : null

  const fields: Array<
    Parameters<
      ReturnType<typeof defineFormFields<BookingModalFormValues>>
    >[0][number]
  > = []

  const shouldShowAddressField =
    listing.deliveryOptions === DELIVERY_OPTION.CUSTOMER_LOCATION ||
    listing.deliveryOptions === DELIVERY_OPTION.DELIVERY ||
    listing.deliveryOptions === DELIVERY_OPTION.PICKUP_AND_DELIVERY

  if (shouldShowAddressField) {
    fields.push({
      name: 'address',
      kind: FIELDS.LOCATION,
      label: strings.common.fields.address,
      placeholder: strings.common.fields.addressPlaceholder,
      colSpan: 'full',
      isRequired: true,
      labelClassName: 'font-semibold'
    })
  }

  // Hourly rate: Show startTime and duration
  if (
    rateTypeConfig === CATEGORY_RATE_TYPE.HOURLY_ONLY ||
    (rateTypeConfig === CATEGORY_RATE_TYPE.FIXED_OR_HOURLY &&
      listing.rateType === RATE_TYPE.PERHOUR) ||
    (rateTypeConfig === CATEGORY_RATE_TYPE.HOURLY_OR_PER_HEAD &&
      listing.rateType === RATE_TYPE.PERHOUR)
  ) {
    // Use available time slots if provided, otherwise use all time options
    const timeOptions =
      availableTimeSlots && availableTimeSlots.length > 0
        ? availableTimeSlots.map((time) => ({
            label: time,
            value: time
          }))
        : BOOKING_MODAL_START_TIME_OPTIONS

    fields.push({
      name: 'startTime',
      kind: FIELDS.SELECT,
      label: bookings.modals.bookModal.startTime,
      placeholder: bookings.modals.bookModal.selectTime,
      options: timeOptions,
      isRequired: true,
      labelClassName: 'font-semibold'
    })
    fields.push({
      name: 'duration',
      kind: FIELDS.SELECT,
      label: bookings.modals.bookModal.duration,
      placeholder: bookings.modals.bookModal.durationPlaceholder,
      options: getBookingModalDurationOptions(
        listing.minimumHours,
        listing.maximumHours
      ),
      isRequired: true,
      labelClassName: 'font-semibold'
    })
  }

  // Per-head: Show number of heads
  if (
    rateTypeConfig === CATEGORY_RATE_TYPE.PER_HEAD_ONLY ||
    (rateTypeConfig === CATEGORY_RATE_TYPE.HOURLY_OR_PER_HEAD &&
      listing.rateType === RATE_TYPE.PERHEAD)
  ) {
    // Check if it's equipment with per-item pricing
    if (
      listing.listingType === LISTING_TYPE.EQUIPMENT &&
      category &&
      PER_HEAD_EQUIPMENT_CATEGORIES.has(category)
    ) {
      // Add per-item quantity fields based on category
      switch (category) {
        case 'Tables & Seating':
          fields.push({
            name: 'numberOfTables',
            kind: FIELDS.INPUT,
            label: 'Number of Tables',
            placeholder: 'Enter number of tables',
            inputType: 'number',
            min: 1,
            isRequired: true,
            labelClassName: 'font-semibold'
          })
          fields.push({
            name: 'numberOfSeatings',
            kind: FIELDS.INPUT,
            label: 'Number of Seatings',
            placeholder: 'Enter number of seatings',
            inputType: 'number',
            min: 1,
            isRequired: true,
            labelClassName: 'font-semibold'
          })
          break
        case 'Linens & Tableware':
          fields.push({
            name: 'numberOfTableLinens',
            kind: FIELDS.INPUT,
            label: 'Number of Tables',
            placeholder: 'Enter number of tables',
            inputType: 'number',
            min: 1,
            isRequired: true,
            labelClassName: 'font-semibold'
          })
          fields.push({
            name: 'numberOfPersonLinens',
            kind: FIELDS.INPUT,
            label: 'Number of People',
            placeholder: 'Enter number of people',
            inputType: 'number',
            min: 1,
            isRequired: true,
            labelClassName: 'font-semibold'
          })
          break
        case 'Tents & Canopies':
          fields.push({
            name: 'numberOfTents',
            kind: FIELDS.INPUT,
            label: 'Number of Tents',
            placeholder: 'Enter number of tents',
            inputType: 'number',
            min: 1,
            isRequired: true,
            labelClassName: 'font-semibold'
          })
          fields.push({
            name: 'numberOfCanopies',
            kind: FIELDS.INPUT,
            label: 'Number of Canopies',
            placeholder: 'Enter number of canopies',
            inputType: 'number',
            min: 1,
            isRequired: true,
            labelClassName: 'font-semibold'
          })
          break
        case 'Sound & AV Equipment':
          fields.push({
            name: 'numberOfSpeakers',
            kind: FIELDS.INPUT,
            label: 'Number of Speakers',
            placeholder: 'Enter number of speakers',
            inputType: 'number',
            min: 1,
            isRequired: true,
            labelClassName: 'font-semibold'
          })
          fields.push({
            name: 'numberOfMicrophones',
            kind: FIELDS.INPUT,
            label: 'Number of Microphones',
            placeholder: 'Enter number of microphones',
            inputType: 'number',
            min: 1,
            isRequired: true,
            labelClassName: 'font-semibold'
          })
          break
        case 'Staging & Flooring':
          fields.push({
            name: 'numberOfStages',
            kind: FIELDS.INPUT,
            label: 'Number of Stages',
            placeholder: 'Enter number of stages',
            inputType: 'number',
            min: 1,
            isRequired: true,
            labelClassName: 'font-semibold'
          })
          fields.push({
            name: 'numberOfFlooring',
            kind: FIELDS.INPUT,
            label: 'Number of Flooring Units',
            placeholder: 'Enter number of flooring units',
            inputType: 'number',
            min: 1,
            isRequired: true,
            labelClassName: 'font-semibold'
          })
          break
      }
    } else {
      // Regular per-head field - takes full width when single field
      fields.push({
        name: 'numberOfHeads',
        kind: FIELDS.INPUT,
        label: 'Number of Heads',
        placeholder: 'Enter number of heads',
        inputType: 'number',
        min: 1,
        isRequired: true,
        colSpan: 'full',
        labelClassName: 'font-semibold'
      })
    }
  }

  // Special requests field (always shown)
  fields.push({
    name: 'specialRequests',
    kind: FIELDS.TEXTAREA,
    label: bookings.modals.bookModal.specialRequests,
    placeholder: bookings.modals.bookModal.specialRequestsPlaceholder,
    colSpan: 'full',
    labelClassName: 'font-semibold'
  })

  return defineFormFields<BookingModalFormValues>()(fields)
}
