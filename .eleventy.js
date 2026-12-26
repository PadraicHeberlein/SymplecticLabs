const markdownIt = require("markdown-it");
const texmath = require("markdown-it-texmath");
const katex = require("katex");
const syntaxHighlight = require("@11ty/eleventy-plugin-syntaxhighlight");
const { EleventyHtmlBasePlugin } = require("@11ty/eleventy");

module.exports = function (eleventyConfig) {
  const isProd = process.env.ELEVENTY_ENV === "production";
  const pathPrefix = process.env.PATH_PREFIX || "/SymplecticLabs/";

  // Rewrite root-relative URLs in Markdown & HTML cleanly for GitHub Pages pathPrefix
  eleventyConfig.addPlugin(EleventyHtmlBasePlugin);

  // Build-time Prism syntax highlighting (zero client JS)
  eleventyConfig.addPlugin(syntaxHighlight);

  // Markdown-it with build-time KaTeX math rendering ($...$ and $$...$$)
  const md = markdownIt({
    html: true,
    breaks: false,
    linkify: true,
    typographer: true,
  }).use(texmath, {
    engine: katex,
    delimiters: "dollars",
    katexOptions: {
      throwOnError: false,
      strict: false,
      macros: {
        "\\R": "\\mathbb{R}",
        "\\C": "\\mathbb{C}",
        "\\Z": "\\mathbb{Z}",
        "\\N": "\\mathbb{N}",
      },
    },
  });
  eleventyConfig.setLibrary("md", md);

  // Static assets + self-hosted KaTeX CSS & fonts (zero external CDN required)
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy({
    "node_modules/katex/dist/katex.min.css": "assets/katex/katex.min.css",
    "node_modules/katex/dist/fonts": "assets/katex/fonts",
  });

  // Draft handling: exclude `draft: true` pages in production builds, keep locally in dev
  eleventyConfig.addGlobalData("eleventyComputed", {
    permalink: (data) => {
      if (isProd && data.draft) {
        return false;
      }
      return data.permalink;
    },
    eleventyExcludeFromCollections: (data) => {
      if (isProd && data.draft) {
        return true;
      }
      return data.eleventyExcludeFromCollections;
    },
  });

  // Collections
  eleventyConfig.addCollection("projects", (collectionApi) => {
    return collectionApi
      .getFilteredByGlob("src/projects/*.md")
      .filter((item) => !(isProd && item.data.draft))
      .sort((a, b) => {
        const orderA = a.data.order ?? 999;
        const orderB = b.data.order ?? 999;
        if (orderA !== orderB) return orderA - orderB;
        return b.date - a.date;
      });
  });

  eleventyConfig.addCollection("featuredProjects", (collectionApi) => {
    return collectionApi
      .getFilteredByGlob("src/projects/*.md")
      .filter((item) => item.data.featured && !(isProd && item.data.draft))
      .sort((a, b) => (a.data.order ?? 999) - (b.data.order ?? 999));
  });

  eleventyConfig.addCollection("notes", (collectionApi) => {
    return collectionApi
      .getFilteredByGlob("src/notes/*.md")
      .filter((item) => !(isProd && item.data.draft))
      .sort((a, b) => b.date - a.date);
  });

  // Filters
  eleventyConfig.addFilter("readableDate", (dateObj) => {
    if (!dateObj) return "";
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(d);
  });

  eleventyConfig.addFilter("isoDate", (dateObj) => {
    if (!dateObj) return "";
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
    return d.toISOString().split("T")[0];
  });

  eleventyConfig.addFilter("domainSlug", (str) => {
    return String(str || "")
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  });

  eleventyConfig.addFilter("head", (array, n) => {
    if (!Array.isArray(array)) return [];
    return n < 0 ? array.slice(n) : array.slice(0, n);
  });

  eleventyConfig.addFilter("currentYear", () => new Date().getFullYear());

  return {
    pathPrefix,
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
    templateFormats: ["njk", "md", "html"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
};
