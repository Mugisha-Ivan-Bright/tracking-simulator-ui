import { useId } from 'react'

type SortOption = {
  value: string
  label: string
}

type SortDropdownProps = {
  options: SortOption[]
  value: string
  onChange: (value: string) => void
}

export function SortDropdown({ options, value, onChange }: SortDropdownProps) {
  const id = useId()
  return (
    <div className="sort-dropdown">
      <label htmlFor={id} className="sort-dropdown__label">Sort by</label>
      <select
        id={id}
        className="sort-dropdown__select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  )
}
