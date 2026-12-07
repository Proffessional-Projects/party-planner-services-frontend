import { useCallback, useEffect } from 'react'

export const PAC_CONTAINER_CLASS = 'pac-container'

/**
 * Completely destroy all Google Places dropdown DOM nodes
 * This is the ONLY 100% reliable way to handle SPA navigation
 */
export const destroyPac = () => {
  const dropdowns = document.querySelectorAll(`.${PAC_CONTAINER_CLASS}`)

  dropdowns.forEach((el) => {
    el.remove()
  })
}

/**
 * Checks if Google Places Autocomplete dropdown is currently visible
 */
export const isPacDropdownVisible = (): boolean => {
  const dropdown = document.querySelector<HTMLElement>(
    `.${PAC_CONTAINER_CLASS}`
  )
  if (!dropdown) return false

  const rect = dropdown.getBoundingClientRect()
  const styles = window.getComputedStyle(dropdown)

  return (
    dropdown.children.length > 0 &&
    rect.width > 0 &&
    rect.height > 0 &&
    styles.visibility !== 'hidden' &&
    styles.display !== 'none' &&
    styles.opacity !== '0'
  )
}

/**
 * Custom hook to prevent wheel scrolling when Google Places dropdown is visible
 * @param enabled - Whether the scroll prevention should be active (default: true)
 * @param checkValue - Optional function to check additional conditions (e.g., input has value)
 */
export const usePreventScrollWhenPacVisible = (
  enabled = true,
  checkValue?: () => boolean
) => {
  const handleWheel = useCallback(
    (event: WheelEvent) => {
      const dropdownVisible = isPacDropdownVisible()

      if (!enabled || !dropdownVisible) return

      const target = event.target as HTMLElement | null
      const dropdown = document.querySelector<HTMLElement>(
        `.${PAC_CONTAINER_CLASS}`
      )
      if (!dropdown) return

      const isInsideDropdown = dropdown.contains(target)

      // Check additional condition if provided (e.g., input has value)
      const additionalCheck = checkValue ? checkValue() : true

      // Block scroll ONLY when wheel happened OUTSIDE the dropdown
      if (additionalCheck && !isInsideDropdown) {
        event.preventDefault()
      }
    },
    [enabled, checkValue]
  )

  useEffect(() => {
    if (!enabled) return

    const options = { passive: false, capture: true }
    window.addEventListener('wheel', handleWheel, options)

    return () => {
      window.removeEventListener('wheel', handleWheel, options)
    }
  }, [enabled, handleWheel])
}
