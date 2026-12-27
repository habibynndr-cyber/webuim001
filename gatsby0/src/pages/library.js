import * as React from "react"
import { graphql } from "gatsby"
import Layout from "../components/layout"
import CmsImage from "../components/cms/CmsImage"
import Seo from "../components/seo"


const LibraryPage = ({ data, location }) => {
  const allLibraries = React.useMemo(
    () => data.allCmsLibrary?.nodes || [],
    [data.allCmsLibrary?.nodes]
  )
  const libraryTags = (data.allCmsTag?.nodes || []).filter(
    t => t.type === "library"
  )

  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedTag, setSelectedTag] = React.useState("")

  const filteredLibraries = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return allLibraries.filter(item => {
      if (selectedTag) {
        const hasTag = (item.tags || []).some(t => t.slug === selectedTag)
        if (!hasTag) return false
      }
      if (q) {
        const haystack = [
          item.title,
          item.description,
          item.type,
          ...(item.tags || []).map(t => t.name),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [allLibraries, searchQuery, selectedTag])

  return (
    <Layout location={location} fullWidth showCmsStatus>
      <section className="cms-hero py-5">
        <div className="container">
          <div className="row align-items-center gy-3">
            <div className="col-lg-7">
              <span className="badge bg-light text-success mb-2">
                Pustaka Media & Dokumen
              </span>
              <h1 className="display-6 fw-bold mb-2">Library</h1>
              <p className="lead mb-0 opacity-75">
                Koleksi dokumen, gambar, video, dan sumber daya yang tersedia
                dari Lara Zeus Sky Library.
              </p>
            </div>
            <div className="col-lg-5">
              <div className="bg-white rounded-3 p-2 shadow-sm">
                <input
                  type="search"
                  className="form-control border-0"
                  placeholder="Cari judul, deskripsi, atau tipe..."
                  aria-label="Cari library"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container py-5">
        {libraryTags.length > 0 && (
          <div className="d-flex flex-wrap gap-2 mb-4">
            <button
              type="button"
              className={`btn btn-sm ${
                selectedTag === "" ? "btn-success" : "btn-outline-secondary"
              }`}
              onClick={() => setSelectedTag("")}
            >
              Semua ({allLibraries.length})
            </button>
            {libraryTags.map(tag => (
              <button
                key={`lib-tag-${tag.cmsId}`}
                type="button"
                className={`btn btn-sm ${
                  selectedTag === tag.slug
                    ? "btn-success"
                    : "btn-outline-secondary"
                }`}
                onClick={() => setSelectedTag(tag.slug)}
              >
                {tag.name}
              </button>
            ))}
          </div>
        )}

        {filteredLibraries.length === 0 ? (
          <div className="alert alert-light border text-center py-5">
            <h2 className="h5 mb-2">Belum ada item Library yang cocok</h2>
            <p className="text-muted small mb-0">
              Coba pilih kategori lain atau tambahkan item melalui panel admin
              Filament.
            </p>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
            {filteredLibraries.map(item => {
              const primaryUrl = item.fileUrl || item.files?.[0]?.url || null
              const isImageType =
                item.type === "IMAGE" || Boolean(item.mediaFile?.childImageSharp)

              return (
                <div key={item.id} className="col">
                  <div className="card h-100 shadow-sm cms-card overflow-hidden">
                    {isImageType && (item.mediaFile || primaryUrl) && (
                      <div className="cms-card-img-wrapper">
                        <CmsImage
                          imageFile={item.mediaFile}
                          fallbackUrl={primaryUrl}
                          alt={item.title}
                        />
                      </div>
                    )}

                    <div className="card-body d-flex flex-column">
                      <div className="d-flex flex-wrap gap-1 mb-2">
                        {item.type && (
                          <span className="badge bg-info-subtle text-info-emphasis">
                            {item.type}
                          </span>
                        )}
                        {(item.tags || []).map(tag => (
                          <span
                            key={`ltag-${item.id}-${tag.slug}`}
                            className="badge bg-success-subtle text-success-emphasis"
                          >
                            {tag.name}
                          </span>
                        ))}
                      </div>

                      <h2 className="h5 card-title fw-bold mb-2">
                        {item.title}
                      </h2>

                      {item.description && (
                        <p className="card-text text-muted small flex-grow-1 mb-3">
                          {item.description}
                        </p>
                      )}

                      <div className="mt-auto pt-2 border-top d-flex flex-wrap gap-2">
                        {primaryUrl ? (
                          <a
                            href={primaryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-outline-success btn-sm"
                          >
                            Buka / Unduh
                          </a>
                        ) : (
                          <span className="text-muted small">
                            Tidak ada berkas terlampir
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Layout>
  )
}

export default LibraryPage

export const Head = () => (
  <Seo
    title="Library"
    description="Pustaka dokumen dan media dari Lara Zeus Sky CMS."
  />
)

export const pageQuery = graphql`
  query LibraryPageQuery {
    allCmsLibrary(sort: { cmsId: DESC }) {
      nodes {
        id
        cmsId
        slug
        title
        description
        type
        fileUrl
        mediaFile {
          childImageSharp {
            gatsbyImageData(width: 640, placeholder: BLURRED, formats: [AUTO, WEBP])
          }
        }
        files {
          id
          name
          mimeType
          size
          url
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
      }
    }
  }
`
