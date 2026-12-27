import * as React from "react"
import { Link, graphql } from "gatsby"
import Layout from "../components/layout"
import CmsPostCard from "../components/cms/CmsPostCard"
import Seo from "../components/seo"

const CmsTaxonomyTemplate = ({ data, pageContext, location }) => {
  const { slug, tagType, name } = pageContext
  const allPosts = data.allCmsPost?.nodes || []

  const posts = allPosts.filter(post => {
    const list = tagType === "category" ? post.categories : post.tags
    return (list || []).some(item => item.slug === slug)
  })

  const label = tagType === "category" ? "Kategori" : "Tag"

  return (
    <Layout location={location} fullWidth showCmsStatus>
      <section className="cms-hero py-5">
        <div className="container">
          <span className="badge bg-light text-success mb-2">{label}</span>
          <h1 className="display-6 fw-bold mb-2">
            {tagType === "tag" ? `#${name}` : name}
          </h1>
          <p className="lead mb-0 opacity-75">
            Menampilkan {posts.length} artikel dalam {label.toLowerCase()} ini.
          </p>
        </div>
      </section>

      <div className="container py-5">
        <div className="mb-4">
          <Link to="/artikel" className="btn btn-outline-secondary btn-sm">
            ← Kembali ke Semua Artikel
          </Link>
        </div>

        {posts.length === 0 ? (
          <div className="alert alert-light border text-center py-5">
            <h2 className="h5 mb-2">Belum ada artikel pada {label.toLowerCase()} ini</h2>
            <p className="text-muted small mb-0">
              Artikel yang diberi {label.toLowerCase()} <strong>{name}</strong>{" "}
              akan muncul di sini secara otomatis.
            </p>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
            {posts.map(post => (
              <div key={post.id} className="col">
                <CmsPostCard post={post} />
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}

export const Head = ({ pageContext }) => {
  const label = pageContext.tagType === "category" ? "Kategori" : "Tag"
  return (
    <Seo
      title={`${label}: ${pageContext.name}`}
      description={`Arsip artikel untuk ${label.toLowerCase()} ${pageContext.name}.`}
    />
  )
}

export default CmsTaxonomyTemplate

export const pageQuery = graphql`
  query CmsTaxonomyPostsQuery {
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
        }
        tags {
          id
          name
          slug
        }
      }
    }
  }
`
