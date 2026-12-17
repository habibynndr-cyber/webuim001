import * as React from "react"
import { Link, graphql, useStaticQuery } from "gatsby"
import Header from "../Header"
import Footer from "../footer"

const CmsLayout = ({ location, children }) => {
  const data = useStaticQuery(graphql`
    query CmsLayoutQuery {
      cmsSyncStatus {
        connected
        apiUrl
        errorMessage
      }
      allCmsPage(sort: { ordering: ASC }, limit: 6) {
        nodes {
          slug
          title
        }
      }
    }
  `)

  const syncStatus = data.cmsSyncStatus
  const cmsPages = data.allCmsPage?.nodes || []

  return (
    <div className="cms-shell">
      <Header location={location} />

      {syncStatus && !syncStatus.connected && (
        <div className="bg-warning-subtle border-bottom border-warning">
          <div className="container py-2 small text-dark d-flex flex-wrap justify-content-between align-items-center gap-2">
            <span>
              <strong>Mode Offline CMS:</strong> Server API Laravel (
              <code>{syncStatus.apiUrl}</code>) tidak aktif saat build terakhir.
              Jalankan <code>php artisan serve</code> di <code>web-artikel</code>{" "}
              lalu muat ulang build Gatsby.
            </span>
          </div>
        </div>
      )}

      <main>{children}</main>

      
      <Footer />

    </div>
  )
}

export default CmsLayout
