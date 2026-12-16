import * as React from "react"
import { Link } from "gatsby"
import CmsImage from "./CmsImage"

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

const CmsPostCard = ({ post }) => {
  const categories = post.categories || []
  const formattedDate = formatDateId(post.publishedAt)

  return (
    <article className="card h-100 shadow-sm cms-card overflow-hidden">
      <Link to={`/artikel/${post.slug}`} className="text-decoration-none">
        <div className="cms-card-img-wrapper">
          <CmsImage
            imageFile={post.featuredImageFile}
            fallbackUrl={post.featuredImageUrl}
            alt={post.title}
            showPlaceholder
          />
        </div>
      </Link>

      <div className="card-body d-flex flex-column">
        <div className="d-flex flex-wrap align-items-center gap-1 mb-2">
          {post.isSticky && (
            <span className="badge bg-warning text-dark">Unggulan</span>
          )}
          {categories.map(cat => (
            <Link
              key={`${cat.slug}-${cat.id}`}
              to={`/kategori/${cat.slug}`}
              className="badge bg-success-subtle text-success-emphasis text-decoration-none"
            >
              {cat.name}
            </Link>
          ))}
        </div>

        <h2 className="h5 card-title fw-bold mb-2">
          <Link
            to={`/artikel/${post.slug}`}
            className="text-decoration-none text-dark stretched-link-title"
          >
            {post.title}
          </Link>
        </h2>

        <p className="card-text text-muted small flex-grow-1 mb-3">
          {post.excerpt || post.description || "Baca selengkapnya..."}
        </p>

        <div className="d-flex justify-content-between align-items-center pt-2 border-top small text-muted">
          <span>{post.author?.name || "Redaksi"}</span>
          <span>{formattedDate}</span>
        </div>
      </div>
    </article>
  )
}

export default CmsPostCard
