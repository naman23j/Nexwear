import { MdSearch } from 'react-icons/md';

/**
 * Search input with icon and optional debounce handled by parent
 */
export default function SearchBar({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div className="relative w-full max-w-md">
      <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 theme-text-muted text-xl" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input-field pl-10"
      />
    </div>
  );
}
