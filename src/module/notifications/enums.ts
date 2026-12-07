export enum NotificationType {
  BOOKING_CREATED = 'booking_created',
  BOOKING_CONFIRMED = 'booking_confirmed',
  BOOKING_COMPLETED = 'booking_completed',
  LISTING_APPROVED = 'listing_approved',
  LISTING_REJECTED = 'listing_rejected',
  LISTING_SUSPENDED = 'listing_suspended',
  ADMIN_NEW_USER_REGISTERED = 'admin_new_user_registered',
  ADMIN_NEW_VENDOR_REGISTERED = 'admin_new_vendor_registered',
  ADMIN_NEW_BOOKING_CREATED = 'admin_new_booking_created',
  ADMIN_VENDOR_PROFILE_UPDATED = 'admin_vendor_profile_updated',
  ADMIN_NEW_LISTING_CREATED = 'admin_new_listing_created',
  DISPUTE_OPENED = 'dispute_opened',
  DISPUTE_RESOLVED = 'dispute_resolved',
  DISPUTE_REFUNDED = 'dispute_refunded',
  ADMIN_DISPUTE_OPENED = 'admin_dispute_opened'
}

export enum PAYMENT_STATUS {
  PENDING = 'pending',
  PAID = 'paid',
  FAILED = 'failed'
}
