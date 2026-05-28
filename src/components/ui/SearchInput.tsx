type SearchInputProps = {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function SearchInput({ value, onChange, placeholder = 'Search...' }: SearchInputProps) {
  return (
    <div className="search-input">
      <svg className="search-input__icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="7" cy="7" r="5.5" stroke="#555" strokeWidth="1.5"/>
        <path d="M11 11L14.5 14.5" stroke="#555" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
      <input
        type="text"
        className="search-input__field"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button className="search-input__clear" onClick={() => onChange('')} aria-label="Clear search">
          \u00D7
        </button>
      )}
    </div>
  )
}
