import * as React from "react"
import { Link, graphql, useStaticQuery } from "gatsby"
import Header from "./Header"
import Footer from "./footer"

const Layout = ({
  location,
  title = "",
  hero = null,
  fullWidth = false,
  showCmsStatus = false,
  children,
}) => {
  const data = useStaticQuery(graphql`
    query GlobalLayoutQuery {
      cmsSyncStatus {
        connected
        apiUrl
        errorMessage
      }
    }
  `)

  const syncStatus = data?.cmsSyncStatus
  const rootPath = `${__PATH_PREFIX__}/`
  const isRootPath = location?.pathname === rootPath
  let header

  if (isRootPath) {
    header = (
      <h1 className="main-heading">
        <Link to="/">{title}</Link>
      </h1>
    )
  } else {
    header = (
      <Link className="header-link-home" to="/">
        {title}
      </Link>
    )
  }

  return (
    <div className={fullWidth ? "site-shell cms-shell" : "site-shell"}>
      <Header location={location} brand={title} />

      {showCmsStatus && syncStatus && !syncStatus.connected && (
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

      {hero}

      {fullWidth ? (
        <main>{children}</main>
      ) : (
        <div className="global-wrapper" data-is-root-path={isRootPath}>
          {title && <header className="global-header">{header}</header>}
          <main>{children}</main>
        </div>
      )}

      <Footer />
    </div>
  )
}

export default Layout
