import type { FOLDER_NAME } from './constant'

// Request Types
export interface PresignUploadRequest {
  fileName: string
  folderName?: FOLDER_NAME
  contentType?: string
}

export interface BulkPresignUploadRequest {
  fileNames: string[]
  folderName?: FOLDER_NAME
  contentType?: string
}

export interface PresignDownloadRequest {
  fileName: string
  folderName?: FOLDER_NAME
}

export interface BulkPresignDownloadRequest {
  fileNames: string[]
  folderName?: FOLDER_NAME
}

export interface DeleteFileRequest {
  fileName: string
  folderName?: FOLDER_NAME
}

export interface BulkDeleteFilesRequest {
  fileNames: string[]
  folderName?: FOLDER_NAME
}

// Response Types
export interface PresignUploadResponse {
  fileName: string
  folderName?: string
  key: string
  uploadUrl: string
  viewUrl: string
  expiresIn: number
  method: 'PUT'
}

export interface PresignDownloadResponse {
  fileName: string
  key: string
  url: string
  expiresIn: number
  method: 'GET'
}

export interface DeleteFileResponse {
  data: null
}

export type BulkPresignUploadResponse = PresignUploadResponse[]
export type BulkPresignDownloadResponse = PresignDownloadResponse[]
export type BulkDeleteFilesResponse = DeleteFileResponse[]
