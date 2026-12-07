import { type ChangeEvent, useRef } from 'react'
import { Search, X } from 'lucide-react'

import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'

interface SearchBarProps {
  value: string
  setSearchQuery: (value: string) => void
  placeholder?: string
  className?: string
}

const { common } = strings

const SearchBar = ({
  value,
  setSearchQuery,
  placeholder,
  className
}: SearchBarProps) => {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value)
  }

  const handleClear = () => {
    setSearchQuery('')
    inputRef.current?.focus()
  }

  return (
    <div className={cn('relative', className)}>
      <div className="flex h-10 items-center justify-center overflow-hidden rounded-xl border border-gray-300 px-3">
        <Search className="mr-1 size-4 text-neutral-400" />

        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleInputChange}
          placeholder={placeholder ?? common.searchPlaceholder}
          className="w-full border-none bg-transparent p-0 text-sm text-neutral-900 placeholder:text-neutral-500 focus:border-none focus:outline-none focus-visible:ring-0"
        />

        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="ml-1 rounded p-1 transition-colors duration-200 hover:bg-neutral-100"
            aria-label="Clear search"
          >
            <X className="size-3 text-neutral-400" />
          </button>
        )}
      </div>
    </div>
  )
}

export default SearchBar
