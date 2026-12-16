import * as React from "react"
import { Link, graphql, useStaticQuery } from "gatsby"
import Header from "../Header"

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

      <footer className="bg-white border-top py-4 mt-5">
        <div className="container">
          <div className="row gy-3 align-items-center">
            <div className="col-md-6 text-muted small">
              © {new Date().getFullYear()} Portal Artikel — Laravel Lara Zeus CMS
              + Gatsby 5 & Bootstrap 5.
            </div>
            <div className="col-md-6">
              <ul className="list-inline mb-0 text-md-end small">
                <li className="list-inline-item">
                  <Link to="/artikel" className="text-decoration-none text-muted">
                    Artikel
                  </Link>
                </li>
                <li className="list-inline-item ms-3">
                  <Link to="/faq" className="text-decoration-none text-muted">
                    FAQ
                  </Link>
                </li>
                <li className="list-inline-item ms-3">
                  <Link to="/library" className="text-decoration-none text-muted">
                    Library
                  </Link>
                </li>
                {cmsPages.map(page => (
                  <li key={page.slug} className="list-inline-item ms-3">
                    <Link
                      to={`/halaman/${page.slug}`}
                      className="text-decoration-none text-muted"
                    >
                      {page.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default CmsLayout
