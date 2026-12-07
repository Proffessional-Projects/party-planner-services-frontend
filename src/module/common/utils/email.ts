export interface EmailComposeParams {
  to: string | string[]
  subject?: string
  body?: string
}

/**
 * Build a Gmail compose URL. Use with window.open(url, '_blank').
 */
export const buildGmailComposeUrl = (params: EmailComposeParams): string => {
  const to = Array.isArray(params.to) ? params.to.join(',') : params.to
  const searchParams = new URLSearchParams()
  searchParams.set('view', 'cm')
  searchParams.set('fs', '1')
  searchParams.set('to', to)
  if (params.subject !== undefined && params.subject !== '') {
    searchParams.set('su', params.subject)
  }
  if (params.body !== undefined && params.body !== '') {
    searchParams.set('body', params.body)
  }
  return `https://mail.google.com/mail/u/0/?${searchParams.toString()}`
}
