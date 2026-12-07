/// <reference types="@types/google.maps" />

export enum GOOGLE_MAPS_ERROR_TYPE {
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  POSITION_UNAVAILABLE = 'POSITION_UNAVAILABLE',
  TIMEOUT = 'TIMEOUT',
  UNKNOWN = 'UNKNOWN'
}

export function loadGoogleScript(apiKey: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.getElementById('google-maps-script')) {
      resolve()
      return
    }

    const script = document.createElement('script')
    script.id = 'google-maps-script'
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
    script.async = true

    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Google Maps failed to load'))

    document.body.appendChild(script)
  })
}

export interface UserLocation {
  address: string
  latitude: number
  longitude: number
  accuracy?: number
}

export interface UserCoordinates {
  latitude: number
  longitude: number
  accuracy?: number
}

export interface GeolocationOptions {
  enableHighAccuracy?: boolean
  timeout?: number
  maximumAge?: number
}

export interface GeolocationError {
  code: number
  message: string
  type: GOOGLE_MAPS_ERROR_TYPE
  userMessage: string
}

export interface GeolocationResult {
  success: boolean
  location?: UserLocation
  error?: GeolocationError
}

export interface CoordinatesResult {
  success: boolean
  coordinates?: UserCoordinates
  error?: GeolocationError
}

export interface GeolocationErrorAction {
  shouldDisableRadius: boolean
  toastMessage: string
}

/**
 * Gets the user's current coordinates without geocoding to an address.
 */
export async function getCurrentCoordinates(
  options: GeolocationOptions = {}
): Promise<CoordinatesResult> {
  const {
    enableHighAccuracy = false,
    timeout = 20000,
    maximumAge = 60000
  } = options

  try {
    if (!navigator.geolocation) {
      return {
        success: false,
        error: {
          code: 0,
          message: 'Geolocation is not supported by this browser.',
          type: GOOGLE_MAPS_ERROR_TYPE.UNKNOWN,
          userMessage: 'Geolocation is not supported by this browser.'
        }
      }
    }

    const position = await new Promise<GeolocationPosition>(
      (resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          resolve,
          (error) => {
            let errorType: GOOGLE_MAPS_ERROR_TYPE =
              GOOGLE_MAPS_ERROR_TYPE.UNKNOWN
            let userMessage = 'Unable to get your location'

            switch (error.code) {
              case error.PERMISSION_DENIED:
                errorType = GOOGLE_MAPS_ERROR_TYPE.PERMISSION_DENIED
                userMessage =
                  'Location access denied. Please enable location permissions.'
                break
              case error.POSITION_UNAVAILABLE:
                errorType = GOOGLE_MAPS_ERROR_TYPE.POSITION_UNAVAILABLE
                userMessage = 'Location information unavailable.'
                break
              case error.TIMEOUT:
                errorType = GOOGLE_MAPS_ERROR_TYPE.TIMEOUT
                userMessage = 'Location request timed out. Please try again.'
                break
            }

            reject({
              code: error.code,
              message: error.message,
              type: errorType,
              userMessage
            } as GeolocationError)
          },
          {
            enableHighAccuracy,
            timeout,
            maximumAge
          }
        )
      }
    )

    const { latitude, longitude, accuracy } = position.coords

    return {
      success: true,
      coordinates: { latitude, longitude, accuracy }
    }
  } catch (error) {
    const geolocationError = error as GeolocationError
    return { success: false, error: geolocationError }
  }
}

/**
 * Gets the appropriate action to take based on geolocation error type
 * @param errorType - The type of geolocation error
 * @param userMessage - Optional user-friendly error message from the error object
 * @returns GeolocationErrorAction with actions to take
 */
export function getGeolocationErrorAction(
  errorType: GOOGLE_MAPS_ERROR_TYPE,
  userMessage?: string
): GeolocationErrorAction {
  switch (errorType) {
    case GOOGLE_MAPS_ERROR_TYPE.PERMISSION_DENIED:
      return {
        shouldDisableRadius: true,
        toastMessage: 'Filtering disabled based on radius'
      }
    case GOOGLE_MAPS_ERROR_TYPE.POSITION_UNAVAILABLE:
    case GOOGLE_MAPS_ERROR_TYPE.TIMEOUT:
    case GOOGLE_MAPS_ERROR_TYPE.UNKNOWN:
    default:
      return {
        shouldDisableRadius: false,
        toastMessage: userMessage || 'Unable to get your location'
      }
  }
}

/**
 * Reverse geocodes coordinates to get an address string
 * @param latitude - Latitude coordinate
 * @param longitude - Longitude coordinate
 * @returns Promise resolving to the formatted address string, or undefined if geocoding fails
 */
export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<string | undefined> {
  try {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
    if (!apiKey) {
      console.error(
        'Google Maps API key is missing. Please set VITE_GOOGLE_MAPS_API_KEY.'
      )
      return undefined
    }

    await loadGoogleScript(apiKey)

    const geocoder = new google.maps.Geocoder()
    const latlng = { lat: latitude, lng: longitude }

    return new Promise((resolve) => {
      geocoder.geocode({ location: latlng }, (results, status) => {
        if (status === 'OK' && results && results.length > 0) {
          resolve(results[0].formatted_address)
        } else {
          console.warn('Reverse geocoding failed:', status)
          resolve(undefined)
        }
      })
    })
  } catch {
    return undefined
  }
}
