export enum LISTING_TYPE {
  SERVICE = 'service',
  EQUIPMENT = 'equipment',
  PACKAGE = 'package'
}

export enum DELIVERY_OPTION {
  VENDOR_LOCATION = 'vendor_location',
  CUSTOMER_LOCATION = 'customer_location',
  PICKUP = 'pickup',
  DELIVERY = 'delivery',
  PICKUP_AND_DELIVERY = 'pickup_and_delivery'
}

export enum RATE_TYPE {
  PERHEAD = 'perHead',
  PERHOUR = 'perHour',
  FIXED = 'fixed'
}

export enum LISTING_FREQUENCY {
  HOURLY = 'hourly',
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  YEARLY = 'yearly'
}

export enum LISTING_STATUS {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  SUSPENDED = 'SUSPENDED',
  REJECTED = 'REJECTED'
}
