import * as React from "react"
import { Link, graphql } from "gatsby"
import Layout from "../components/layout"
import CmsImage from "../components/cms/CmsImage"
import Seo from "../components/seo"

function formatDateId(dateString) {
  if (!dateString) return ""
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(dateString))
  } catch {
    return dateString
  }
}

const CmsPostTemplate = ({ data, location }) => {
  const post = data.cmsPost
  const previous = data.previous
  const next = data.next

  return (
    <Layout location={location} fullWidth showCmsStatus>
      <div className="container py-4 py-md-5" style={{ maxWidth: "880px" }}>
        <nav aria-label="breadcrumb" className="mb-3">
          <ol className="breadcrumb small">
            <li className="breadcrumb-item">
              <Link to="/artikel" className="text-decoration-none">
                Artikel
              </Link>
            </li>
            {post.categories?.[0] && (
              <li className="breadcrumb-item">
                <Link
                  to={`/kategori/${post.categories[0].slug}`}
                  className="text-decoration-none"
                >
                  {post.categories[0].name}
                </Link>
              </li>
            )}
            <li className="breadcrumb-item active" aria-current="page">
              {post.title}
            </li>
          </ol>
        </nav>

        <article className="card border-0 shadow-sm overflow-hidden">
          {(post.featuredImageFile || post.featuredImageUrl) && (
            <div style={{ maxHeight: "440px", overflow: "hidden" }}>
              <CmsImage
                imageFile={post.featuredImageFile}
                fallbackUrl={post.featuredImageUrl}
                alt={post.title}
                className="w-100"
                imgStyle={{ objectFit: "cover", maxHeight: "440px" }}
              />
            </div>
          )}

          <div className="card-body p-4 p-md-5">
            <div className="d-flex flex-wrap gap-2 mb-3">
              {post.isSticky && (
                <span className="badge bg-warning text-dark">Unggulan</span>
              )}
              {(post.categories || []).map(cat => (
                <Link
                  key={`cat-${cat.slug}-${cat.id}`}
                  to={`/kategori/${cat.slug}`}
                  className="badge bg-success-subtle text-success-emphasis text-decoration-none"
                >
                  {cat.name}
                </Link>
              ))}
            </div>

            <h1 className="h2 fw-bold mb-3">{post.title}</h1>

            <div className="d-flex flex-wrap gap-3 text-muted small pb-3 mb-4 border-bottom">
              <span>
                Penulis: <strong>{post.author?.name || "Redaksi"}</strong>
              </span>
              {post.publishedAt && (
                <span>Terbit: {formatDateId(post.publishedAt)}</span>
              )}
            </div>

            {post.description && (
              <p className="lead text-secondary mb-4">{post.description}</p>
            )}

            <section
              className="cms-prose"
              dangerouslySetInnerHTML={{ __html: post.contentHtml || "" }}
            />

            {post.tags && post.tags.length > 0 && (
              <div className="mt-4 pt-3 border-top d-flex flex-wrap align-items-center gap-2">
                <span className="small text-muted">Tag:</span>
                {post.tags.map(tag => (
                  <Link
                    key={`tag-${tag.slug}-${tag.id}`}
                    to={`/tag/${tag.slug}`}
                    className="badge bg-light text-dark border text-decoration-none"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </article>

        <nav className="d-flex flex-wrap justify-content-between gap-3 mt-4">
          <div>
            {previous && (
              <Link
                to={`/artikel/${previous.slug}`}
                rel="prev"
                className="btn btn-outline-secondary btn-sm"
              >
                ← {previous.title}
              </Link>
            )}
          </div>
          <div>
            {next && (
              <Link
                to={`/artikel/${next.slug}`}
                rel="next"
                className="btn btn-outline-secondary btn-sm"
              >
                {next.title} →
              </Link>
            )}
          </div>
        </nav>
      </div>
    </Layout>
  )
}

export const Head = ({ data: { cmsPost: post } }) => (
  <Seo
    title={post.title}
    description={post.description || post.excerpt}
  />
)

export default CmsPostTemplate

export const pageQuery = graphql`
  query CmsPostById($id: String!, $previousPostId: String, $nextPostId: String) {
    cmsPost(id: { eq: $id }) {
      id
      cmsId
      slug
      title
      description
      excerpt
      contentHtml
      featuredImageUrl
      featuredImageFile {
        childImageSharp {
          gatsbyImageData(width: 1200, placeholder: BLURRED, formats: [AUTO, WEBP])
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
      }
      tags {
        id
        name
        slug
      }
    }
    previous: cmsPost(id: { eq: $previousPostId }) {
      slug
      title
    }
    next: cmsPost(id: { eq: $nextPostId }) {
      slug
      title
    }
  }
`
