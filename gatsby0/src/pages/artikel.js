import * as React from "react"
import { Link, graphql } from "gatsby"
import Layout from "../components/layout"
import CmsPostCard from "../components/cms/CmsPostCard"
import Seo from "../components/seo"

const POSTS_PER_PAGE = 6

const ArtikelIndexPage = ({ data, location }) => {
  const allPosts = React.useMemo(
    () => data.allCmsPost?.nodes || [],
    [data.allCmsPost?.nodes]
  )
  const allTags = React.useMemo(
    () => data.allCmsTag?.nodes || [],
    [data.allCmsTag?.nodes]
  )

  const categories = React.useMemo(
    () => allTags.filter(t => t.type === "category"),
    [allTags]
  )
  const postTags = React.useMemo(
    () => allTags.filter(t => t.type === "tag"),
    [allTags]
  )

  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedCategory, setSelectedCategory] = React.useState("")
  const [selectedTag, setSelectedTag] = React.useState("")
  const [currentPage, setCurrentPage] = React.useState(1)

  // Sinkronkan filter pencarian dengan parameter ?q= dari Search Bar Header
  React.useEffect(() => {
    try {
      const params = new URLSearchParams(location?.search || "")
      const qParam = params.get("q")
      setSearchQuery(qParam || "")
      setCurrentPage(1)
    } catch {
      // Abaikan jika URLSearchParams tidak tersedia
    }
  }, [location?.search])

  const filteredPosts = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const matched = allPosts.filter(post => {
      if (selectedCategory) {
        const hasCat = (post.categories || []).some(
          c => c.slug === selectedCategory
        )
        if (!hasCat) return false
      }

      if (selectedTag) {
        const hasTag = (post.tags || []).some(t => t.slug === selectedTag)
        if (!hasTag) return false
      }

      if (q) {
        const haystack = [
          post.title,
          post.description,
          post.excerpt,
          post.author?.name,
          ...(post.categories || []).map(c => c.name),
          ...(post.tags || []).map(t => t.name),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()

        if (!haystack.includes(q)) return false
      }

      return true
    })

    // Sticky posts appear first, preserving publishedAt DESC order
    return [...matched].sort((a, b) => {
      if (a.isSticky && !b.isSticky) return -1
      if (!a.isSticky && b.isSticky) return 1
      return 0
    })
  }, [allPosts, searchQuery, selectedCategory, selectedTag])

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedPosts = filteredPosts.slice(
    (safePage - 1) * POSTS_PER_PAGE,
    safePage * POSTS_PER_PAGE
  )

  const handleFilterChange = setter => value => {
    setter(value)
    setCurrentPage(1)
  }

  return (
    <Layout location={location} fullWidth showCmsStatus>
      <section className="cms-hero py-5">
        <div className="container">
          <div className="row align-items-center gy-3">
            <div className="col-lg-7">
              <span className="badge bg-light text-success mb-2">
                Headless CMS • Lara Zeus + Gatsby
              </span>
              <h1 className="display-6 fw-bold mb-2">Portal Artikel</h1>
              <p className="lead mb-0 opacity-75">
                Kumpulan artikel, panduan, dan dokumentasi yang dikelola melalui
                CMS Laravel dan disajikan secara statis dengan performa cepat.
              </p>
            </div>
            <div className="col-lg-5">
              <div className="bg-white rounded-3 p-2 shadow-sm">
                <div className="input-group">
                  <input
                    type="search"
                    className="form-control border-0"
                    placeholder="Cari judul, ringkasan, penulis, atau kategori..."
                    aria-label="Cari artikel"
                    value={searchQuery}
                    onChange={e =>
                      handleFilterChange(setSearchQuery)(e.target.value)
                    }
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() => handleFilterChange(setSearchQuery)("")}
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container py-5">
        {(categories.length > 0 || postTags.length > 0) && (
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              {categories.length > 0 && (
                <div className="mb-3">
                  <div className="small fw-semibold text-uppercase text-muted mb-2">
                    Filter Kategori
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        selectedCategory === ""
                          ? "btn-success"
                          : "btn-outline-secondary"
                      }`}
                      onClick={() =>
                        handleFilterChange(setSelectedCategory)("")
                      }
                    >
                      Semua ({allPosts.length})
                    </button>
                    {categories.map(cat => (
                      <button
                        key={`cat-btn-${cat.cmsId}`}
                        type="button"
                        className={`btn btn-sm ${
                          selectedCategory === cat.slug
                            ? "btn-success"
                            : "btn-outline-secondary"
                        }`}
                        onClick={() =>
                          handleFilterChange(setSelectedCategory)(cat.slug)
                        }
                      >
                        {cat.name}
                        {cat.postsCount > 0 ? ` (${cat.postsCount})` : ""}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {postTags.length > 0 && (
                <div>
                  <div className="small fw-semibold text-uppercase text-muted mb-2">
                    Filter Tag
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        selectedTag === ""
                          ? "btn-dark"
                          : "btn-outline-secondary"
                      }`}
                      onClick={() => handleFilterChange(setSelectedTag)("")}
                    >
                      Semua Tag
                    </button>
                    {postTags.map(tag => (
                      <button
                        key={`tag-btn-${tag.cmsId}`}
                        type="button"
                        className={`btn btn-sm ${
                          selectedTag === tag.slug
                            ? "btn-dark"
                            : "btn-outline-secondary"
                        }`}
                        onClick={() =>
                          handleFilterChange(setSelectedTag)(tag.slug)
                        }
                      >
                        #{tag.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {categories.length > 0 && (
                <div className="mt-3 pt-2 border-top small text-muted">
                  Halaman arsip kategori:{" "}
                  {categories.map((cat, idx) => (
                    <React.Fragment key={`cat-link-${cat.cmsId}`}>
                      {idx > 0 && " • "}
                      <Link
                        to={`/kategori/${cat.slug}`}
                        className="text-decoration-none"
                      >
                        {cat.name}
                      </Link>
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="d-flex justify-content-between align-items-center mb-3">
          <p className="text-muted small mb-0">
            Menampilkan <strong>{paginatedPosts.length}</strong> dari{" "}
            <strong>{filteredPosts.length}</strong> artikel
            {selectedCategory ? ` pada kategori "${selectedCategory}"` : ""}
            {selectedTag ? ` dengan tag "#${selectedTag}"` : ""}
            {searchQuery ? ` untuk pencarian "${searchQuery}"` : ""}.
          </p>
          {(searchQuery || selectedCategory || selectedTag) && (
            <button
              type="button"
              className="btn btn-link btn-sm text-decoration-none p-0"
              onClick={() => {
                setSearchQuery("")
                setSelectedCategory("")
                setSelectedTag("")
                setCurrentPage(1)
              }}
            >
              Hapus semua filter
            </button>
          )}
        </div>

        {paginatedPosts.length === 0 ? (
          <div className="alert alert-light border text-center py-5">
            <h2 className="h5 mb-2">Belum ada artikel yang cocok</h2>
            <p className="text-muted small mb-0">
              Coba ubah kata kunci pencarian atau pastikan artikel di CMS
              berstatus <code>publish</code>.
            </p>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
            {paginatedPosts.map(post => (
              <div key={post.id} className="col">
                <CmsPostCard post={post} />
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav aria-label="Paginasi artikel" className="mt-5">
            <ul className="pagination justify-content-center">
              <li className={`page-item${safePage <= 1 ? " disabled" : ""}`}>
                <button
                  type="button"
                  className="page-link"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage(safePage - 1)}
                >
                  Sebelumnya
                </button>
              </li>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(num => (
                <li
                  key={`page-${num}`}
                  className={`page-item${num === safePage ? " active" : ""}`}
                >
                  <button
                    type="button"
                    className="page-link"
                    onClick={() => setCurrentPage(num)}
                  >
                    {num}
                  </button>
                </li>
              ))}

              <li
                className={`page-item${
                  safePage >= totalPages ? " disabled" : ""
                }`}
              >
                <button
                  type="button"
                  className="page-link"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage(safePage + 1)}
                >
                  Berikutnya
                </button>
              </li>
            </ul>
          </nav>
        )}
      </div>
    </Layout>
  )
}

export default ArtikelIndexPage

export const Head = () => (
  <Seo
    title="Portal Artikel"
    description="Daftar artikel terbaru dari CMS Laravel Lara Zeus."
  />
)

export const pageQuery = graphql`
  query ArtikelIndexQuery {
    allCmsPost(sort: { publishedAt: DESC }) {
      nodes {
        id
        cmsId
        slug
        title
        description
        excerpt
        featuredImageUrl
        featuredImageFile {
          childImageSharp {
            gatsbyImageData(width: 640, placeholder: BLURRED, formats: [AUTO, WEBP])
          }
        }
        isSticky
        publishedAt
        author {
          id
          name
        }
        categories {
          id
          name
          slug
          type
        }
        tags {
          id
          name
          slug
          type
        }
      }
    }
    allCmsTag {
      nodes {
        cmsId
        name
        slug
        type
        postsCount
      }
    }
  }
`
