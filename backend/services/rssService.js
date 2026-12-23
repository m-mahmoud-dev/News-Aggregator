import Parser from "rss-parser";
import feeds from "../config/feeds.js";
import Article from "../models/Article.js";

// Ask rss-parser to also keep the tags that news sites use for images
const parser = new Parser({
  customFields: {
    item: [
      ["media:content", "mediaContent", { keepArray: true }],
      ["media:thumbnail", "mediaThumbnail", { keepArray: true }],
    ],
  },
});

// Remove tracking codes so the same article always has the same link
const cleanLink = (link) => {
  const url = new URL(link);
  const trackingCodes = ["at_medium", "at_campaign", "traffic_source"];

  for (const name of [...url.searchParams.keys()]) {
    if (name.startsWith("utm_") || trackingCodes.includes(name)) {
      url.searchParams.delete(name);
    }
  }

  url.hash = "";
  return url.href;
};

// Feeds store images in different places, so try each one in turn
const findImage = (item) => {
  const images = [...(item.mediaContent || []), ...(item.mediaThumbnail || [])]
    .map((media) => media.$)
    .filter((image) => image?.url)
    .sort((a, b) => Number(b.width || 0) - Number(a.width || 0));

  if (images.length > 0) return images[0].url;
  if (item.enclosure?.type?.startsWith("image")) return item.enclosure.url;

  const html = item["content:encoded"] || item.content || "";
  return html.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] || "";
};

// Convert one RSS item into the shape of our Article model
const toArticle = (item, feed) => ({
  title: item.title.trim(),
  link: cleanLink(item.link),
  description: (item.contentSnippet || "").trim().slice(0, 500),
  image: findImage(item),
  source: feed.source,
  category: feed.category,
  publishedAt: item.isoDate ? new Date(item.isoDate) : new Date(),
});

// Some feeds include very old articles, so skip anything over 60 days old
const MAX_AGE = 60 * 24 * 60 * 60 * 1000;
const isRecent = (article) => Date.now() - article.publishedAt < MAX_AGE;

// Download one feed, then save the articles we don't already have
const fetchFeed = async (feed) => {
  const response = await fetch(feed.url, { signal: AbortSignal.timeout(10000) });

  if (!response.ok) {
    throw new Error(`Feed returned status ${response.status}`);
  }

  const { items } = await parser.parseString(await response.text());

  const articles = items
    .filter((item) => item.title && item.link?.startsWith("http"))
    .map((item) => toArticle(item, feed))
    .filter(isRecent);

  if (articles.length === 0) return 0;

  const result = await Article.bulkWrite(
    articles.map((article) => ({
      updateOne: {
        filter: { link: article.link },
        update: { $setOnInsert: article },
        upsert: true,
      },
    }))
  );

  return result.upsertedCount;
};

// Go through every feed. One broken feed must not stop the others.
export const fetchAllFeeds = async () => {
  let totalNew = 0;

  for (const feed of feeds) {
    const name = `${feed.source} (${feed.category})`;

    try {
      const newCount = await fetchFeed(feed);
      totalNew += newCount;
      console.log(`${name}: ${newCount} new`);
    } catch (error) {
      console.error(`${name}: FAILED - ${error.message}`);
    }
  }

  console.log(`Finished: ${totalNew} new articles`);
  return totalNew;
};
