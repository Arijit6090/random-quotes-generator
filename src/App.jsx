import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { RefreshCw, Search, Quote, Copy, Sparkles } from "lucide-react";

const API_URL = "https://api.freeapi.app/api/v1/public/quotes";

function normalizeQuotes(apiResponse) {
  const raw =
    apiResponse?.data?.data?.data ??
    apiResponse?.data?.data ??
    apiResponse?.data?.quotes ??
    apiResponse?.data ??
    [];

  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.quotes)
    ? raw.quotes
    : [];

  return list.map((item, index) => ({
    id: item?._id ?? item?.id ?? index,
    text:
      item?.content ??
      item?.quote ??
      item?.text ??
      item?.message ??
      "Quote unavailable.",
    author: item?.author ?? item?.name ?? item?.by ?? "Unknown",
    tags: Array.isArray(item?.tags) ? item.tags : [],
  }));
}

function App() {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    const fetchQuotes = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await axios.get(API_URL);
        const normalized = normalizeQuotes(response);
        setQuotes(normalized);
        setFeaturedIndex(0);
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to load quotes."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchQuotes();
  }, []);

  const filteredQuotes = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return quotes;

    return quotes.filter((quote) => {
      const textMatch = quote.text.toLowerCase().includes(term);
      const authorMatch = quote.author.toLowerCase().includes(term);
      const tagMatch = quote.tags.some((tag) => tag.toLowerCase().includes(term));
      return textMatch || authorMatch || tagMatch;
    });
  }, [quotes, query]);

  const featuredQuote = filteredQuotes[featuredIndex % Math.max(filteredQuotes.length, 1)];

  const randomQuote = () => {
    if (!filteredQuotes.length) return;
    const next = Math.floor(Math.random() * filteredQuotes.length);
    setFeaturedIndex(next);
  };

  const copyQuote = async (quote) => {
    try {
      await navigator.clipboard.writeText(`"${quote.text}" — ${quote.author}`);
      setCopiedId(quote.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
              <Sparkles className="h-4 w-4" />
              Quotes Gallery
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Browse inspiring quotes in a clean, readable layout.
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              Fetching live data from the Quotes API using axios, with search,
              featured quote, and quick copy actions.
            </p>
          </div>

          <button
            onClick={randomQuote}
            disabled={!filteredQuotes.length}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw className="h-4 w-4" />
            Random quote
          </button>
        </div>

        <div className="mb-6 grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Search quotes
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by quote, author, or tag..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
              />
            </div>
          </div>

          <div className="rounded-3xl bg-slate-900 p-6 text-white shadow-sm">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-300">
              Total quotes
            </p>
            <div className="mt-3 text-4xl font-bold">{quotes.length}</div>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              {filteredQuotes.length} matching {filteredQuotes.length === 1 ? "result" : "results"}
            </p>
          </div>
        </div>

        {loading && (
          <div className="rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />
            <p className="text-slate-600">Loading quotes...</p>
          </div>
        )}

        {error && !loading && (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-700">
            <p className="font-semibold">Something went wrong</p>
            <p className="mt-1 text-sm">{error}</p>
          </div>
        )}

        {!loading && !error && (
          <>
            {featuredQuote ? (
              <section className="mb-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-900">
                  <Quote className="h-4 w-4" />
                  Featured quote
                </div>
                <p className="max-w-4xl text-2xl font-semibold leading-relaxed text-slate-900 sm:text-3xl">
                  “{featuredQuote.text}”
                </p>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-medium text-slate-600">
                    — {featuredQuote.author}
                  </p>
                  <button
                    onClick={() => copyQuote(featuredQuote)}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <Copy className="h-4 w-4" />
                    {copiedId === featuredQuote.id ? "Copied" : "Copy quote"}
                  </button>
                </div>
              </section>
            ) : (
              <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
                <p className="text-lg font-semibold text-slate-800">No quotes found</p>
                <p className="mt-2 text-sm text-slate-500">Try a different search term.</p>
              </div>
            )}

            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">All quotes</h2>
                <span className="text-sm text-slate-500">{filteredQuotes.length} items</span>
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredQuotes.map((quote, index) => (
                  <article
                    key={quote.id}
                    className="group rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <Quote className="h-6 w-6 shrink-0 text-slate-400" />
                      <button
                        onClick={() => copyQuote(quote)}
                        className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                        aria-label={`Copy quote ${index + 1}`}
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="text-lg leading-8 text-slate-800">
                      {quote.text}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {quote.author}
                        </p>
                        {quote.tags.length > 0 && (
                          <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                            {quote.tags.join(" • ")}
                          </p>
                        )}
                      </div>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                        #{index + 1}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
