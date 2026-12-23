import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import ArticleGrid from "../components/ArticleGrid.jsx";
import CategoryNav from "../components/CategoryNav.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Pagination from "../components/Pagination.jsx";
import SearchBar from "../components/SearchBar.jsx";
import { categories } from "../categories.js";
import { getArticles } from "../services/api.js";

function Home() {
  // The address bar remembers the filters, e.g. /?category=sports&page=2
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || "";
  const search = searchParams.get("search") || "";
  const page = searchParams.get("page") || "1";

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadArticles = async () => {
      setLoading(true);
      setError("");

      try {
        setData(await getArticles({ category, search, page }, controller.signal));
        setLoading(false);
      } catch (error) {
        if (controller.signal.aborted) return;
        setError(error.message);
        setLoading(false);
      }
    };

    loadArticles();

    return () => controller.abort();
  }, [category, search, page]);

  // Leaving out "page" sends the visitor back to page 1
  const updateFilters = (changes) => {
    const filters = { category, search, ...changes };
    const used = Object.entries(filters).filter(([, value]) => value);
    setSearchParams(used);
    window.scrollTo(0, 0);
  };

  const renderResults = () => {
    if (loading) return <p className="status">Loading news...</p>;
    if (error) return <ErrorMessage message={error} />;
    if (data.articles.length === 0) return <p className="status">No articles found.</p>;

    return (
      <>
        <ArticleGrid articles={data.articles} />
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          onChange={(newPage) => updateFilters({ page: String(newPage) })}
        />
      </>
    );
  };

  const selected = categories.find((item) => item.value === category);
  const title = category && selected ? selected.label : "Latest news";

  return (
    <>
      <div className="filters">
        <CategoryNav
          selected={category}
          onSelect={(value) => updateFilters({ category: value })}
        />
        <SearchBar
          key={search}
          initialText={search}
          onSearch={(text) => updateFilters({ search: text })}
        />
      </div>

      <h1 className="page-title">
        {title}
        {search && `: results for "${search}"`}
      </h1>

      {renderResults()}
    </>
  );
}

export default Home;
