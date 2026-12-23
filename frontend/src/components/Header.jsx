import { Link } from "react-router";

function Header() {
  return (
    <header className="header">
      <div className="container">
        <Link className="logo" to="/">News Aggregator</Link>
        <p className="tagline">The latest stories from trusted sources, in one place</p>
      </div>
    </header>
  );
}

export default Header;
