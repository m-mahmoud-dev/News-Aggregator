import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import ArticleImage from "../components/ArticleImage.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { formatDate } from "../formatDate.js";
import { getArticle } from "../services/api.js";

function ArticleDetails() {
  const { id } = useParams();
  const location = useLocation();
  const [article, setArticle] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadArticle = async () => {
      try {
        setArticle(await getArticle(id, controller.signal));
      } catch (error) {
        if (controller.signal.aborted) return;
        setError(error.message);
      }
    };

    window.scrollTo(0, 0);
    loadArticle();

    return () => controller.abort();
  }, [id]);

  const renderArticle = () => {
    if (error) return <ErrorMessage message={error} />;
    if (!article) return <p className="status">Loading article...</p>;

    return (
      <article className="card">
        <ArticleImage article={article} />

        <div className="card-body">
          <span className="card-category">{article.category}</span>
          <h1 className="details-title">{article.title}</h1>
          <p className="details-meta">
            {article.source} · {formatDate(article.publishedAt)}
          </p>
          <p className="details-description">
            {article.description || "No summary is available for this article."}
          </p>
          <a
            className="button details-button"
            href={article.link}
            target="_blank"
            rel="noopener noreferrer"
          >
            Read the full article on {article.source}
          </a>
        </div>
      </article>
    );
  };

  return (
    <div className="details">
      <Link className="back-link" to={`/${location.state?.filters || ""}`}>
        ← Back to news
      </Link>
      {renderArticle()}
    </div>
  );
}

export default ArticleDetails;
