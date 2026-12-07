import React from 'react'

interface QuantityStepperProps {
  value: number
  max?: number
  onChange: (value: number) => void
  onClickInside?: (event: React.MouseEvent) => void
}

const QuantityStepper = ({
  value,
  max,
  onChange,
  onClickInside
}: QuantityStepperProps) => {
  return (
    <div
      className="flex items-center gap-1 rounded-full border border-muted px-2 py-1 text-[11px]"
      onClick={onClickInside}
    >
      <button
        type="button"
        className="px-1"
        onClick={(event) => {
          event.stopPropagation()
          onChange(Math.max(1, value - 1))
        }}
      >
        -
      </button>
      <span>{value}</span>
      <button
        type="button"
        className="px-1"
        onClick={(event) => {
          event.stopPropagation()
          const limit = max || value + 1
          onChange(Math.min(limit, value + 1))
        }}
      >
        +
      </button>
    </div>
  )
}

export default QuantityStepper
