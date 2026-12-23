import { Link } from "react-router";

function NotFound() {
  return (
    <div className="status">
      <h1>Page not found</h1>
      <Link className="back-link" to="/">← Back to news</Link>
    </div>
  );
}

export default NotFound;
