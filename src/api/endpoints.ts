export const ENDPOINTS = {
  SIGN_IN: '/auth/login',
  SIGN_UP: '/auth/signup',
  FORGOT_PASSWORD: '/auth/forgot-password',
  VERIFY_FORGOT_PASSWORD_OTP: '/auth/verify-forgot-password-otp',
  VERIFY_SIGNUP_OTP: '/auth/verify-signup-otp',
  VERIFY_RESET_PASSWORD: '/auth/verify-reset-password',
  CHANGE_PASSWORD: '/auth/change-password',
  VENDOR_ONBOARDING: '/auth/onboarding',
  RESEND_OTP: '/auth/resend-otp',

  // Media
  MEDIA_UPLOAD: '/mediabucket/presign-upload',
  MEDIA_UPLOAD_BULK: '/mediabucket/presign-upload/bulk',
  MEDIA_DOWNLOAD: '/mediabucket/presign-download',
  MEDIA_DOWNLOAD_BULK: '/mediabucket/presign-download/bulk',
  MEDIA_DELETE: '/mediabucket',
  MEDIA_DELETE_BULK: '/mediabucket/bulk',

  // Vendor Listing
  CREATE_LISTING: '/listings',
  GET_ALL_LISTINGS: '/listings',
  GET_VENDOR_LISTINGS: '/listings/my-listings',
  LISTING_ID: '/listings/:id',
  LISTING_TOGGLE_STATUS: '/listings/:id/toggle-status',
  LISTING_TOGGLE_FAVORITE: '/listings/:id/toggle-favorite',
  HAS_CREATED_LISTING: '/listings/has-created',

  // Bookings
  CREATE_BOOKING: '/bookings',
  GET_BOOKINGS: '/bookings',
  MONTH_WISE_BOOKINGS: '/bookings/month-wise',
  BOOKING_ID: '/bookings/:id',
  BOOKING_CHECKOUT: '/bookings/checkout',

  // Cart
  CART_ADD: '/cart/add',
  CART_COUNT: '/cart/count',
  GET_CART: '/cart',
  DELETE_CART_ITEM: '/cart/:id',
  UPDATE_CART_ITEM: '/cart/:id',
  CART_BOOK_ALL: '/cart/book-all',

  // Availability
  GET_AVAILABILITY: '/users/availability',
  TOGGLE_AVAILABILITY: '/users/availability/toggle',
  AVAILABILITY_TIME_SLOTS: '/users/availability/time-slots',

  // Messages sample endpoints
  MESSAGE_THREADS: '/chat/rooms',
  MESSAGE_THREAD_ID: '/messages/threads/:id',
  MESSAGES: `/chat/rooms/:threadId/messages`,
  MARK_THREAD_READ: '/chat/rooms/:threadId/mark-read',
  GET_MESSAGE_ROOMS: '/chat/rooms/user/:id',
  GET_TOTAL_UNREAD_MESSAGES_COUNT: '/chat/unread-counts',

  // Stripe
  STRIPE_ONBOARDING: '/stripe/connected-account/onboarding-link',
  STRIPE_ONBOARDING_STATUS: '/stripe/connected-account/onboarding-status',
  STRIPE_LOGIN_LINK: '/stripe/connected-account/login-link',
  STRIPE_CURRENT_BALANCE: '/stripe/connected-account/current-balance',

  // Notifications
  NOTIFICATIONS: '/notifications/user',
  UNREAD_NOTIFICATIONS_COUNT: '/notifications/unread-count',
  MARK_ALL_NOTIFICATIONS_AS_READ: '/notifications/mark-all-read',
  MARK_NOTIFICATION_AS_READ: '/notifications/mark-read/:id',
  NOTIFICATION_ID: '/notifications/stream/:id',

  // Analytics
  ANALYTICS: '/analytics',

  // Other
  USER: '/users/me',
  USER_BY_ID: '/users/:id',

  // Admin
  ADMIN_USERS: '/admin/users',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_UPDATE_LISTING_STATUS: '/admin/listings/:id/status',
  ADMIN_UPDATE_VENDOR_STATUS: '/admin/vendors/:id/status',

  // Disputes
  DISPUTES: '/disputes',
  DISPUTE_ID: '/disputes/:id',
  DISPUTE_ELIGIBILITY: '/disputes/booking/:bookingId/eligibility',
  DISPUTE_BY_BOOKING_ID: '/disputes/booking/:bookingId',
  DISPUTE_RESOLVE: '/disputes/:id/resolve',
  DISPUTE_REFUND: '/disputes/:id/refund'
}
