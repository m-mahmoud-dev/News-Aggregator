import { useState } from "react";

function SearchBar({ initialText, onSearch }) {
  const [text, setText] = useState(initialText);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch(text.trim());
  };

  return (
    <form className="search" role="search" onSubmit={handleSubmit}>
      <input
        className="search-input"
        type="search"
        aria-label="Search articles"
        placeholder="Search articles"
        maxLength={100}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <button className="button">Search</button>
    </form>
  );
}

export default SearchBar;
