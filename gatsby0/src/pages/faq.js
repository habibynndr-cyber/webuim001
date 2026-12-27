import * as React from "react"
import { graphql } from "gatsby"
import Layout from "../components/layout"
import Seo from "../components/seo"

const FaqPage = ({ data, location }) => {
  const allFaqs = React.useMemo(
    () => data.allCmsFaq?.nodes || [],
    [data.allCmsFaq?.nodes]
  )
  const faqTags = (data.allCmsTag?.nodes || []).filter(t => t.type === "faq")

  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedTag, setSelectedTag] = React.useState("")
  const [openId, setOpenId] = React.useState(allFaqs[0]?.id || null)

  const filteredFaqs = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return allFaqs.filter(faq => {
      if (selectedTag) {
        const hasTag = (faq.tags || []).some(t => t.slug === selectedTag)
        if (!hasTag) return false
      }
      if (q) {
        const text = `${faq.question} ${faq.answer}`.toLowerCase()
        if (!text.includes(q)) return false
      }
      return true
    })
  }, [allFaqs, searchQuery, selectedTag])

  return (
    <Layout location={location} fullWidth showCmsStatus>
      <section className="cms-hero py-5">
        <div className="container">
          <div className="row align-items-center gy-3">
            <div className="col-lg-7">
              <span className="badge bg-light text-success mb-2">Bantuan</span>
              <h1 className="display-6 fw-bold mb-2">
                Pertanyaan Umum (FAQ)
              </h1>
              <p className="lead mb-0 opacity-75">
                Temukan jawaban atas pertanyaan yang paling sering diajukan.
              </p>
            </div>
            <div className="col-lg-5">
              <div className="bg-white rounded-3 p-2 shadow-sm">
                <input
                  type="search"
                  className="form-control border-0"
                  placeholder="Cari pertanyaan atau kata kunci..."
                  aria-label="Cari FAQ"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container py-5" style={{ maxWidth: "860px" }}>
        {faqTags.length > 0 && (
          <div className="d-flex flex-wrap gap-2 mb-4">
            <button
              type="button"
              className={`btn btn-sm ${
                selectedTag === "" ? "btn-success" : "btn-outline-secondary"
              }`}
              onClick={() => setSelectedTag("")}
            >
              Semua ({allFaqs.length})
            </button>
            {faqTags.map(tag => (
              <button
                key={`faq-tag-${tag.cmsId}`}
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

        {filteredFaqs.length === 0 ? (
          <div className="alert alert-light border text-center py-5">
            <h2 className="h5 mb-2">Belum ada FAQ yang ditemukan</h2>
            <p className="text-muted small mb-0">
              Tambahkan entri FAQ dari panel admin Filament (CMS → FAQs) atau
              ubah kata kunci pencarian.
            </p>
          </div>
        ) : (
          <div className="accordion shadow-sm" id="cmsFaqAccordion">
            {filteredFaqs.map(faq => {
              const isOpen = openId === faq.id
              return (
                <div key={faq.id} className="accordion-item">
                  <h2 className="accordion-header">
                    <button
                      type="button"
                      className={`accordion-button fw-semibold${
                        isOpen ? "" : " collapsed"
                      }`}
                      aria-expanded={isOpen}
                      onClick={() => setOpenId(isOpen ? null : faq.id)}
                    >
                      {faq.question}
                    </button>
                  </h2>
                  <div
                    className={`accordion-collapse collapse${
                      isOpen ? " show" : ""
                    }`}
                  >
                    <div className="accordion-body cms-prose">
                      <div
                        dangerouslySetInnerHTML={{ __html: faq.answer }}
                      />
                      {faq.tags && faq.tags.length > 0 && (
                        <div className="mt-3 d-flex flex-wrap gap-1">
                          {faq.tags.map(t => (
                            <span
                              key={`ftag-${faq.id}-${t.slug}`}
                              className="badge bg-secondary-subtle text-secondary-emphasis"
                            >
                              {t.name}
                            </span>
                          ))}
                        </div>
                      )}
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

export default FaqPage

export const Head = () => (
  <Seo title="FAQ" description="Pertanyaan yang sering diajukan." />
)

export const pageQuery = graphql`
  query FaqPageQuery {
    allCmsFaq(sort: { cmsId: ASC }) {
      nodes {
        id
        cmsId
        question
        answer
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
