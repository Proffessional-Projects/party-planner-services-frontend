# Dispute Management Module

## Table of Contents

1. [Module Overview](#module-overview)
2. [Base Configuration](#base-configuration)
3. [Authentication & Authorization](#authentication--authorization)
4. [API Endpoints Overview](#api-endpoints-overview)
5. [Detailed Endpoint Documentation](#detailed-endpoint-documentation)
6. [Data Models / DTOs](#data-models--dtos)
7. [Validation Rules](#validation-rules)
8. [Pagination, Filtering & Sorting](#pagination-filtering--sorting)
9. [Frontend Integration Notes](#frontend-integration-notes)
10. [Error Handling Guide for FE](#error-handling-guide-for-fe)
11. [Example FE Integration](#example-fe-integration)
12. [Environment Variables & Config](#environment-variables--config)
13. [Changelog / Versioning](#changelog--versioning)

---

## Module Overview

The **Dispute Management Module** handles the complete dispute resolution workflow for bookings in the Party Glow platform. This module enables customers to raise disputes for completed bookings, allows vendors to view disputes related to their bookings, and provides admins with tools to review, resolve, and process refunds for disputes.

### Business Purpose

- **Customer Protection**: Customers can raise disputes within a 2-day window after booking completion if services were not delivered as promised
- **Vendor Transparency**: Vendors can view and track disputes related to their bookings
- **Admin Resolution**: Admins can review disputes, add notes, resolve disputes, and process refunds (partial or full) via Stripe

### Real-World Use Cases

1. **Customer raises a dispute** when a vendor doesn't show up or delivers substandard service
2. **Vendor monitors disputes** to understand customer concerns and improve service quality
3. **Admin reviews disputes** to make fair decisions and process refunds when necessary
4. **System automatically checks eligibility** before allowing dispute creation to prevent invalid disputes

### Who Should Use This Module

- **Frontend (Customer App)**: Customers need to check eligibility, create disputes, and view their dispute status
- **Frontend (Vendor App)**: Vendors need to view disputes related to their bookings
- **Frontend (Admin Dashboard)**: Admins need full CRUD access to manage disputes, resolve them, and process refunds
- **Mobile Apps**: All three user types (Customer, Vendor, Admin) can access dispute features via mobile

---

## Base Configuration

### Base API URL

```
http://localhost:8080/disputes
```

**Note**: Replace `localhost:8080` with your actual server URL in production.

### API Versioning

Currently, there is no API versioning. All endpoints use the base path `/disputes`.

### Required Headers

All endpoints require the following headers:

```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

### Authentication Method

**JWT Bearer Token Authentication** is required for all endpoints.

- Token is obtained from the `/auth/login` endpoint
- Token must be included in the `Authorization` header as `Bearer <token>`
- Token expiration: 7 days (as per `ACCESS_TOKEN_VALIDITY`)

---

## Authentication & Authorization

### How Authentication Works

1. User logs in via `/auth/login` and receives a JWT token
2. Frontend stores the token (typically in localStorage or secure storage)
3. Frontend includes the token in the `Authorization` header for all dispute API calls
4. Backend validates the token and extracts user information (userId, role)

### Required Roles/Permissions Per Endpoint

| Endpoint                                       | Customer          | Vendor            | Admin             |
| ---------------------------------------------- | ----------------- | ----------------- | ----------------- |
| `POST /disputes`                               | ✅                | ❌                | ❌                |
| `GET /disputes/booking/:bookingId/eligibility` | ✅                | ❌                | ❌                |
| `GET /disputes`                                | ✅ (own disputes) | ✅ (own disputes) | ✅ (all disputes) |
| `GET /disputes/:id`                            | ✅ (own disputes) | ✅ (own disputes) | ✅ (all disputes) |
| `GET /disputes/booking/:bookingId`             | ✅ (own booking)  | ✅ (own booking)  | ✅ (all bookings) |
| `PATCH /disputes/:id`                          | ❌                | ❌                | ✅                |
| `POST /disputes/:id/resolve`                   | ❌                | ❌                | ✅                |
| `POST /disputes/:id/refund`                    | ❌                | ❌                | ✅                |

### Token Format

The JWT token contains:

- `id`: User ID (MongoDB ObjectId)
- `role`: User role (`customer`, `vendor`, or `admin`)
- `email`: User email
- `iat`: Issued at timestamp
- `exp`: Expiration timestamp

### Token Expiration Behavior

- Token expires after 7 days
- When token expires, frontend receives `401 Unauthorized`
- Frontend should redirect user to login page and clear stored token

---

## API Endpoints Overview

| Endpoint                                   | HTTP Method | Description                                 | Auth Required |
| ------------------------------------------ | ----------- | ------------------------------------------- | ------------- |
| `/disputes`                                | POST        | Create a new dispute                        | ✅ Customer   |
| `/disputes/booking/:bookingId/eligibility` | GET         | Check if customer can open a dispute        | ✅ Customer   |
| `/disputes`                                | GET         | Get disputes with filters and pagination    | ✅ All Roles  |
| `/disputes/:id`                            | GET         | Get dispute by ID                           | ✅ All Roles  |
| `/disputes/booking/:bookingId`             | GET         | Get dispute by booking ID                   | ✅ All Roles  |
| `/disputes/:id`                            | PATCH       | Update dispute (admin only)                 | ✅ Admin      |
| `/disputes/:id/resolve`                    | POST        | Resolve dispute without refund (admin only) | ✅ Admin      |
| `/disputes/:id/refund`                     | POST        | Process refund for dispute (admin only)     | ✅ Admin      |

---

## Detailed Endpoint Documentation

### 1. Create Dispute

**Endpoint Title**: Create a New Dispute

**URL**: `/disputes`

**Method**: `POST`

**Description**: Customer opens a dispute for a completed booking within the 2-day window. Comments are mandatory. The system automatically validates eligibility before creating the dispute.

**Authorization Required**: ✅ Yes (Customer role only)

#### Request

**Headers**:

```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

**Request Body Schema**:

```json
{
  "bookingId": "string (MongoDB ObjectId)",
  "comments": "string (min 10 characters)"
}
```

**Field Descriptions**:

| Field       | Type   | Required | Constraints               | Description                                               |
| ----------- | ------ | -------- | ------------------------- | --------------------------------------------------------- |
| `bookingId` | string | ✅ Yes   | Valid MongoDB ObjectId    | The ID of the completed booking to dispute                |
| `comments`  | string | ✅ Yes   | Min length: 10 characters | Customer's explanation of why they're opening the dispute |

**Example Request**:

```json
{
  "bookingId": "507f1f77bcf86cd799439011",
  "comments": "The service was not delivered as promised. The vendor did not show up at the agreed time."
}
```

#### Response

**Success Response Structure**:

```json
{
  "data": {
    "_id": "string",
    "bookingId": "ObjectId",
    "customerId": {
      "_id": "ObjectId",
      "name": "string",
      "email": "string",
      "phone": "string"
    },
    "vendorId": {
      "_id": "ObjectId",
      "name": "string",
      "email": "string",
      "businessName": "string"
    },
    "comments": "string",
    "status": "open",
    "disputeDeadline": "ISO 8601 date",
    "createdAt": "ISO 8601 date",
    "updatedAt": "ISO 8601 date"
  },
  "status": 201,
  "message": "Dispute created successfully"
}
```

**HTTP Status Codes**:

- `201 Created`: Dispute created successfully
- `400 Bad Request`: Validation error or eligibility check failed
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User is not a customer
- `404 Not Found`: Booking not found
- `500 Internal Server Error`: Server error

**Example Success Response**:

```json
{
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "bookingId": "507f1f77bcf86cd799439011",
    "customerId": {
      "_id": "507f1f77bcf86cd799439013",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890"
    },
    "vendorId": {
      "_id": "507f1f77bcf86cd799439014",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "businessName": "Party Services Co"
    },
    "comments": "The service was not delivered as promised. The vendor did not show up at the agreed time.",
    "status": "open",
    "disputeDeadline": "2024-01-15T10:00:00.000Z",
    "createdAt": "2024-01-13T10:00:00.000Z",
    "updatedAt": "2024-01-13T10:00:00.000Z"
  },
  "status": 201,
  "message": "Dispute created successfully"
}
```

**Error Responses**:

| Error Code | Error Message                                                                                 | Description                                           |
| ---------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `400`      | `Booking not found`                                                                           | The booking ID doesn't exist                          |
| `400`      | `Cannot open dispute for a booking that is not completed`                                     | Booking status is not completed                       |
| `400`      | `Cannot open dispute for an unpaid booking`                                                   | Booking payment status is not paid                    |
| `400`      | `The dispute window has expired. Disputes must be opened within 2 days of booking completion` | More than 2 days have passed since booking completion |
| `400`      | `A dispute already exists for this booking`                                                   | A dispute was already created for this booking        |
| `400`      | `Comments are required when opening a dispute`                                                | Comments field is missing or empty                    |
| `400`      | `Comments must be at least 10 characters long`                                                | Comments validation failed                            |

---

### 2. Check Dispute Eligibility

**Endpoint Title**: Check Dispute Eligibility

**URL**: `/disputes/booking/:bookingId/eligibility`

**Method**: `GET`

**Description**: Check if a customer can open a dispute for a specific booking. Returns eligibility status and remaining time window. This endpoint should be called before showing the "Open Dispute" button to the customer.

**Authorization Required**: ✅ Yes (Customer role only)

#### Request

**Headers**:

```http
Authorization: Bearer <jwt-token>
```

**Path Parameters**:

| Parameter   | Type   | Required | Description                             |
| ----------- | ------ | -------- | --------------------------------------- |
| `bookingId` | string | ✅ Yes   | The booking ID to check eligibility for |

**Example Request**:

```http
GET /disputes/booking/507f1f77bcf86cd799439011/eligibility
Authorization: Bearer <jwt-token>
```

#### Response

**Success Response Structure**:

```json
{
  "data": {
    "eligible": "boolean",
    "disputeDeadline": "ISO 8601 date (if eligible)",
    "remainingTime": {
      "hours": "number",
      "minutes": "number",
      "totalMs": "number"
    },
    "disputeWindowDays": 2,
    "reason": "string (if not eligible)"
  },
  "status": 200,
  "message": "Dispute eligibility checked successfully"
}
```

**HTTP Status Codes**:

- `200 OK`: Eligibility check completed
- `400 Bad Request`: Booking not eligible (see reason in response)
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User is not the booking owner
- `404 Not Found`: Booking not found
- `500 Internal Server Error`: Server error

**Example Success Response (Eligible)**:

```json
{
  "data": {
    "eligible": true,
    "disputeDeadline": "2024-01-15T10:00:00.000Z",
    "remainingTime": {
      "hours": 36,
      "minutes": 45,
      "totalMs": 132300000
    },
    "disputeWindowDays": 2
  },
  "status": 200,
  "message": "Dispute eligibility checked successfully"
}
```

**Example Success Response (Not Eligible)**:

```json
{
  "data": {
    "eligible": false,
    "reason": "The dispute window has expired. Disputes must be opened within 2 days of booking completion",
    "disputeDeadline": "2024-01-10T10:00:00.000Z",
    "completedAt": "2024-01-08T10:00:00.000Z"
  },
  "status": 200,
  "message": "Dispute eligibility checked successfully"
}
```

**Error Responses**:

| Error Code | Error Message                                   | Description                       |
| ---------- | ----------------------------------------------- | --------------------------------- |
| `403`      | `You are not authorized to access this dispute` | Customer doesn't own this booking |
| `404`      | `Booking not found`                             | The booking ID doesn't exist      |

---

### 3. Get Disputes

**Endpoint Title**: Get Disputes with Pagination and Filtering

**URL**: `/disputes`

**Method**: `GET`

**Description**: Retrieve disputes based on user role. Customers see their disputes, vendors see disputes on their bookings, and admins can see all disputes and filter by vendorId or customerId. Supports status filtering, search, and sorting.

**Authorization Required**: ✅ Yes (All roles)

#### Request

**Headers**:

```http
Authorization: Bearer <jwt-token>
```

**Query Parameters**:

| Parameter    | Type   | Required | Default  | Description                                                                |
| ------------ | ------ | -------- | -------- | -------------------------------------------------------------------------- |
| `page`       | number | ❌ No    | `1`      | Page number (minimum: 1)                                                   |
| `limit`      | number | ❌ No    | `10`     | Items per page (minimum: 1)                                                |
| `status`     | string | ❌ No    | -        | Filter by status: `open`, `under_review`, `resolved`, `refunded`, `closed` |
| `vendorId`   | string | ❌ No    | -        | Filter by vendor ID (admin only)                                           |
| `customerId` | string | ❌ No    | -        | Filter by customer ID (admin only)                                         |
| `bookingId`  | string | ❌ No    | -        | Filter by booking ID                                                       |
| `sort`       | string | ❌ No    | `newest` | Sort order: `newest`, `oldest`, `status_priority`                          |
| `search`     | string | ❌ No    | -        | Search in comments, resolution, or admin notes                             |

**Example Request**:

```http
GET /disputes?page=1&limit=10&status=open&sort=newest&search=vendor
Authorization: Bearer <jwt-token>
```

#### Response

**Success Response Structure**:

```json
{
  "data": {
    "disputes": [
      {
        "_id": "string",
        "bookingId": {
          "_id": "ObjectId",
          "listingTitle": "string",
          "price": "number",
          "date": "ISO 8601 date",
          "status": "string",
          "paymentStatus": "string"
        },
        "customerId": {
          "_id": "ObjectId",
          "name": "string",
          "email": "string",
          "phone": "string"
        },
        "vendorId": {
          "_id": "ObjectId",
          "name": "string",
          "email": "string",
          "businessName": "string"
        },
        "comments": "string",
        "status": "string",
        "adminNotes": "string (optional)",
        "resolution": "string (optional)",
        "resolvedAt": "ISO 8601 date (optional)",
        "resolvedBy": "ObjectId (optional)",
        "isRefunded": "boolean",
        "refundAmount": "number (optional)",
        "refundedAt": "ISO 8601 date (optional)",
        "disputeDeadline": "ISO 8601 date",
        "createdAt": "ISO 8601 date",
        "updatedAt": "ISO 8601 date"
      }
    ],
    "counts": {
      "total": "number",
      "open": "number",
      "underReview": "number",
      "resolved": "number",
      "refunded": "number",
      "closed": "number"
    },
    "pagination": {
      "currentPage": "number",
      "totalPages": "number",
      "totalItems": "number",
      "itemsPerPage": "number",
      "hasNextPage": "boolean",
      "hasPrevPage": "boolean"
    }
  },
  "status": 200,
  "message": "Disputes retrieved successfully"
}
```

**HTTP Status Codes**:

- `200 OK`: Disputes retrieved successfully
- `401 Unauthorized`: Missing or invalid JWT token
- `500 Internal Server Error`: Server error

**Example Success Response**:

```json
{
  "data": {
    "disputes": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "bookingId": {
          "_id": "507f1f77bcf86cd799439011",
          "listingTitle": "Wedding DJ Package",
          "price": 500,
          "date": "2024-01-10T18:00:00.000Z",
          "status": "completed",
          "paymentStatus": "paid"
        },
        "customerId": {
          "_id": "507f1f77bcf86cd799439013",
          "name": "John Doe",
          "email": "john@example.com",
          "phone": "+1234567890"
        },
        "vendorId": {
          "_id": "507f1f77bcf86cd799439014",
          "name": "Jane Smith",
          "email": "jane@example.com",
          "businessName": "Party Services Co"
        },
        "comments": "The vendor did not show up at the agreed time.",
        "status": "open",
        "disputeDeadline": "2024-01-15T10:00:00.000Z",
        "createdAt": "2024-01-13T10:00:00.000Z",
        "updatedAt": "2024-01-13T10:00:00.000Z"
      }
    ],
    "counts": {
      "total": 5,
      "open": 2,
      "underReview": 1,
      "resolved": 1,
      "refunded": 1,
      "closed": 0
    },
    "pagination": {
      "currentPage": 1,
      "totalPages": 1,
      "totalItems": 5,
      "itemsPerPage": 10,
      "hasNextPage": false,
      "hasPrevPage": false
    }
  },
  "status": 200,
  "message": "Disputes retrieved successfully"
}
```

**Error Responses**:

| Error Code | Error Message     | Description                                                                   |
| ---------- | ----------------- | ----------------------------------------------------------------------------- |
| `400`      | Validation errors | Invalid query parameters (e.g., invalid MongoDB ObjectId, invalid enum value) |

---

### 4. Get Dispute by ID

**Endpoint Title**: Get Dispute by ID

**URL**: `/disputes/:id`

**Method**: `GET`

**Description**: Retrieve detailed information about a specific dispute including booking details, involved users, and resolution status. Customers and vendors can only access their own disputes, while admins can access any dispute.

**Authorization Required**: ✅ Yes (All roles)

#### Request

**Headers**:

```http
Authorization: Bearer <jwt-token>
```

**Path Parameters**:

| Parameter | Type   | Required | Description    |
| --------- | ------ | -------- | -------------- |
| `id`      | string | ✅ Yes   | The dispute ID |

**Example Request**:

```http
GET /disputes/507f1f77bcf86cd799439012
Authorization: Bearer <jwt-token>
```

#### Response

**Success Response Structure**:

```json
{
  "data": {
    "_id": "string",
    "bookingId": {
      "_id": "ObjectId",
      "listingId": {
        "_id": "ObjectId",
        "title": "string",
        "category": "string",
        "listingType": "string",
        "rate": "number"
      },
      "listingTitle": "string",
      "price": "number",
      "date": "ISO 8601 date",
      "status": "string",
      "paymentStatus": "string"
    },
    "customerId": {
      "_id": "ObjectId",
      "name": "string",
      "email": "string",
      "phone": "string"
    },
    "vendorId": {
      "_id": "ObjectId",
      "name": "string",
      "email": "string",
      "businessName": "string",
      "phone": "string"
    },
    "comments": "string",
    "status": "string",
    "adminNotes": "string (optional)",
    "resolution": "string (optional)",
    "resolvedAt": "ISO 8601 date (optional)",
    "resolvedBy": {
      "_id": "ObjectId",
      "name": "string",
      "email": "string"
    } | null,
    "isRefunded": "boolean",
    "refundId": "string (optional)",
    "refundAmount": "number (optional)",
    "refundedAt": "ISO 8601 date (optional)",
    "disputeDeadline": "ISO 8601 date",
    "createdAt": "ISO 8601 date",
    "updatedAt": "ISO 8601 date"
  },
  "status": 200,
  "message": "Dispute retrieved successfully"
}
```

**HTTP Status Codes**:

- `200 OK`: Dispute retrieved successfully
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User is not authorized to access this dispute
- `404 Not Found`: Dispute not found
- `500 Internal Server Error`: Server error

**Example Success Response**:

```json
{
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "bookingId": {
      "_id": "507f1f77bcf86cd799439011",
      "listingId": {
        "_id": "507f1f77bcf86cd799439015",
        "title": "Wedding DJ Package",
        "category": "Music & Entertainment",
        "listingType": "service",
        "rate": 100
      },
      "listingTitle": "Wedding DJ Package",
      "price": 500,
      "date": "2024-01-10T18:00:00.000Z",
      "status": "completed",
      "paymentStatus": "paid"
    },
    "customerId": {
      "_id": "507f1f77bcf86cd799439013",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890"
    },
    "vendorId": {
      "_id": "507f1f77bcf86cd799439014",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "businessName": "Party Services Co",
      "phone": "+0987654321"
    },
    "comments": "The vendor did not show up at the agreed time.",
    "status": "open",
    "disputeDeadline": "2024-01-15T10:00:00.000Z",
    "createdAt": "2024-01-13T10:00:00.000Z",
    "updatedAt": "2024-01-13T10:00:00.000Z"
  },
  "status": 200,
  "message": "Dispute retrieved successfully"
}
```

**Error Responses**:

| Error Code | Error Message                                   | Description                                                 |
| ---------- | ----------------------------------------------- | ----------------------------------------------------------- |
| `403`      | `You are not authorized to access this dispute` | User is not the customer, vendor, or admin for this dispute |
| `404`      | `Dispute not found`                             | The dispute ID doesn't exist                                |

---

### 5. Get Dispute by Booking ID

**Endpoint Title**: Get Dispute by Booking ID

**URL**: `/disputes/booking/:bookingId`

**Method**: `GET`

**Description**: Retrieve dispute information for a specific booking. Useful for checking if a booking already has a dispute before showing the "Open Dispute" button.

**Authorization Required**: ✅ Yes (All roles)

#### Request

**Headers**:

```http
Authorization: Bearer <jwt-token>
```

**Path Parameters**:

| Parameter   | Type   | Required | Description                           |
| ----------- | ------ | -------- | ------------------------------------- |
| `bookingId` | string | ✅ Yes   | The booking ID to get the dispute for |

**Example Request**:

```http
GET /disputes/booking/507f1f77bcf86cd799439011
Authorization: Bearer <jwt-token>
```

#### Response

**Success Response Structure**: Same as "Get Dispute by ID" endpoint.

**HTTP Status Codes**:

- `200 OK`: Dispute retrieved successfully
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User is not authorized to access this dispute
- `404 Not Found`: Dispute not found for this booking
- `500 Internal Server Error`: Server error

**Error Responses**: Same as "Get Dispute by ID" endpoint.

---

### 6. Update Dispute (Admin Only)

**Endpoint Title**: Update a Dispute

**URL**: `/disputes/:id`

**Method**: `PATCH`

**Description**: Admin can update dispute status and add notes. Cannot update resolved or refunded disputes.

**Authorization Required**: ✅ Yes (Admin role only)

#### Request

**Headers**:

```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

**Path Parameters**:

| Parameter | Type   | Required | Description              |
| --------- | ------ | -------- | ------------------------ |
| `id`      | string | ✅ Yes   | The dispute ID to update |

**Request Body Schema**:

```json
{
  "status": "string (optional, enum)",
  "adminNotes": "string (optional)"
}
```

**Field Descriptions**:

| Field        | Type   | Required | Constraints                                                    | Description                              |
| ------------ | ------ | -------- | -------------------------------------------------------------- | ---------------------------------------- |
| `status`     | string | ❌ No    | Enum: `open`, `under_review`, `resolved`, `refunded`, `closed` | Update dispute status                    |
| `adminNotes` | string | ❌ No    | -                                                              | Admin's internal notes about the dispute |

**Example Request**:

```json
{
  "status": "under_review",
  "adminNotes": "Contacted both parties for clarification"
}
```

#### Response

**Success Response Structure**: Same as "Get Dispute by ID" endpoint.

**HTTP Status Codes**:

- `200 OK`: Dispute updated successfully
- `400 Bad Request`: Cannot update resolved/refunded dispute or invalid status transition
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User is not an admin
- `404 Not Found`: Dispute not found
- `500 Internal Server Error`: Server error

**Error Responses**:

| Error Code | Error Message                            | Description                                      |
| ---------- | ---------------------------------------- | ------------------------------------------------ |
| `400`      | `This dispute has already been resolved` | Dispute is already resolved, refunded, or closed |
| `400`      | `Invalid status transition for dispute`  | Invalid status value or transition               |

---

### 7. Resolve Dispute (Admin Only)

**Endpoint Title**: Resolve a Dispute

**URL**: `/disputes/:id/resolve`

**Method**: `POST`

**Description**: Admin marks the dispute as resolved without refund. Customer and vendor will be notified via notifications. The dispute status changes to `resolved`.

**Authorization Required**: ✅ Yes (Admin role only)

#### Request

**Headers**:

```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

**Path Parameters**:

| Parameter | Type   | Required | Description               |
| --------- | ------ | -------- | ------------------------- |
| `id`      | string | ✅ Yes   | The dispute ID to resolve |

**Request Body Schema**:

```json
{
  "resolution": "string (required)",
  "adminNotes": "string (optional)"
}
```

**Field Descriptions**:

| Field        | Type   | Required | Constraints | Description                                |
| ------------ | ------ | -------- | ----------- | ------------------------------------------ |
| `resolution` | string | ✅ Yes   | -           | Resolution message explaining the decision |
| `adminNotes` | string | ❌ No    | -           | Additional admin notes (internal)          |

**Example Request**:

```json
{
  "resolution": "After reviewing the case, we have determined the service was delivered as promised.",
  "adminNotes": "Customer was satisfied with the resolution"
}
```

#### Response

**Success Response Structure**: Same as "Get Dispute by ID" endpoint, with `status: "resolved"` and `resolvedAt` populated.

**HTTP Status Codes**:

- `200 OK`: Dispute resolved successfully
- `400 Bad Request`: Dispute already resolved/refunded
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User is not an admin
- `404 Not Found`: Dispute not found
- `500 Internal Server Error`: Server error

**Error Responses**:

| Error Code | Error Message                            | Description                                      |
| ---------- | ---------------------------------------- | ------------------------------------------------ |
| `400`      | `This dispute has already been resolved` | Dispute is already resolved, refunded, or closed |

---

### 8. Refund Dispute (Admin Only)

**Endpoint Title**: Refund a Dispute

**URL**: `/disputes/:id/refund`

**Method**: `POST`

**Description**: Admin processes a refund for the customer. Can be partial or full refund. Payment will be refunded via Stripe. Customer and vendor will be notified. The dispute status changes to `refunded`.

**Authorization Required**: ✅ Yes (Admin role only)

#### Request

**Headers**:

```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

**Path Parameters**:

| Parameter | Type   | Required | Description              |
| --------- | ------ | -------- | ------------------------ |
| `id`      | string | ✅ Yes   | The dispute ID to refund |

**Request Body Schema**:

```json
{
  "refundAmount": "number (optional)",
  "resolution": "string (required)",
  "adminNotes": "string (optional)"
}
```

**Field Descriptions**:

| Field          | Type   | Required | Constraints             | Description                                                      |
| -------------- | ------ | -------- | ----------------------- | ---------------------------------------------------------------- |
| `refundAmount` | number | ❌ No    | Must be ≤ booking price | Partial refund amount. If not provided, full refund is processed |
| `resolution`   | string | ✅ Yes   | -                       | Resolution message explaining the refund decision                |
| `adminNotes`   | string | ❌ No    | -                       | Additional admin notes (internal)                                |

**Example Request (Full Refund)**:

```json
{
  "resolution": "Full refund processed due to service not being delivered."
}
```

**Example Request (Partial Refund)**:

```json
{
  "refundAmount": 50.0,
  "resolution": "Partial refund processed due to partial service delivery.",
  "adminNotes": "Vendor failed to respond within 24 hours"
}
```

#### Response

**Success Response Structure**: Same as "Get Dispute by ID" endpoint, with:

- `status: "refunded"`
- `isRefunded: true`
- `refundId`: Stripe refund ID
- `refundAmount`: Refunded amount
- `refundedAt`: Refund timestamp
- `resolvedAt`: Resolution timestamp

**HTTP Status Codes**:

- `200 OK`: Refund processed successfully
- `400 Bad Request`: Dispute already refunded/resolved or no payment found
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User is not an admin
- `404 Not Found`: Dispute not found
- `500 Internal Server Error`: Stripe refund failed or server error

**Example Success Response**:

```json
{
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "status": "refunded",
    "isRefunded": true,
    "refundId": "re_1ABC123def456GHI789",
    "refundAmount": 500,
    "refundedAt": "2024-01-14T10:00:00.000Z",
    "resolution": "Full refund processed due to service not being delivered.",
    "resolvedAt": "2024-01-14T10:00:00.000Z",
    "resolvedBy": {
      "_id": "507f1f77bcf86cd799439016",
      "name": "Admin User",
      "email": "admin@example.com"
    }
    // ... other fields
  },
  "status": 200,
  "message": "Dispute refunded successfully"
}
```

**Error Responses**:

| Error Code | Error Message                            | Description                              |
| ---------- | ---------------------------------------- | ---------------------------------------- |
| `400`      | `This dispute has already been refunded` | Dispute is already refunded              |
| `400`      | `This dispute has already been resolved` | Dispute is already resolved or closed    |
| `400`      | `No payment found for this booking`      | Booking doesn't have a payment ID        |
| `500`      | `Failed to process refund`               | Stripe refund failed (check Stripe logs) |

---

## Data Models / DTOs

### Dispute Object (Response)

```typescript
interface Dispute {
  _id: string // MongoDB ObjectId
  bookingId: Booking | ObjectId // Reference to Booking
  customerId: User | ObjectId // Reference to Customer User
  vendorId: User | ObjectId // Reference to Vendor User
  comments: string // Customer's dispute comments (min 10 chars)
  status: DisputeStatus // Current status
  adminNotes?: string // Admin's internal notes
  resolution?: string // Resolution message (if resolved/refunded)
  resolvedAt?: Date // Resolution timestamp
  resolvedBy?: User | ObjectId // Admin who resolved it
  isRefunded: boolean // Whether refund was processed
  refundId?: string // Stripe refund ID
  refundAmount?: number // Refunded amount
  refundedAt?: Date // Refund timestamp
  disputeDeadline: Date // Deadline to open dispute (2 days after completion)
  createdAt: Date // Creation timestamp
  updatedAt: Date // Last update timestamp
}
```

### CreateDisputeDto (Request)

```typescript
interface CreateDisputeDto {
  bookingId: string // MongoDB ObjectId (required)
  comments: string // Min 10 characters (required)
}
```

### UpdateDisputeDto (Request)

```typescript
interface UpdateDisputeDto {
  status?: DisputeStatus // Optional: Update status
  adminNotes?: string // Optional: Admin notes
}
```

### ResolveDisputeDto (Request)

```typescript
interface ResolveDisputeDto {
  resolution: string // Required: Resolution message
  adminNotes?: string // Optional: Admin notes
}
```

### RefundDisputeDto (Request)

```typescript
interface RefundDisputeDto {
  refundAmount?: number // Optional: Partial refund amount (defaults to full)
  resolution: string // Required: Resolution message
  adminNotes?: string // Optional: Admin notes
}
```

### GetDisputesDto (Query Parameters)

```typescript
interface GetDisputesDto {
  page?: number // Default: 1, Min: 1
  limit?: number // Default: 10, Min: 1
  status?: DisputeStatus // Optional: Filter by status
  vendorId?: string // Optional: Filter by vendor (admin only)
  customerId?: string // Optional: Filter by customer (admin only)
  bookingId?: string // Optional: Filter by booking
  sort?: DisputeSort // Default: 'newest'
  search?: string // Optional: Search in comments/resolution/notes
}
```

### Enums

```typescript
enum DisputeStatus {
  OPEN = 'open',
  UNDER_REVIEW = 'under_review',
  RESOLVED = 'resolved',
  REFUNDED = 'refunded',
  CLOSED = 'closed'
}

enum DisputeSort {
  NEWEST = 'newest',
  OLDEST = 'oldest',
  STATUS_PRIORITY = 'status_priority'
}
```

### Pagination Response

```typescript
interface PaginationResponse {
  disputes: Dispute[]
  counts: {
    total: number
    open: number
    underReview: number
    resolved: number
    refunded: number
    closed: number
  }
  pagination: {
    currentPage: number
    totalPages: number
    totalItems: number
    itemsPerPage: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}
```

### Eligibility Response

```typescript
interface EligibilityResponse {
  eligible: boolean
  disputeDeadline?: Date // If eligible
  remainingTime?: {
    // If eligible
    hours: number
    minutes: number
    totalMs: number
  }
  disputeWindowDays: number // Always 2
  reason?: string // If not eligible
  existingDisputeId?: string // If dispute already exists
  completedAt?: Date // If window expired
}
```

---

## Validation Rules

### Create Dispute

| Field       | Required | Type   | Constraints               | Validation Rules                   |
| ----------- | -------- | ------ | ------------------------- | ---------------------------------- |
| `bookingId` | ✅ Yes   | string | Valid MongoDB ObjectId    | Must be 24 hex characters          |
| `comments`  | ✅ Yes   | string | Min length: 10 characters | Cannot be empty or whitespace only |

### Update Dispute

| Field        | Required | Type   | Constraints                                                    | Validation Rules         |
| ------------ | -------- | ------ | -------------------------------------------------------------- | ------------------------ |
| `status`     | ❌ No    | string | Enum: `open`, `under_review`, `resolved`, `refunded`, `closed` | Must be valid enum value |
| `adminNotes` | ❌ No    | string | -                                                              | No length limit          |

### Resolve Dispute

| Field        | Required | Type   | Constraints | Validation Rules |
| ------------ | -------- | ------ | ----------- | ---------------- |
| `resolution` | ✅ Yes   | string | -           | Cannot be empty  |
| `adminNotes` | ❌ No    | string | -           | No length limit  |

### Refund Dispute

| Field          | Required | Type   | Constraints             | Validation Rules                     |
| -------------- | -------- | ------ | ----------------------- | ------------------------------------ |
| `refundAmount` | ❌ No    | number | Must be ≤ booking price | If provided, must be positive number |
| `resolution`   | ✅ Yes   | string | -                       | Cannot be empty                      |
| `adminNotes`   | ❌ No    | string | -                       | No length limit                      |

### Get Disputes Query Parameters

| Field        | Required | Type   | Constraints                                                    | Validation Rules                             |
| ------------ | -------- | ------ | -------------------------------------------------------------- | -------------------------------------------- |
| `page`       | ❌ No    | number | Min: 1                                                         | Default: 1                                   |
| `limit`      | ❌ No    | number | Min: 1                                                         | Default: 10                                  |
| `status`     | ❌ No    | string | Enum: `open`, `under_review`, `resolved`, `refunded`, `closed` | Must be valid enum value                     |
| `vendorId`   | ❌ No    | string | Valid MongoDB ObjectId                                         | Admin only                                   |
| `customerId` | ❌ No    | string | Valid MongoDB ObjectId                                         | Admin only                                   |
| `bookingId`  | ❌ No    | string | Valid MongoDB ObjectId                                         | -                                            |
| `sort`       | ❌ No    | string | Enum: `newest`, `oldest`, `status_priority`                    | Default: `newest`                            |
| `search`     | ❌ No    | string | -                                                              | Searches in comments, resolution, adminNotes |

### Backend-Side Validations (FE Should Be Aware)

1. **Dispute Window**: Disputes can only be opened within **2 days** (48 hours) after booking completion
2. **Booking Status**: Booking must be `completed` (not `new_requests` or `in_progress`)
3. **Payment Status**: Booking must have `paymentStatus: "paid"`
4. **Duplicate Disputes**: Only one dispute per booking is allowed
5. **Status Transitions**:
   - Cannot update/resolve/refund disputes that are already `resolved`, `refunded`, or `closed`
   - Cannot refund a dispute that is already refunded
6. **Refund Amount**: If `refundAmount` is provided, it must be ≤ booking price
7. **Authorization**:
   - Customers can only access disputes for their own bookings
   - Vendors can only access disputes for bookings on their listings
   - Admins can access all disputes

---

## Pagination, Filtering & Sorting

### Pagination Parameters

| Parameter | Type   | Default | Description             |
| --------- | ------ | ------- | ----------------------- |
| `page`    | number | `1`     | Page number (1-indexed) |
| `limit`   | number | `10`    | Items per page          |

**Pagination Response**:

```json
{
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 47,
    "itemsPerPage": 10,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### Default Limits

- **Default page**: `1`
- **Default limit**: `10`
- **Minimum page**: `1`
- **Minimum limit**: `1`
- **No maximum limit** (but recommended to keep ≤ 100 for performance)

### Sorting Fields

| Sort Option       | Description                                         | Sort Logic                   |
| ----------------- | --------------------------------------------------- | ---------------------------- |
| `newest`          | Newest disputes first                               | `createdAt: -1` (descending) |
| `oldest`          | Oldest disputes first                               | `createdAt: 1` (ascending)   |
| `status_priority` | Open disputes first, then under review, then others | `status: 1, createdAt: -1`   |

### Filtering Options

| Filter       | Type     | Description                                | Role Restrictions |
| ------------ | -------- | ------------------------------------------ | ----------------- |
| `status`     | enum     | Filter by dispute status                   | All roles         |
| `vendorId`   | ObjectId | Filter by vendor ID                        | Admin only        |
| `customerId` | ObjectId | Filter by customer ID                      | Admin only        |
| `bookingId`  | ObjectId | Filter by booking ID                       | All roles         |
| `search`     | string   | Search in comments, resolution, adminNotes | All roles         |

**Note**: Role-based filtering is automatic:

- **Customers**: Automatically filtered to their own disputes
- **Vendors**: Automatically filtered to disputes on their bookings
- **Admins**: See all disputes (can further filter by `vendorId` or `customerId`)

---

## Frontend Integration Notes

### Recommended FE Data Flow

#### 1. Check Eligibility Before Showing "Open Dispute" Button

```typescript
// Before showing the dispute button, check eligibility
const checkEligibility = async (bookingId: string) => {
  const response = await fetch(`/disputes/booking/${bookingId}/eligibility`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  const data = await response.json()

  if (data.data.eligible) {
    // Show "Open Dispute" button
    // Display countdown: data.data.remainingTime
  } else {
    // Hide button or show reason: data.data.reason
  }
}
```

#### 2. Create Dispute Flow

```typescript
// Step 1: Check eligibility (already done above)
// Step 2: Show dispute form with comments field
// Step 3: Submit dispute
const createDispute = async (bookingId: string, comments: string) => {
  const response = await fetch('/disputes', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ bookingId, comments })
  })

  if (response.ok) {
    // Show success message
    // Redirect to dispute detail page or disputes list
  } else {
    // Handle error (see Error Handling section)
  }
}
```

#### 3. Display Disputes List

```typescript
// Fetch disputes with filters
const getDisputes = async (filters: {
  page?: number
  limit?: number
  status?: string
  sort?: string
  search?: string
}) => {
  const queryParams = new URLSearchParams(filters)
  const response = await fetch(`/disputes?${queryParams}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  const data = await response.json()
  // Use data.data.disputes for list
  // Use data.data.counts for status badges
  // Use data.data.pagination for pagination UI
}
```

### State Management Considerations

1. **Dispute List State**: Store disputes, counts, and pagination separately

   ```typescript
   interface DisputeState {
     disputes: Dispute[]
     counts: StatusCounts
     pagination: PaginationInfo
     loading: boolean
     error: string | null
   }
   ```

2. **Eligibility State**: Cache eligibility checks per booking (TTL: 5 minutes)

   ```typescript
   interface EligibilityCache {
     [bookingId: string]: {
       eligible: boolean
       expiresAt: number
     }
   }
   ```

3. **Real-time Updates**: Consider polling or WebSocket for dispute status updates (especially for vendors/admins)

### Edge Cases FE Must Handle

1. **Dispute Window Expired**: Show message: "The dispute window has expired. Disputes must be opened within 2 days of booking completion."
2. **Dispute Already Exists**: Show existing dispute link instead of "Open Dispute" button
3. **Booking Not Completed**: Hide dispute button until booking is completed
4. **Booking Not Paid**: Show message: "Cannot open dispute for an unpaid booking"
5. **Token Expired**: Redirect to login and clear stored token
6. **Network Errors**: Show retry button with exponential backoff
7. **Partial Refund**: Display refund amount vs booking price clearly
8. **Status Changes**: Update UI when admin resolves/refunds dispute (polling or WebSocket)

### Retry Logic, Debouncing, and Caching

1. **Retry Logic**:
   - Retry failed requests (except 4xx errors) with exponential backoff
   - Max 3 retries for network errors
   - Don't retry on 401/403/404 errors

2. **Debouncing**:
   - Debounce search input in disputes list (300ms delay)
   - Debounce eligibility checks if user navigates quickly between bookings

3. **Caching**:
   - Cache eligibility checks for 5 minutes per booking
   - Cache dispute list for 30 seconds (invalidate on create/update)
   - Cache dispute detail for 1 minute (invalidate on update)

### Best Practices for Consuming This Module

1. **Always Check Eligibility First**: Don't show "Open Dispute" button without checking eligibility
2. **Validate Comments Length**: Frontend should validate `comments.length >= 10` before submission
3. **Handle Loading States**: Show loading indicators during API calls
4. **Display Countdown**: Show remaining time for dispute window if eligible
5. **Status Badges**: Use color-coded badges for dispute statuses:
   - `open`: Red/Orange
   - `under_review`: Yellow
   - `resolved`: Blue
   - `refunded`: Green
   - `closed`: Gray
6. **Role-Based UI**:
   - Customers: Show "Open Dispute" button, view own disputes
   - Vendors: View disputes on their bookings, no action buttons
   - Admins: Full CRUD access, resolve/refund buttons
7. **Error Messages**: Display user-friendly error messages (see Error Handling section)
8. **Notifications**: Listen for dispute-related notifications and update UI accordingly

---

## Error Handling Guide for FE

### Global Error Response Format

All error responses follow this structure:

```json
{
  "data": null | object,
  "status": number,
  "message": "string"
}
```

**Note**: Some validation errors may return `data` with validation details:

```json
{
  "data": {
    "errors": [
      {
        "field": "comments",
        "message": "Comments must be at least 10 characters long"
      }
    ]
  },
  "status": 400,
  "message": "Validation failed"
}
```

### HTTP Status Codes

| Status Code | Meaning               | FE Action                                       |
| ----------- | --------------------- | ----------------------------------------------- |
| `200`       | Success               | Process response data                           |
| `201`       | Created               | Show success message, redirect or refresh       |
| `400`       | Bad Request           | Display error message, highlight invalid fields |
| `401`       | Unauthorized          | Clear token, redirect to login                  |
| `403`       | Forbidden             | Show "Access Denied" message                    |
| `404`       | Not Found             | Show "Not Found" message                        |
| `500`       | Internal Server Error | Show generic error, offer retry                 |

### How FE Should Map Errors to UI

#### 1. Validation Errors (400)

```typescript
if (response.status === 400) {
  const error = await response.json()

  // Check for field-specific errors
  if (error.data?.errors) {
    error.data.errors.forEach((err) => {
      // Highlight field: err.field
      // Show message: err.message
    })
  } else {
    // Show general error: error.message
  }
}
```

#### 2. Authentication Errors (401)

```typescript
if (response.status === 401) {
  // Clear stored token
  localStorage.removeItem('token')
  // Redirect to login
  router.push('/login')
  // Show message: "Your session has expired. Please log in again."
}
```

#### 3. Authorization Errors (403)

```typescript
if (response.status === 403) {
  // Show error message
  showError("You don't have permission to access this resource.")
  // Optionally redirect to home
}
```

#### 4. Not Found Errors (404)

```typescript
if (response.status === 404) {
  // Show "Not Found" message
  showError('The requested dispute was not found.')
  // Optionally redirect to disputes list
}
```

#### 5. Server Errors (500)

```typescript
if (response.status === 500) {
  // Show generic error
  showError('Something went wrong. Please try again later.')
  // Offer retry button
}
```

### Common Mistakes & How to Avoid Them

1. **❌ Not Checking Eligibility Before Showing Button**
   - ✅ Always call `/eligibility` endpoint first
   - ✅ Cache eligibility result for 5 minutes

2. **❌ Not Validating Comments Length on Frontend**
   - ✅ Validate `comments.length >= 10` before submission
   - ✅ Show character count indicator

3. **❌ Not Handling Token Expiration**
   - ✅ Check for `401` status on all API calls
   - ✅ Clear token and redirect to login

4. **❌ Not Handling Duplicate Dispute Creation**
   - ✅ Check for `DISPUTE_ALREADY_EXISTS` error
   - ✅ Show existing dispute link instead of error

5. **❌ Not Updating UI After Status Changes**
   - ✅ Poll dispute status every 30 seconds (or use WebSocket)
   - ✅ Update dispute list when returning from detail page

6. **❌ Not Handling Partial Refunds Correctly**
   - ✅ Display both `refundAmount` and booking `price`
   - ✅ Show percentage refunded if partial

7. **❌ Not Debouncing Search Input**
   - ✅ Debounce search input by 300ms
   - ✅ Cancel pending requests when new search is made

8. **❌ Not Caching Eligibility Checks**
   - ✅ Cache eligibility results per booking
   - ✅ Invalidate cache when dispute is created

---

## Example FE Integration

### TypeScript/React Example

```typescript
// types/dispute.types.ts
export interface Dispute {
  _id: string;
  bookingId: Booking | string;
  customerId: User | string;
  vendorId: User | string;
  comments: string;
  status: 'open' | 'under_review' | 'resolved' | 'refunded' | 'closed';
  adminNotes?: string;
  resolution?: string;
  resolvedAt?: string;
  resolvedBy?: User | string;
  isRefunded: boolean;
  refundId?: string;
  refundAmount?: number;
  refundedAt?: string;
  disputeDeadline: string;
  createdAt: string;
  updatedAt: string;
}

export interface EligibilityResponse {
  eligible: boolean;
  disputeDeadline?: string;
  remainingTime?: {
    hours: number;
    minutes: number;
    totalMs: number;
  };
  disputeWindowDays: number;
  reason?: string;
  existingDisputeId?: string;
}

// services/dispute.service.ts
import { API_BASE_URL } from '../config';

export class DisputeService {
  private baseUrl = `${API_BASE_URL}/disputes`;

  async checkEligibility(bookingId: string, token: string): Promise<EligibilityResponse> {
    const response = await fetch(`${this.baseUrl}/booking/${bookingId}/eligibility`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to check eligibility');
    }

    const data = await response.json();
    return data.data;
  }

  async createDispute(bookingId: string, comments: string, token: string): Promise<Dispute> {
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ bookingId, comments })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create dispute');
    }

    const data = await response.json();
    return data.data;
  }

  async getDisputes(params: {
    page?: number;
    limit?: number;
    status?: string;
    sort?: string;
    search?: string;
  }, token: string) {
    const queryParams = new URLSearchParams(
      Object.entries(params).reduce((acc, [key, value]) => {
        if (value !== undefined) acc[key] = String(value);
        return acc;
      }, {} as Record<string, string>)
    );

    const response = await fetch(`${this.baseUrl}?${queryParams}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch disputes');
    }

    return await response.json();
  }

  async getDisputeById(disputeId: string, token: string): Promise<Dispute> {
    const response = await fetch(`${this.baseUrl}/${disputeId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch dispute');
    }

    const data = await response.json();
    return data.data;
  }
}

// components/DisputeButton.tsx
import React, { useState, useEffect } from 'react';
import { DisputeService } from '../services/dispute.service';
import { EligibilityResponse } from '../types/dispute.types';

interface DisputeButtonProps {
  bookingId: string;
  token: string;
  onDisputeCreated?: () => void;
}

export const DisputeButton: React.FC<DisputeButtonProps> = ({
  bookingId,
  token,
  onDisputeCreated
}) => {
  const [eligibility, setEligibility] = useState<EligibilityResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkEligibility = async () => {
      try {
        const disputeService = new DisputeService();
        const result = await disputeService.checkEligibility(bookingId, token);
        setEligibility(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to check eligibility');
      } finally {
        setLoading(false);
      }
    };

    checkEligibility();
  }, [bookingId, token]);

  if (loading) {
    return <div>Checking eligibility...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  if (!eligibility?.eligible) {
    return (
      <div className="dispute-ineligible">
        <p>{eligibility?.reason || 'Cannot open dispute'}</p>
        {eligibility?.existingDisputeId && (
          <a href={`/disputes/${eligibility.existingDisputeId}`}>
            View Existing Dispute
          </a>
        )}
      </div>
    );
  }

  const formatRemainingTime = () => {
    if (!eligibility.remainingTime) return '';
    const { hours, minutes } = eligibility.remainingTime;
    return `${hours}h ${minutes}m remaining`;
  };

  return (
    <div className="dispute-eligible">
      <p>You can open a dispute. {formatRemainingTime()}</p>
      <button onClick={() => {/* Open dispute modal */}}>
        Open Dispute
      </button>
    </div>
  );
};

// components/DisputeForm.tsx
import React, { useState } from 'react';
import { DisputeService } from '../services/dispute.service';

interface DisputeFormProps {
  bookingId: string;
  token: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export const DisputeForm: React.FC<DisputeFormProps> = ({
  bookingId,
  token,
  onSuccess,
  onCancel
}) => {
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (comments.trim().length < 10) {
      setError('Comments must be at least 10 characters long');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const disputeService = new DisputeService();
      await disputeService.createDispute(bookingId, comments.trim(), token);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create dispute');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="comments">Describe the issue (min 10 characters)</label>
        <textarea
          id="comments"
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          minLength={10}
          required
          rows={5}
        />
        <div className="char-count">
          {comments.length}/10 characters
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="form-actions">
        <button type="button" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" disabled={submitting || comments.trim().length < 10}>
          {submitting ? 'Submitting...' : 'Submit Dispute'}
        </button>
      </div>
    </form>
  );
};
```

### JavaScript/Axios Example

```javascript
// services/disputeService.js
import axios from 'axios'

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080'

export const disputeService = {
  async checkEligibility(bookingId, token) {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/disputes/booking/${bookingId}/eligibility`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )
      return response.data.data
    } catch (error) {
      if (error.response?.status === 401) {
        // Handle token expiration
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
      throw error
    }
  },

  async createDispute(bookingId, comments, token) {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/disputes`,
        { bookingId, comments },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )
      return response.data.data
    } catch (error) {
      if (error.response?.status === 400) {
        // Handle validation errors
        const errorMessage = error.response.data.message
        throw new Error(errorMessage)
      }
      if (error.response?.status === 401) {
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
      throw error
    }
  },

  async getDisputes(params, token) {
    try {
      const response = await axios.get(`${API_BASE_URL}/disputes`, {
        params,
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      return response.data.data
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
      throw error
    }
  }
}
```

---

## Environment Variables & Config

### Required Environment Variables

The Dispute module requires the following environment variables (set at application level):

| Variable            | Description                              | Example                               |
| ------------------- | ---------------------------------------- | ------------------------------------- |
| `STRIPE_SECRET_KEY` | Stripe secret key for processing refunds | `sk_test_...` or `sk_live_...`        |
| `MONGODB_URI`       | MongoDB connection string                | `mongodb://localhost:27017/partyglow` |
| `JWT_SECRET`        | JWT secret for token validation          | `your-secret-key`                     |

### Optional Configs

| Variable   | Description                          | Default       |
| ---------- | ------------------------------------ | ------------- |
| `PORT`     | Server port                          | `8080`        |
| `NODE_ENV` | Environment (development/production) | `development` |

### Feature Flags

Currently, there are no feature flags for the Dispute module. All features are enabled by default.

### Frontend Environment Variables

Frontend should configure:

```env
REACT_APP_API_URL=http://localhost:8080
# or
VITE_API_URL=http://localhost:8080
# or
NEXT_PUBLIC_API_URL=http://localhost:8080
```

---

## Changelog / Versioning

### Version 1.0.0 (Current)

**Initial Release** - Complete dispute management system

**Features**:

- ✅ Create dispute (customer)
- ✅ Check dispute eligibility (customer)
- ✅ Get disputes with pagination, filtering, and sorting (all roles)
- ✅ Get dispute by ID (all roles)
- ✅ Get dispute by booking ID (all roles)
- ✅ Update dispute (admin)
- ✅ Resolve dispute (admin)
- ✅ Refund dispute with Stripe integration (admin)
- ✅ Automatic notifications to customers, vendors, and admins
- ✅ Role-based access control
- ✅ 2-day dispute window validation

**Breaking Changes**: None (initial release)

**Known Limitations**:

- Dispute window is fixed at 2 days (not configurable)
- Refunds are processed via Stripe only (no PayPal support yet)
- No dispute escalation workflow
- No dispute comments/threading (only initial comments)

---

## Additional Resources

- **Swagger Documentation**: Available at `/api-docs` when server is running
- **Related Modules**:
  - [Booking Module](../booking/README.md) - For booking status and completion
  - [Notifications Module](../notifications/README.md) - For dispute-related notifications
  - [Stripe Module](../stripe/README.md) - For refund processing

---

## Support

For questions or issues related to the Dispute module:

1. Check the Swagger documentation at `/api-docs`
2. Review error messages in the API responses
3. Contact the backend team for technical support

---

**Last Updated**: 2024-01-13
**Module Version**: 1.0.0
