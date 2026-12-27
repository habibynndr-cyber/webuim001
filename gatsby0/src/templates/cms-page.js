import * as React from "react"
import { Link, graphql } from "gatsby"
import Layout from "../components/layout"
import CmsImage from "../components/cms/CmsImage"
import Seo from "../components/seo"

const CmsPageTemplate = ({ data, location }) => {
  const page = data.cmsPage

  return (
    <Layout location={location} fullWidth showCmsStatus>
      <div className="container py-4 py-md-5" style={{ maxWidth: "880px" }}>
        <nav aria-label="breadcrumb" className="mb-3">
          <ol className="breadcrumb small">
            <li className="breadcrumb-item">
              <Link to="/artikel" className="text-decoration-none">
                Beranda CMS
              </Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              {page.title}
            </li>
          </ol>
        </nav>

        <article className="card border-0 shadow-sm overflow-hidden">
          {(page.featuredImageFile || page.featuredImageUrl) && (
            <div style={{ maxHeight: "380px", overflow: "hidden" }}>
              <CmsImage
                imageFile={page.featuredImageFile}
                fallbackUrl={page.featuredImageUrl}
                alt={page.title}
                className="w-100"
                imgStyle={{ objectFit: "cover", maxHeight: "380px" }}
              />
            </div>
          )}

          <div className="card-body p-4 p-md-5">
            <h1 className="h2 fw-bold mb-3">{page.title}</h1>
            {page.description && (
              <p className="lead text-secondary mb-4">{page.description}</p>
            )}
            <section
              className="cms-prose"
              dangerouslySetInnerHTML={{ __html: page.contentHtml || "" }}
            />
          </div>
        </article>
      </div>
    </Layout>
  )
}

export const Head = ({ data: { cmsPage: page } }) => (
  <Seo title={page.title} description={page.description || page.excerpt} />
)

export default CmsPageTemplate

export const pageQuery = graphql`
  query CmsPageById($id: String!) {
    cmsPage(id: { eq: $id }) {
      id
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
      publishedAt
    }
  }
`
