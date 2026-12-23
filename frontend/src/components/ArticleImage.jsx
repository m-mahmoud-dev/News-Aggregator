import { useState } from "react";

function ArticleImage({ article }) {
  const [imageFailed, setImageFailed] = useState(false);

  if (!article.image || imageFailed) {
    return <div className="card-image card-placeholder">{article.source}</div>;
  }

  return (
    <img
      className="card-image"
      // BBC feeds link to tiny images, so ask for the larger version
      src={article.image.replace("/standard/240/", "/standard/800/")}
      alt=""
      loading="lazy"
      onError={() => setImageFailed(true)}
    />
  );
}

export default ArticleImage;
