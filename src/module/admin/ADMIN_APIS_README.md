# Admin APIs Documentation

## Overview

This document provides comprehensive documentation for all Admin APIs in the Party Glow backend system. Admin APIs allow administrators to manage users, vendors, listings, view analytics, and handle platform operations.

**Base URL:** `/admin` (for admin-specific endpoints)

**Authentication:** All admin endpoints require JWT Bearer token with `ADMIN` role.

**Authorization Header Format:**

```
Authorization: Bearer <jwt-token>
```

---

## Table of Contents

1. [Authentication](#authentication)
2. [User Management](#user-management)
3. [Vendor Management](#vendor-management)
4. [Listing Management](#listing-management)
5. [Dashboard Analytics](#dashboard-analytics)
6. [Booking Management](#booking-management)
7. [Error Responses](#error-responses)
8. [API Summary](#api-summary)

---

## Authentication

### Admin Login

**Endpoint:** `POST /auth/login`

**Description:** Admin authentication using email and password.

**Request Body:**

```json
{
  "email": "admin@partygo.com",
  "password": "securepassword123"
}
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Login successful",
  "data": {
    "token": "jwt-token-here",
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Admin User",
      "email": "admin@partygo.com",
      "role": "ADMIN"
    },
    "requiresOtpVerification": false,
    "emailVerified": true
  }
}
```

### Forgot Password

**Endpoint:** `POST /auth/forgot-password`

**Request Body:**

```json
{
  "email": "admin@partygo.com"
}
```

### Reset Password

**Endpoint:** `POST /auth/reset-password`

**Request Body:**

```json
{
  "token": "reset-token-here",
  "password": "newpassword123"
}
```

---

## User Management

### Get All Users

**Endpoint:** `GET /admin/users`

**Description:** Retrieve all users from the database with advanced filtering and search capabilities.

**Authentication:** Required (Admin role)

**Query Parameters:**

| Parameter | Type   | Required | Description                                                                                     | Example    |
| --------- | ------ | -------- | ----------------------------------------------------------------------------------------------- | ---------- |
| `page`    | number | No       | Page number (default: 1)                                                                        | `1`        |
| `limit`   | number | No       | Items per page (default: 10)                                                                    | `10`       |
| `filter`  | string | No       | Filter by role: `ALL`, `CUSTOMER`, `VENDOR`, `ADMIN` (default: `ALL`)                           | `VENDOR`   |
| `search`  | string | No       | Search across name, email, and business name (case-insensitive partial match)                   | `Amas`     |
| `status`  | string | No       | Filter vendors by status: `ACTIVE`, `INACTIVE`, `PENDING`, `UNAPPROVED`, `VERIFIED`, `REJECTED` | `VERIFIED` |

**Example Request:**

```
GET /admin/users?page=1&limit=10&filter=VENDOR&search=Amas&status=VERIFIED
```

**Success Response (200 OK):**

```json
{
  "data": {
    "users": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "email": "john@example.com",
        "phone": "+1234567890",
        "role": "CUSTOMER",
        "status": "ACTIVE",
        "createdAt": "2024-01-01T00:00:00.000Z"
      },
      {
        "_id": "507f1f77bcf86cd799439012",
        "name": "Jane Vendor",
        "email": "jane@vendor.com",
        "phone": "+1234567890",
        "role": "VENDOR",
        "status": "VERIFIED",
        "businessName": "Jane's Catering",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 45,
      "itemsPerPage": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  },
  "status": 200,
  "message": "Users retrieved successfully"
}
```

### Get User Details

**Endpoint:** `GET /users/:id`

**Description:** Get detailed information about a specific user.

**Authentication:** Required (Admin role)

**Path Parameters:**

| Parameter | Type   | Required | Description |
| --------- | ------ | -------- | ----------- |
| `id`      | string | Yes      | User ID     |

**Success Response (200 OK):**

```json
{
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "role": "CUSTOMER",
    "status": "ACTIVE",
    "avatar": {
      "folderName": "PROFILE",
      "fileName": "user-123-avatar.jpg"
    },
    "bio": "Event planner with 10+ years experience",
    "pinLocation": {
      "latitude": 40.7128,
      "longitude": -74.006,
      "address": "123 Main St, New York, NY 10001"
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "status": 200,
  "message": "User found"
}
```

### Update User

**Endpoint:** `PATCH /users/:id`

**Description:** Admin can update user information.

**Authentication:** Required (Admin role)

**Path Parameters:**

| Parameter | Type   | Required | Description |
| --------- | ------ | -------- | ----------- |
| `id`      | string | Yes      | User ID     |

**Request Body:**

```json
{
  "name": "Updated Name",
  "email": "updated@example.com",
  "phone": "+1234567890",
  "status": "INACTIVE"
}
```

**Available Status Values:**

- `ACTIVE` - User can access the platform
- `INACTIVE` - User is suspended and cannot access the platform

**Success Response (200 OK):**

```json
{
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Updated Name",
    "email": "updated@example.com",
    "status": "INACTIVE",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "status": 200,
  "message": "User updated successfully"
}
```

---

## Vendor Management

### Get Pending Vendor Approvals

**Endpoint:** `GET /admin/vendors/pending`

**Description:** Get all vendors awaiting admin approval.

**Authentication:** Required (Admin role)

**Query Parameters:**

| Parameter | Type   | Required | Description    | Default |
| --------- | ------ | -------- | -------------- | ------- |
| `page`    | number | No       | Page number    | `1`     |
| `limit`   | number | No       | Items per page | `10`    |

**Example Request:**

```
GET /admin/vendors/pending?page=1&limit=10
```

**Success Response (200 OK):**

```json
{
  "data": {
    "vendors": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "Jane Vendor",
        "email": "jane@vendor.com",
        "phone": "+1234567890",
        "role": "VENDOR",
        "status": "UNAPPROVED",
        "businessName": "Jane's Catering Service",
        "pinLocation": {
          "latitude": 40.7128,
          "longitude": -74.006,
          "address": "123 Main St, New York, NY 10001"
        },
        "verificationId": [
          {
            "folderName": "PROFILE",
            "fileName": "verification-id-1.jpg"
          },
          {
            "folderName": "PROFILE",
            "fileName": "verification-id-2.jpg"
          }
        ],
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 1,
      "totalItems": 1,
      "itemsPerPage": 10,
      "hasNextPage": false,
      "hasPrevPage": false
    }
  },
  "status": 200,
  "message": "Pending vendors retrieved successfully"
}
```

### Update Vendor Status

**Endpoint:** `PATCH /admin/vendors/:id/status`

**Description:** Approve or reject a vendor application.

**Authentication:** Required (Admin role)

**Path Parameters:**

| Parameter | Type   | Required | Description |
| --------- | ------ | -------- | ----------- |
| `id`      | string | Yes      | Vendor ID   |

**Request Body:**

```json
{
  "status": "VERIFIED",
  "reason": "Vendor approved after verification"
}
```

**Status Values:**

- `VERIFIED` - Approve the vendor
- `REJECTED` - Reject the vendor application

**Request Body Fields:**

| Field    | Type   | Required | Description                           |
| -------- | ------ | -------- | ------------------------------------- |
| `status` | string | Yes      | New status: `VERIFIED` or `REJECTED`  |
| `reason` | string | No       | Reason or notes for the status change |

**Success Response (200 OK):**

```json
{
  "data": {
    "vendor": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Jane Vendor",
      "email": "jane@vendor.com",
      "role": "VENDOR",
      "status": "VERIFIED",
      "businessName": "Jane's Catering Service",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  },
  "status": 200,
  "message": "Vendor approved successfully"
}
```

---

## Listing Management

### Update Listing Status

**Endpoint:** `PATCH /admin/listings/:id/status`

**Description:** Admin can approve, reject, or suspend vendor listings.

**Authentication:** Required (Admin role)

**Path Parameters:**

| Parameter | Type   | Required | Description |
| --------- | ------ | -------- | ----------- |
| `id`      | string | Yes      | Listing ID  |

**Request Body:**

```json
{
  "status": "APPROVED",
  "reason": "Listing approved after review"
}
```

**Status Values:**

- `APPROVED` - Approve the listing (makes it active)
- `REJECTED` - Reject the listing (makes it inactive)
- `SUSPENDED` - Suspend the listing (makes it inactive)
- `PENDING` - Set listing back to pending status

**Request Body Fields:**

| Field    | Type   | Required | Description                                                   |
| -------- | ------ | -------- | ------------------------------------------------------------- |
| `status` | string | Yes      | New status: `APPROVED`, `REJECTED`, `SUSPENDED`, or `PENDING` |
| `reason` | string | No       | Reason or notes for the status change                         |

**Success Response (200 OK):**

```json
{
  "data": {
    "listing": {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Complete Wedding DJ Package",
      "status": "APPROVED",
      "isActive": true,
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  },
  "status": 200,
  "message": "Listing approved successfully"
}
```

**Note:** When a listing is approved, `isActive` is automatically set to `true`. When rejected or suspended, `isActive` is set to `false`.

---

## Dashboard Analytics

### Get Dashboard Analytics

**Endpoint:** `GET /admin/dashboard`

**Description:** Get comprehensive platform analytics for the admin dashboard.

**Authentication:** Required (Admin role)

**Success Response (200 OK):**

```json
{
  "data": {
    "totalUsers": 1250,
    "totalVendors": 45,
    "totalCustomers": 1205,
    "activeListings": 89,
    "activeBookings": 23,
    "totalRevenue": 15750.5,
    "pendingApprovals": 8,
    "pendingVendors": 3,
    "pendingListings": 5
  },
  "status": 200,
  "message": "Dashboard analytics retrieved successfully"
}
```

**Metrics Explanation:**

| Metric             | Description                                                |
| ------------------ | ---------------------------------------------------------- |
| `totalUsers`       | Total number of registered users (vendors + customers)     |
| `totalVendors`     | Total number of vendor accounts                            |
| `totalCustomers`   | Total number of customer accounts                          |
| `activeListings`   | Number of approved and active listings                     |
| `activeBookings`   | Number of bookings that are not cancelled or completed     |
| `totalRevenue`     | Sum of all paid booking amounts                            |
| `pendingApprovals` | Total pending approvals (pendingVendors + pendingListings) |
| `pendingVendors`   | Number of vendors awaiting approval                        |
| `pendingListings`  | Number of listings awaiting approval                       |

---

## Booking Management

### Get All Bookings

**Endpoint:** `GET /bookings`

**Description:** Admin can view all bookings with advanced filtering. Admin can filter by `vendorId` or `customerId` to see bookings for specific users.

**Authentication:** Required (Admin role)

**Query Parameters:**

| Parameter    | Type   | Required | Description                                                                                        |
| ------------ | ------ | -------- | -------------------------------------------------------------------------------------------------- |
| `page`       | number | No       | Page number (default: 1)                                                                           |
| `limit`      | number | No       | Items per page (default: 10)                                                                       |
| `vendorId`   | string | No       | Filter by vendor ID (admin only)                                                                   |
| `customerId` | string | No       | Filter by customer ID (admin only)                                                                 |
| `startDate`  | string | No       | Filter bookings from this date (ISO format)                                                        |
| `endDate`    | string | No       | Filter bookings until this date (ISO format)                                                       |
| `search`     | string | No       | Search in listing title/description                                                                |
| `sortBy`     | string | No       | Sort option: `most_urgent`, `newest`, `oldest`, `highest_price`, `lowest_price`, `status_priority` |

**Example Request:**

```
GET /bookings?vendorId=507f1f77bcf86cd799439011&page=1&limit=10
```

**Success Response (200 OK):**

```json
{
  "data": {
    "bookings": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "listingId": {
          "_id": "507f1f77bcf86cd799439012",
          "title": "Complete Wedding DJ Package",
          "listingType": "service"
        },
        "customerId": {
          "_id": "507f1f77bcf86cd799439013",
          "name": "John Customer",
          "email": "john@example.com"
        },
        "vendorId": {
          "_id": "507f1f77bcf86cd799439014",
          "name": "Jane Vendor",
          "businessName": "Jane's Entertainment"
        },
        "date": "2024-12-25T00:00:00.000Z",
        "time": "14:00",
        "price": 400,
        "status": "completed",
        "paymentStatus": "paid",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 45,
      "itemsPerPage": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  },
  "status": 200,
  "message": "Bookings retrieved successfully"
}
```

### Get Booking by ID

**Endpoint:** `GET /bookings/:id`

**Description:** Retrieve detailed information about a specific booking.

**Authentication:** Required (Admin role)

**Path Parameters:**

| Parameter | Type   | Required | Description |
| --------- | ------ | -------- | ----------- |
| `id`      | string | Yes      | Booking ID  |

**Success Response (200 OK):**

```json
{
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "listingId": {
      "_id": "507f1f77bcf86cd799439012",
      "title": "Complete Wedding DJ Package",
      "listingType": "service"
    },
    "customerId": {
      "_id": "507f1f77bcf86cd799439013",
      "name": "John Customer",
      "email": "john@example.com"
    },
    "vendorId": {
      "_id": "507f1f77bcf86cd799439014",
      "name": "Jane Vendor",
      "businessName": "Jane's Entertainment"
    },
    "date": "2024-12-25T00:00:00.000Z",
    "time": "14:00",
    "price": 400,
    "status": "completed",
    "paymentStatus": "paid",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "status": 200,
  "message": "Booking found"
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 401 Unauthorized

```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 403 Forbidden

```json
{
  "statusCode": 403,
  "message": "Forbidden"
}
```

### 404 Not Found

```json
{
  "statusCode": 404,
  "message": "Resource not found"
}
```

### 400 Bad Request

```json
{
  "statusCode": 400,
  "message": ["Validation error messages"],
  "error": "Bad Request"
}
```

### 500 Internal Server Error

```json
{
  "statusCode": 500,
  "message": "Internal server error"
}
```

---

## API Summary

| Endpoint                     | Method | Description                           | Auth Required |
| ---------------------------- | ------ | ------------------------------------- | ------------- |
| `/auth/login`                | POST   | Admin login                           | No            |
| `/auth/forgot-password`      | POST   | Request password reset                | No            |
| `/auth/reset-password`       | POST   | Reset password                        | No            |
| `/admin/users`               | GET    | Get all users with filters            | Admin         |
| `/users/:id`                 | GET    | Get user details                      | Admin         |
| `/users/:id`                 | PATCH  | Update user                           | Admin         |
| `/admin/vendors/pending`     | GET    | Get pending vendors                   | Admin         |
| `/admin/vendors/:id/status`  | PATCH  | Update vendor status                  | Admin         |
| `/admin/listings/:id/status` | PATCH  | Update listing status                 | Admin         |
| `/admin/dashboard`           | GET    | Get dashboard analytics               | Admin         |
| `/bookings`                  | GET    | Get all bookings (with admin filters) | Admin         |
| `/bookings/:id`              | GET    | Get booking by ID                     | Admin         |

---

## Important Notes

1. **Authentication**: All admin endpoints (except auth endpoints) require JWT Bearer token with `ADMIN` role.

2. **Status Management**:
   - **Vendor status**: `UNAPPROVED` → `VERIFIED` or `REJECTED`
   - **Listing status**: `PENDING` → `APPROVED`, `SUSPENDED`, or `REJECTED`
   - **User status**: `ACTIVE` ↔ `INACTIVE`

3. **Pagination**: Most list endpoints support pagination with `page` and `limit` parameters.

4. **File Access**: For viewing vendor verification documents or listing images, use the media bucket presigned download URLs.

5. **Analytics**: Dashboard analytics are calculated in real-time from database queries.

6. **Role-based Access**: Ensure all admin operations check for `ADMIN` role in JWT token.

7. **Search Functionality**: The user search endpoint searches across name, email, and business name fields simultaneously.

8. **Booking Filters**: Admin can filter bookings by `vendorId` or `customerId` to view bookings for specific users.

---

## Example Usage

### cURL Examples

#### Get All Users

```bash
curl -X GET "http://localhost:3000/admin/users?page=1&limit=10&filter=VENDOR" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Approve Vendor

```bash
curl -X PATCH "http://localhost:3000/admin/vendors/507f1f77bcf86cd799439011/status" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "VERIFIED",
    "reason": "Vendor approved after verification"
  }'
```

#### Get Dashboard Analytics

```bash
curl -X GET "http://localhost:3000/admin/dashboard" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Update Listing Status

```bash
curl -X PATCH "http://localhost:3000/admin/listings/507f1f77bcf86cd799439011/status" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "APPROVED",
    "reason": "Listing approved after review"
  }'
```

---

## Support

For issues or questions regarding the Admin APIs, please contact the development team.
