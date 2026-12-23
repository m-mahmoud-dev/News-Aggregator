import { categories } from "../categories.js";

function CategoryNav({ selected, onSelect }) {
  return (
    <nav className="category-nav" aria-label="News categories">
      {categories.map(({ value, label }) => (
        <button
          key={label}
          className="category-button"
          aria-pressed={value === selected}
          onClick={() => onSelect(value)}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}

export default CategoryNav;
