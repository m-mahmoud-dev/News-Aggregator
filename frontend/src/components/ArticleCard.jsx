import { Link, useLocation } from "react-router";
import ArticleImage from "./ArticleImage.jsx";
import { formatDate } from "../formatDate.js";

function ArticleCard({ article }) {
  const location = useLocation();

  return (
    <article className="card">
      <ArticleImage article={article} />

      <div className="card-body">
        <span className="card-category">{article.category}</span>

        <h2 className="card-title">
          <Link to={`/articles/${article._id}`} state={{ filters: location.search }}>
            {article.title}
          </Link>
        </h2>

        <p className="card-description">{article.description}</p>

        <p className="card-meta">
          {article.source} · {formatDate(article.publishedAt)}
        </p>
      </div>
    </article>
  );
}

export default ArticleCard;
