const request = async (path, signal) => {
  const response = await fetch(`/api${path}`, { signal });
  const data = await response.json().catch(() => null);

  if (!response.ok || !data) {
    throw new Error(data?.message || "Could not reach the server");
  }

  return data;
};

// Example: getArticles({ category: "sports", page: 2 })
export const getArticles = (params = {}, signal) => {
  const query = new URLSearchParams(params);
  return request(`/articles?${query}`, signal);
};

export const getArticle = (id, signal) => request(`/articles/${id}`, signal);
