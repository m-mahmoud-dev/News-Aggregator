import ArticleCard from "./ArticleCard.jsx";

function ArticleGrid({ articles }) {
  return (
    <div className="grid">
      {articles.map((article) => (
        <ArticleCard key={article._id} article={article} />
      ))}
    </div>
  );
}

export default ArticleGrid;
