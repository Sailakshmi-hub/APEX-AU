export default function SearchBar({ value, onChange, onSubmit, placeholder = 'Search temples, cities or states…' }) {
  return (
    <form className="searchbar" onSubmit={(e) => { e.preventDefault(); onSubmit && onSubmit(); }}>
      <span aria-hidden>🔍</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label="Search temples" />
      <button className="btn btn-primary" type="submit">Explore Now</button>
    </form>
  );
}
