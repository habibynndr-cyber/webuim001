import * as React from "react"
import { graphql, navigate, useStaticQuery } from "gatsby"
import * as styles from "./Header.module.css"

const MAX_PREVIEW_RESULTS = 6

function stripHtml(html) {
  if (!html || typeof html !== "string") return ""
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
}

function badgeClassForType(type) {
  switch (type) {
    case "Artikel":
      return "bg-success-subtle text-success-emphasis"
    case "Halaman":
      return "bg-primary-subtle text-primary-emphasis"
    case "FAQ":
      return "bg-warning-subtle text-warning-emphasis"
    default:
      return "bg-secondary-subtle text-secondary-emphasis"
  }
}

const HeaderSearch = ({ location, onNavigate }) => {
  const containerRef = React.useRef(null)
  const [query, setQuery] = React.useState("")
  const [isOpen, setIsOpen] = React.useState(false)
  const [activeIndex, setActiveIndex] = React.useState(-1)

  const data = useStaticQuery(graphql`
    query HeaderSearchIndexQuery {
      allCmsPost(sort: { publishedAt: DESC }) {
        nodes {
          id
          slug
          title
          excerpt
          description
          categories {
            name
          }
          tags {
            name
          }
        }
      }
      allCmsPage(sort: { ordering: ASC }) {
        nodes {
          id
          slug
          title
          description
          excerpt
        }
      }
      allCmsFaq(sort: { cmsId: ASC }) {
        nodes {
          id
          question
          answer
        }
      }
    }
  `)

  // Sinkronkan input dengan parameter ?q= bila pengguna berada di /artikel?q=...
  React.useEffect(() => {
    try {
      const params = new URLSearchParams(location?.search || "")
      const qParam = params.get("q")
      setQuery(qParam || "")
    } catch {
      // Abaikan jika URLSearchParams gagal
    }
  }, [location?.search])

  // Tutup dropdown saat klik di luar search bar
  React.useEffect(() => {
    const handleClickOutside = event => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false)
        setActiveIndex(-1)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const searchIndex = React.useMemo(() => {
    const postItems = (data.allCmsPost?.nodes || []).map(post => ({
      id: `post-${post.id}`,
      type: "Artikel",
      title: post.title || post.slug,
      snippet: post.excerpt || post.description || "",
      url: `/artikel/${post.slug}`,
      haystack: [
        post.title,
        post.description,
        post.excerpt,
        ...(post.categories || []).map(c => c.name),
        ...(post.tags || []).map(t => t.name),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
    }))

    const pageItems = (data.allCmsPage?.nodes || []).map(page => ({
      id: `page-${page.id}`,
      type: "Halaman",
      title: page.title || page.slug,
      snippet: page.description || page.excerpt || "",
      url: `/halaman/${page.slug}`,
      haystack: [page.title, page.description, page.excerpt]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
    }))

    const faqItems = (data.allCmsFaq?.nodes || []).map(faq => {
      const plainAnswer = stripHtml(faq.answer)
      return {
        id: `faq-${faq.id}`,
        type: "FAQ",
        title: faq.question || "",
        snippet: plainAnswer,
        url: `/faq`,
        haystack: `${faq.question || ""} ${plainAnswer}`.toLowerCase(),
      }
    })

    return [...postItems, ...pageItems, ...faqItems]
  }, [data])

  const trimmedQuery = query.trim()

  const results = React.useMemo(() => {
    if (!trimmedQuery) return []
    const needle = trimmedQuery.toLowerCase()
    return searchIndex
      .filter(item => item.haystack.includes(needle))
      .slice(0, MAX_PREVIEW_RESULTS)
  }, [searchIndex, trimmedQuery])

  const goToUrl = targetUrl => {
    setIsOpen(false)
    setActiveIndex(-1)
    if (onNavigate) onNavigate()
    navigate(targetUrl)
  }

  const handleSubmit = event => {
    event.preventDefault()
    if (activeIndex >= 0 && results[activeIndex]) {
      goToUrl(results[activeIndex].url)
      return
    }
    /* 
    if (trimmedQuery) {
      goToUrl(`/artikel?q=${encodeURIComponent(trimmedQuery)}`)
    } else {
      goToUrl(`/artikel`)
    }
    */
  }

  const handleKeyDown = event => {
    if (!isOpen && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      if (trimmedQuery) {
        setIsOpen(true)
      }
      return
    }

    if (event.key === "ArrowDown") {
      event.preventDefault()
      setActiveIndex(prev => (prev < results.length - 1 ? prev + 1 : 0))
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setActiveIndex(prev => (prev > 0 ? prev - 1 : results.length - 1))
    } else if (event.key === "Escape") {
      setIsOpen(false)
      setActiveIndex(-1)
    }
  }

  const showDropdown = isOpen && trimmedQuery.length > 0

  return (
    <div ref={containerRef} className={styles.searchWrapper}>
      <form
        className={styles.searchForm}
        role="search"
        onSubmit={handleSubmit}
      >
        <div className="input-group input-group-sm position-relative">
          <input
            type="search"
            role="combobox"
            className={`form-control ${styles.searchInput}`}
            placeholder="Cari artikel, halaman, FAQ..."
            aria-label="Cari konten situs"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls="header-search-results"
            value={query}
            onFocus={() => {
              if (trimmedQuery) setIsOpen(true)
            }}
            onChange={e => {
              setQuery(e.target.value)
              setActiveIndex(-1)
              setIsOpen(e.target.value.trim().length > 0)
            }}
            onKeyDown={handleKeyDown}
          />

          {query && (
            <button
              type="button"
              className={styles.clearBtn}
              aria-label="Hapus kata kunci pencarian"
              onClick={() => {
                setQuery("")
                setIsOpen(false)
                setActiveIndex(-1)
              }}
            >
              ×
            </button>
          )}

          <button type="submit" className={`btn ${styles.searchBtn}`}>
            Cari
          </button>
        </div>
      </form>

      {showDropdown && (
        <div
          id="header-search-results"
          role="listbox"
          className={styles.searchDropdown}
        >
          {results.length === 0 ? (
            <div className={styles.searchEmpty}>
              Tidak ditemukan hasil cepat untuk{" "}
              <strong>&ldquo;{trimmedQuery}&rdquo;</strong>.
            </div>
          ) : (
            results.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={idx === activeIndex}
                className={`${styles.searchResultItem}${
                  idx === activeIndex ? ` ${styles.searchResultActive}` : ""
                }`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => goToUrl(item.url)}
              >
                <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                  <span className={styles.searchResultTitle}>{item.title}</span>
                  <span
                    className={`badge ${badgeClassForType(item.type)} flex-shrink-0`}
                  >
                    {item.type}
                  </span>
                </div>
                {item.snippet && (
                  <div className={styles.searchResultSnippet}>
                    {item.snippet}
                  </div>
                )}
              </button>
            ))
          )}

          <button
            type="button"
            className={styles.searchFooter}
            onClick={() =>
              goToUrl(`/artikel?q=${encodeURIComponent(trimmedQuery)}`)
            }
          >
            Lihat semua hasil artikel untuk &ldquo;{trimmedQuery}&rdquo; →
          </button>
        </div>
      )}
    </div>
  )
}

export default HeaderSearch
