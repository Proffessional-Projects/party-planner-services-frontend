# Media Bucket API - Complete Documentation

## Overview

The Media Bucket API provides endpoints for managing file uploads and downloads to/from AWS S3 using presigned URLs. This allows clients to upload and download files directly to/from S3 without exposing AWS credentials.

**Base URL:** `/mediabucket`

**Authentication:** All endpoints require JWT Bearer token authentication (except delete endpoints which may vary).

## Table of Contents

1. [Generate Presigned Upload URL (Single)](#1-generate-presigned-upload-url-single)
2. [Generate Presigned Upload URLs (Bulk)](#2-generate-presigned-upload-urls-bulk)
3. [Generate Presigned Download URL (Single)](#3-generate-presigned-download-url-single)
4. [Generate Presigned Download URLs (Bulk)](#4-generate-presigned-download-urls-bulk)
5. [Delete File](#5-delete-file)
6. [Delete Files (Bulk)](#6-delete-files-bulk)
7. [TypeScript Type Definitions](#typescript-type-definitions)
8. [Usage Examples](#usage-examples)

---

## 1. Generate Presigned Upload URL (Single)

Generate a presigned URL for uploading a single file directly to S3.

### Endpoint

```http
POST /mediabucket/presign-upload
```

### Authentication

✅ **Required** - JWT Bearer Token

```http
Authorization: Bearer <token>
```

### Request

**Request Type (TypeScript)**

```typescript
interface PresignUploadRequest {
  fileName: string // Required: File name including extension
  folderName?: FOLDER_NAME // Optional: Folder where file will be stored
  contentType?: string // Optional: MIME type hint (e.g., 'image/png')
}
```

**Request Body (JSON)**

```json
{
  "fileName": "profile-image.jpg",
  "folderName": "PROFILE",
  "contentType": "image/jpeg"
}
```

**Request Parameters**

| Parameter     | Type          | Required | Description                      | Example               |
| ------------- | ------------- | -------- | -------------------------------- | --------------------- |
| `fileName`    | `string`      | ✅ Yes   | File name including extension    | `"profile-image.jpg"` |
| `folderName`  | `FOLDER_NAME` | ❌ No    | Folder where file will be stored | `"PROFILE"`           |
| `contentType` | `string`      | ❌ No    | MIME type hint for the upload    | `"image/jpeg"`        |

**Folder Name Enum Values**

```typescript
enum FOLDER_NAME {
  PROFILE = 'profile',
  WORKSPACE = 'workspace',
  WORKSPACE_BASE = 'workspace-base',
  ICONS = 'icons'
}
```

### Response

**Success Response (200 OK)**

**Response Type (TypeScript)**

```typescript
interface PresignUploadResponse {
  fileName: string // Original file name
  folderName?: string // Folder name if provided
  key: string // S3 object key (folderName/fileName)
  uploadUrl: string // Presigned PUT URL for uploading
  viewUrl: string // Presigned GET URL for viewing (generated automatically)
  expiresIn: number // URL expiration time in seconds
  method: 'PUT' // HTTP method to use with uploadUrl
}
```

**Response Body (JSON)**

```json
{
  "fileName": "profile-image.jpg",
  "folderName": "PROFILE",
  "key": "PROFILE/profile-image.jpg",
  "uploadUrl": "https://s3.amazonaws.com/bucket-name/PROFILE/profile-image.jpg?X-Amz-Algorithm=...",
  "viewUrl": "https://s3.amazonaws.com/bucket-name/PROFILE/profile-image.jpg?X-Amz-Algorithm=...",
  "expiresIn": 3600,
  "method": "PUT"
}
```

### Example Usage

**JavaScript/Fetch**

```typescript
const uploadFile = async (file: File) => {
  // Step 1: Get presigned URL
  const response = await fetch('/mediabucket/presign-upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      fileName: file.name,
      folderName: 'PROFILE',
      contentType: file.type
    })
  })

  const { uploadUrl, viewUrl } = await response.json()

  // Step 2: Upload file directly to S3 using presigned URL
  const uploadResponse = await fetch(uploadUrl, {
    method: 'PUT',
    body: file,
    headers: {
      'Content-Type': file.type
    }
  })

  if (uploadResponse.ok) {
    console.log('File uploaded successfully!')
    console.log('View URL:', viewUrl)
    return viewUrl
  }
}
```

**Axios**

```typescript
import axios from 'axios'

const uploadFile = async (file: File) => {
  // Step 1: Get presigned URL
  const { data } = await axios.post(
    '/mediabucket/presign-upload',
    {
      fileName: file.name,
      folderName: 'PROFILE',
      contentType: file.type
    },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )

  // Step 2: Upload to S3
  await axios.put(data.uploadUrl, file, {
    headers: {
      'Content-Type': file.type
    }
  })

  return data.viewUrl
}
```

---

## 2. Generate Presigned Upload URLs (Bulk)

Generate presigned URLs for uploading multiple files directly to S3.

### Endpoint

```http
POST /mediabucket/presign-upload/bulk
```

### Authentication

✅ **Required** - JWT Bearer Token

### Request

**Request Type (TypeScript)**

```typescript
interface BulkPresignUploadRequest {
  fileNames: string[] // Required: Array of file names (must be unique)
  folderName?: FOLDER_NAME // Optional: Folder where files will be stored
  contentType?: string // Optional: MIME type hint for all files
}
```

**Request Body (JSON)**

```json
{
  "fileNames": ["image1.jpg", "image2.jpg", "image3.jpg"],
  "folderName": "PROFILE",
  "contentType": "image/jpeg"
}
```

**Request Parameters**

| Parameter     | Type          | Required | Description                       | Example                        |
| ------------- | ------------- | -------- | --------------------------------- | ------------------------------ |
| `fileNames`   | `string[]`    | ✅ Yes   | Array of unique file names        | `["image1.jpg", "image2.jpg"]` |
| `folderName`  | `FOLDER_NAME` | ❌ No    | Folder where files will be stored | `"PROFILE"`                    |
| `contentType` | `string`      | ❌ No    | MIME type hint for all files      | `"image/jpeg"`                 |

### Response

**Success Response (200 OK)**

**Response Type (TypeScript)**

```typescript
interface BulkPresignUploadResponse extends Array<PresignUploadResponse> {}
```

**Response Body (JSON)**

```json
[
  {
    "fileName": "image1.jpg",
    "folderName": "PROFILE",
    "key": "PROFILE/image1.jpg",
    "uploadUrl": "https://s3.amazonaws.com/...",
    "viewUrl": "https://s3.amazonaws.com/...",
    "expiresIn": 3600,
    "method": "PUT"
  },
  {
    "fileName": "image2.jpg",
    "folderName": "PROFILE",
    "key": "PROFILE/image2.jpg",
    "uploadUrl": "https://s3.amazonaws.com/...",
    "viewUrl": "https://s3.amazonaws.com/...",
    "expiresIn": 3600,
    "method": "PUT"
  },
  {
    "fileName": "image3.jpg",
    "folderName": "PROFILE",
    "key": "PROFILE/image3.jpg",
    "uploadUrl": "https://s3.amazonaws.com/...",
    "viewUrl": "https://s3.amazonaws.com/...",
    "expiresIn": 3600,
    "method": "PUT"
  }
]
```

### Example Usage

```typescript
const uploadMultipleFiles = async (files: File[]) => {
  const fileNames = files.map((file) => file.name)

  // Step 1: Get presigned URLs for all files
  const response = await fetch('/mediabucket/presign-upload/bulk', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      fileNames,
      folderName: 'PROFILE',
      contentType: 'image/jpeg'
    })
  })

  const presignedUrls = await response.json()

  // Step 2: Upload all files to S3
  const uploadPromises = presignedUrls.map(
    (presigned: PresignUploadResponse, index: number) => {
      return fetch(presigned.uploadUrl, {
        method: 'PUT',
        body: files[index],
        headers: {
          'Content-Type': files[index].type
        }
      })
    }
  )

  await Promise.all(uploadPromises)

  // Return view URLs
  return presignedUrls.map((p: PresignUploadResponse) => p.viewUrl)
}
```

---

## 3. Generate Presigned Download URL (Single)

Generate a presigned URL for downloading/viewing a single file from S3.

### Endpoint

```http
POST /mediabucket/presign-download
```

### Authentication

✅ **Required** - JWT Bearer Token

### Request

**Request Type (TypeScript)**

```typescript
interface PresignDownloadRequest {
  fileName: string // Required: File name including extension
  folderName?: FOLDER_NAME // Optional: Folder where file resides
}
```

**Request Body (JSON)**

```json
{
  "fileName": "profile-image.jpg",
  "folderName": "PROFILE"
}
```

**Request Parameters**

| Parameter    | Type          | Required | Description                   | Example               |
| ------------ | ------------- | -------- | ----------------------------- | --------------------- |
| `fileName`   | `string`      | ✅ Yes   | File name including extension | `"profile-image.jpg"` |
| `folderName` | `FOLDER_NAME` | ❌ No    | Folder where file resides     | `"PROFILE"`           |

### Response

**Success Response (200 OK)**

**Response Type (TypeScript)**

```typescript
interface PresignDownloadResponse {
  fileName: string // Original file name
  key: string // S3 object key (folderName/fileName)
  url: string // Presigned GET URL for downloading/viewing
  expiresIn: number // URL expiration time in seconds
  method: 'GET' // HTTP method to use with URL
}
```

**Response Body (JSON)**

```json
{
  "fileName": "profile-image.jpg",
  "key": "PROFILE/profile-image.jpg",
  "url": "https://s3.amazonaws.com/bucket-name/PROFILE/profile-image.jpg?X-Amz-Algorithm=...",
  "expiresIn": 3600,
  "method": "GET"
}
```

### Example Usage

```typescript
const getFileUrl = async (fileName: string, folderName?: string) => {
  const response = await fetch('/mediabucket/presign-download', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      fileName,
      folderName
    })
  })

  const { url } = await response.json()
  return url
}

// Usage
const imageUrl = await getFileUrl('profile-image.jpg', 'PROFILE')
// Use imageUrl in <img src={imageUrl} /> or download the file
```

---

## 4. Generate Presigned Download URLs (Bulk)

Generate presigned URLs for downloading/viewing multiple files from S3.

### Endpoint

```http
POST /mediabucket/presign-download/bulk
```

### Authentication

✅ **Required** - JWT Bearer Token

### Request

**Request Type (TypeScript)**

```typescript
interface BulkPresignDownloadRequest {
  fileNames: string[] // Required: Array of file names (must be unique)
  folderName?: FOLDER_NAME // Optional: Folder where files reside
}
```

**Request Body (JSON)**

```json
{
  "fileNames": ["image1.jpg", "image2.jpg", "image3.jpg"],
  "folderName": "PROFILE"
}
```

**Note:** The current implementation uses `FOLDER_NAME.PROFILE` as default if `folderName` is not provided.

### Response

**Success Response (200 OK)**

**Response Type (TypeScript)**

```typescript
interface BulkPresignDownloadResponse extends Array<PresignDownloadResponse> {}
```

**Response Body (JSON)**

```json
[
  {
    "fileName": "image1.jpg",
    "key": "PROFILE/image1.jpg",
    "url": "https://s3.amazonaws.com/...",
    "expiresIn": 3600,
    "method": "GET"
  },
  {
    "fileName": "image2.jpg",
    "key": "PROFILE/image2.jpg",
    "url": "https://s3.amazonaws.com/...",
    "expiresIn": 3600,
    "method": "GET"
  },
  {
    "fileName": "image3.jpg",
    "key": "PROFILE/image3.jpg",
    "url": "https://s3.amazonaws.com/...",
    "expiresIn": 3600,
    "method": "GET"
  }
]
```

### Example Usage

```typescript
const getMultipleFileUrls = async (fileNames: string[]) => {
  const response = await fetch('/mediabucket/presign-download/bulk', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      fileNames,
      folderName: 'PROFILE'
    })
  })

  const urls = await response.json()
  return urls.map((item: PresignDownloadResponse) => item.url)
}
```

---

## 5. Delete File

Delete a single file from S3.

### Endpoint

```http
DELETE /mediabucket
```

### Authentication

⚠️ **Note:** Check if authentication is required in your implementation.

### Request

**Request Type (TypeScript)**

```typescript
interface DeleteFileRequest {
  fileName: string // Required: File name including extension
  folderName?: FOLDER_NAME // Optional: Folder where file resides
}
```

**Request Body (JSON)**

```json
{
  "fileName": "profile-image.jpg",
  "folderName": "PROFILE"
}
```

**Request Parameters**

| Parameter    | Type          | Required | Description                   | Example               |
| ------------ | ------------- | -------- | ----------------------------- | --------------------- |
| `fileName`   | `string`      | ✅ Yes   | File name including extension | `"profile-image.jpg"` |
| `folderName` | `FOLDER_NAME` | ❌ No    | Folder where file resides     | `"PROFILE"`           |

### Response

**Success Response (204 No Content or 200 OK)**

**Response Type (TypeScript)**

```typescript
interface DeleteFileResponse {
  status: 204 | 200
  message: string // "File deleted successfully."
  data: null
}
```

**Response Body (JSON)**

```json
{
  "status": 204,
  "message": "File deleted successfully.",
  "data": null
}
```

**Error Response (500 Internal Server Error)**

```json
{
  "status": 500,
  "message": "An error occurred while deleting the file.",
  "data": null
}
```

### Example Usage

```typescript
const deleteFile = async (fileName: string, folderName?: string) => {
  const response = await fetch('/mediabucket', {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json'
      // Add Authorization header if required
    },
    body: JSON.stringify({
      fileName,
      folderName
    })
  })

  if (response.ok) {
    console.log('File deleted successfully')
  }
}
```

---

## 6. Delete Files (Bulk)

Delete multiple files from S3.

### Endpoint

```http
DELETE /mediabucket/bulk
```

### Authentication

⚠️ **Note:** Check if authentication is required in your implementation.

### Request

**Request Type (TypeScript)**

```typescript
interface BulkDeleteFilesRequest {
  fileNames: string[] // Required: Array of file names (must be unique)
  folderName?: FOLDER_NAME // Optional: Folder where files reside
}
```

**Request Body (JSON)**

```json
{
  "fileNames": ["image1.jpg", "image2.jpg", "image3.jpg"],
  "folderName": "PROFILE"
}
```

**Note:** The current implementation uses `FOLDER_NAME.PROFILE` as default if `folderName` is not provided.

**Request Parameters**

| Parameter    | Type          | Required | Description                | Example                        |
| ------------ | ------------- | -------- | -------------------------- | ------------------------------ |
| `fileNames`  | `string[]`    | ✅ Yes   | Array of unique file names | `["image1.jpg", "image2.jpg"]` |
| `folderName` | `FOLDER_NAME` | ❌ No    | Folder where files reside  | `"PROFILE"`                    |

### Response

**Success Response (200 OK)**

**Response Type (TypeScript)**

```typescript
interface BulkDeleteFilesResponse extends Array<DeleteFileResponse> {}
```

**Response Body (JSON)**

```json
[
  {
    "status": 204,
    "message": "File deleted successfully.",
    "data": null
  },
  {
    "status": 204,
    "message": "File deleted successfully.",
    "data": null
  },
  {
    "status": 204,
    "message": "File deleted successfully.",
    "data": null
  }
]
```

### Example Usage

```typescript
const deleteMultipleFiles = async (fileNames: string[]) => {
  const response = await fetch('/mediabucket/bulk', {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json'
      // Add Authorization header if required
    },
    body: JSON.stringify({
      fileNames,
      folderName: 'PROFILE'
    })
  })

  const results = await response.json()
  console.log(`${results.length} files deleted`)
}
```

---

## TypeScript Type Definitions

### Complete Type Definitions

```typescript
// Folder Name Enum
enum FOLDER_NAME {
  PROFILE = 'profile',
  WORKSPACE = 'workspace',
  WORKSPACE_BASE = 'workspace-base',
  ICONS = 'icons'
}

// Request Types
interface PresignUploadRequest {
  fileName: string
  folderName?: FOLDER_NAME
  contentType?: string
}

interface BulkPresignUploadRequest {
  fileNames: string[]
  folderName?: FOLDER_NAME
  contentType?: string
}

interface PresignDownloadRequest {
  fileName: string
  folderName?: FOLDER_NAME
}

interface BulkPresignDownloadRequest {
  fileNames: string[]
  folderName?: FOLDER_NAME
}

interface DeleteFileRequest {
  fileName: string
  folderName?: FOLDER_NAME
}

interface BulkDeleteFilesRequest {
  fileNames: string[]
  folderName?: FOLDER_NAME
}

// Response Types
interface PresignUploadResponse {
  fileName: string
  folderName?: string
  key: string
  uploadUrl: string
  viewUrl: string
  expiresIn: number
  method: 'PUT'
}

interface PresignDownloadResponse {
  fileName: string
  key: string
  url: string
  expiresIn: number
  method: 'GET'
}

interface DeleteFileResponse {
  status: 204 | 200 | 500
  message: string
  data: null
}

type BulkPresignUploadResponse = PresignUploadResponse[]
type BulkPresignDownloadResponse = PresignDownloadResponse[]
type BulkDeleteFilesResponse = DeleteFileResponse[]
```

### API Client Example

```typescript
class MediaBucketClient {
  private baseUrl: string
  private token: string

  constructor(baseUrl: string, token: string) {
    this.baseUrl = baseUrl
    this.token = token
  }

  private async request<T>(endpoint: string, options: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.token}`,
        ...options.headers
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return response.json()
  }

  async getPresignedUploadUrl(
    request: PresignUploadRequest
  ): Promise<PresignUploadResponse> {
    return this.request('/mediabucket/presign-upload', {
      method: 'POST',
      body: JSON.stringify(request)
    })
  }

  async getBulkPresignedUploadUrls(
    request: BulkPresignUploadRequest
  ): Promise<BulkPresignUploadResponse> {
    return this.request('/mediabucket/presign-upload/bulk', {
      method: 'POST',
      body: JSON.stringify(request)
    })
  }

  async getPresignedDownloadUrl(
    request: PresignDownloadRequest
  ): Promise<PresignDownloadResponse> {
    return this.request('/mediabucket/presign-download', {
      method: 'POST',
      body: JSON.stringify(request)
    })
  }

  async getBulkPresignedDownloadUrls(
    request: BulkPresignDownloadRequest
  ): Promise<BulkPresignDownloadResponse> {
    return this.request('/mediabucket/presign-download/bulk', {
      method: 'POST',
      body: JSON.stringify(request)
    })
  }

  async deleteFile(request: DeleteFileRequest): Promise<DeleteFileResponse> {
    return this.request('/mediabucket', {
      method: 'DELETE',
      body: JSON.stringify(request)
    })
  }

  async deleteMultipleFiles(
    request: BulkDeleteFilesRequest
  ): Promise<BulkDeleteFilesResponse> {
    return this.request('/mediabucket/bulk', {
      method: 'DELETE',
      body: JSON.stringify(request)
    })
  }
}
```

---

## Usage Examples

### Complete Upload Flow Example

```typescript
const uploadProfileImage = async (file: File) => {
  try {
    // Step 1: Get presigned URL
    const presignResponse = await fetch('/mediabucket/presign-upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        fileName: file.name,
        folderName: 'PROFILE',
        contentType: file.type
      })
    })

    const { uploadUrl, viewUrl } = await presignResponse.json()

    // Step 2: Upload file to S3
    const uploadResponse = await fetch(uploadUrl, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type
      }
    })

    if (!uploadResponse.ok) {
      throw new Error('Failed to upload file to S3')
    }

    // Step 3: Return view URL to save in your database
    return viewUrl
  } catch (error) {
    console.error('Upload failed:', error)
    throw error
  }
}
```

### React Hook Example

```typescript
import { useState } from 'react'

const useFileUpload = () => {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const uploadFile = async (
    file: File,
    folderName: FOLDER_NAME = 'PROFILE'
  ): Promise<string | null> => {
    setUploading(true)
    setError(null)

    try {
      // Get presigned URL
      const presignResponse = await fetch('/mediabucket/presign-upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          fileName: file.name,
          folderName,
          contentType: file.type
        })
      })

      const { uploadUrl, viewUrl } = await presignResponse.json()

      // Upload to S3
      await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type
        }
      })

      return viewUrl
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
      return null
    } finally {
      setUploading(false)
    }
  }

  return { uploadFile, uploading, error }
}
```

### Image Gallery with Presigned URLs

```typescript
const ImageGallery = ({ imageFileNames }: { imageFileNames: string[] }) => {
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchImageUrls = async () => {
      try {
        const response = await fetch('/mediabucket/presign-download/bulk', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            fileNames: imageFileNames,
            folderName: 'PROFILE',
          }),
        });

        const urls = await response.json();
        setImageUrls(urls.map((item: PresignDownloadResponse) => item.url));
      } catch (error) {
        console.error('Failed to fetch image URLs:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchImageUrls();
  }, [imageFileNames]);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="image-gallery">
      {imageUrls.map((url, index) => (
        <img key={index} src={url} alt={`Image ${index + 1}`} />
      ))}
    </div>
  );
};
```

---

## Important Notes

1. **Presigned URL Expiration**: Presigned URLs expire after a set time (typically 1 hour, configurable). Make sure to use them before expiration.

2. **File Upload Method**: When uploading using the presigned URL, use `PUT` method with the exact `Content-Type` specified in the request.

3. **View URL**: The upload endpoint automatically generates a view URL (`viewUrl`) that can be used to display the file after upload.

4. **Bulk Operations**: Bulk operations process files in parallel. All files in a bulk request must be in the same folder.

5. **File Name Uniqueness**: In bulk operations, file names must be unique within the request.

6. **Error Handling**: Always handle errors appropriately. S3 operations can fail due to network issues, permissions, or invalid file names.

7. **Authentication**: Most endpoints require JWT authentication. Make sure to include the Bearer token in the Authorization header.

8. **Content Type**: Specifying the correct `contentType` helps S3 serve files with the proper MIME type.

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request

```json
{
  "statusCode": 400,
  "message": ["Validation error messages"],
  "error": "Bad Request"
}
```

### 401 Unauthorized

```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 500 Internal Server Error

```json
{
  "status": 500,
  "message": "An error occurred while [operation].",
  "data": null
}
```

---

## Testing

### cURL Examples

**Get Presigned Upload URL:**

```bash
curl -X POST http://localhost:8080/mediabucket/presign-upload \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "fileName": "test.jpg",
    "folderName": "PROFILE",
    "contentType": "image/jpeg"
  }'
```

**Get Presigned Download URL:**

```bash
curl -X POST http://localhost:8080/mediabucket/presign-download \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "fileName": "test.jpg",
    "folderName": "PROFILE"
  }'
```

**Delete File:**

```bash
curl -X DELETE http://localhost:8080/mediabucket \
  -H "Content-Type: application/json" \
  -d '{
    "fileName": "test.jpg",
    "folderName": "PROFILE"
  }'
```
