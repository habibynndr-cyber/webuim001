import * as React from "react"
import { GatsbyImage, getImage } from "gatsby-plugin-image"

const CmsImage = ({
  imageFile,
  fallbackUrl,
  alt = "",
  className = "img-fluid",
  imgStyle = {},
  showPlaceholder = false,
}) => {
  const gatsbyImage = getImage(imageFile)

  if (gatsbyImage) {
    return (
      <GatsbyImage
        image={gatsbyImage}
        alt={alt}
        className={className}
        imgStyle={imgStyle}
      />
    )
  }

  if (fallbackUrl) {
    return (
      <img
        src={fallbackUrl}
        alt={alt}
        className={className}
        style={imgStyle}
        loading="lazy"
      />
    )
  }

  if (showPlaceholder) {
    return (
      <div
        className="d-flex align-items-center justify-content-center h-100 w-100 text-muted small"
        style={{ background: "linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%)" }}
      >
        <span>Portal Artikel</span>
      </div>
    )
  }

  return null
}

export default CmsImage
