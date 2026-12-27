import * as React from "react"
import { Link, graphql, useStaticQuery } from "gatsby"
import HeaderSearch from "./HeaderSearch"
import * as styles from "./AltHeader.module.css"

const DEFAULT_NAV_ITEMS = [
  { label: "Beranda", url: "/", target: "_self", children: [] },
  { label: "Artikel", url: "/artikel", target: "_self", children: [] },
  { label: "FAQ", url: "/faq", target: "_self", children: [] },
  { label: "Library", url: "/library", target: "_self", children: [] },
]

const DEFAULT_SECONDARY_ACTION = { label: "FAQ", href: "/faq" }
const DEFAULT_PRIMARY_ACTION = { label: "Artikel", href: "/artikel" }

function isExternalUrl(url) {
  return /^https?:\/\//i.test(url || "")
}

function isInternalPath(href) {
  return typeof href === "string" && href.startsWith("/") && !href.startsWith("//")
}

const BurgerIcon = () => (
  <svg
    width="34"
    height="14"
    viewBox="0 0 34 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <g clipPath="url(#alt-header-burger-clip)">
      <rect width="34" height="3" rx="1.5" fill="#19191B" />
      <rect y="11" width="34" height="3" rx="1.5" fill="#19191B" />
    </g>
    <defs>
      <clipPath id="alt-header-burger-clip">
        <rect width="34" height="14" fill="white" />
      </clipPath>
    </defs>
  </svg>
)

const SearchIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <g clipPath="url(#alt-header-search-clip)">
      <path
        d="M19.6353 17.871L15.7644 13.9984C18.6608 10.1278 17.871 4.64195 14.0004 1.74551C10.1297 -1.15092 4.6439 -0.361157 1.74747 3.50949C-1.14897 7.38013 -0.359203 12.866 3.51144 15.7624C6.62066 18.0891 10.8911 18.0891 14.0004 15.7624L17.873 19.635C18.3596 20.1216 19.1486 20.1216 19.6353 19.635C20.1219 19.1483 20.1219 18.3593 19.6353 17.8727L19.6353 17.871ZM8.78818 15.015C5.34814 15.015 2.55946 12.2263 2.55946 8.78623C2.55946 5.34618 5.34814 2.55751 8.78818 2.55751C12.2282 2.55751 15.0169 5.34618 15.0169 8.78623C15.0132 12.2247 12.2267 15.0113 8.78818 15.015Z"
        fill="#191920"
      />
    </g>
    <defs>
      <clipPath id="alt-header-search-clip">
        <rect width="20" height="20" fill="white" />
      </clipPath>
    </defs>
  </svg>
)

const SeparatorDot = () => (
  <svg
    width="6"
    height="6"
    viewBox="0 0 6 6"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <circle cx="3" cy="3" r="3" fill="#D9D9D9" />
  </svg>
)

const CloseIcon = () => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M23.2 8.79999L8.80005 23.2M8.80005 8.79999L23.2 23.2"
      stroke="#19191B"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const AltHeader = ({
  location,
  brand,
  brandName,
  brandHref = "/",
  logoSrc,
  navItems: navItemsProp,
  mobileNavItems,
  secondaryAction = DEFAULT_SECONDARY_ACTION,
  primaryAction = DEFAULT_PRIMARY_ACTION,
  onSearchClick,
}) => {
  const headerRef = React.useRef(null)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [openDropdown, setOpenDropdown] = React.useState(null)
  const [logoError, setLogoError] = React.useState(false)

  const data = useStaticQuery(graphql`
    query AltHeaderNavigationQuery {
      site {
        siteMetadata {
          title
        }
      }
      allCmsNavigation {
        nodes {
          handle
          name
          items {
            label
            url
            target
            children {
              label
              url
              target
            }
          }
        }
      }
    }
  `)

  React.useEffect(() => {
    setLogoError(false)
  }, [logoSrc])

  // Tutup dropdown submenu saat klik di luar header
  React.useEffect(() => {
    const handleClickOutside = event => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setOpenDropdown(null)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Tutup drawer mobile / dropdown / panel search saat tombol Escape ditekan
  React.useEffect(() => {
    if (!menuOpen && !searchOpen && openDropdown === null) return undefined

    const handleKeyDown = event => {
      if (event.key === "Escape") {
        setMenuOpen(false)
        setSearchOpen(false)
        setOpenDropdown(null)
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [menuOpen, searchOpen, openDropdown])

  const resolvedBrandName =
    brandName || brand || data.site?.siteMetadata?.title || "Portal Artikel"
  const brandInitial = resolvedBrandName.trim().charAt(0).toUpperCase() || "P"

  const navigations = data.allCmsNavigation?.nodes || []
  const primaryNav =
    navigations.find(n => n.handle === "home-nav") || navigations[0] || null

  const resolvedNavItems = React.useMemo(() => {
    if (Array.isArray(navItemsProp) && navItemsProp.length > 0) {
      return navItemsProp
    }

    if (
      !primaryNav ||
      !Array.isArray(primaryNav.items) ||
      primaryNav.items.length === 0
    ) {
      return DEFAULT_NAV_ITEMS
    }

    const hasHomeLink = primaryNav.items.some(item => item.url === "/")
    if (hasHomeLink) {
      return primaryNav.items
    }

    return [
      { label: "Beranda", url: "/", target: "_self", children: [] },
      ...primaryNav.items,
    ]
  }, [navItemsProp, primaryNav])

  const drawerItems =
    Array.isArray(mobileNavItems) && mobileNavItems.length > 0
      ? mobileNavItems
      : resolvedNavItems

  const currentPath = location?.pathname || ""

  const isPathActive = url => {
    if (!url || !isInternalPath(url)) return false
    const cleanCurrent = currentPath.replace(/\/+$/, "") || "/"
    const cleanTarget = url.replace(/\/+$/, "") || "/"
    if (cleanTarget === "/") {
      return cleanCurrent === "/"
    }
    return (
      cleanCurrent === cleanTarget || cleanCurrent.startsWith(`${cleanTarget}/`)
    )
  }

  const closeMenus = () => {
    setMenuOpen(false)
    setOpenDropdown(null)
    setSearchOpen(false)
  }

  const renderNavLink = (item, className, activeExtraClass = "") => {
    const targetUrl = item.url || item.href || "/"
    const active = isPathActive(targetUrl)

    if (isExternalUrl(targetUrl) || item.target === "_blank") {
      return (
        <a
          href={targetUrl}
          target={item.target || "_blank"}
          rel="noopener noreferrer"
          className={className}
          onClick={closeMenus}
        >
          {item.label}
        </a>
      )
    }

    if (isInternalPath(targetUrl)) {
      return (
        <Link
          to={targetUrl}
          className={`${className}${
            active ? ` active${activeExtraClass ? ` ${activeExtraClass}` : ""}` : ""
          }`}
          aria-current={active ? "page" : undefined}
          onClick={closeMenus}
        >
          {item.label}
        </Link>
      )
    }

    return (
      <a href={targetUrl} className={className} onClick={closeMenus}>
        {item.label}
      </a>
    )
  }

  const renderActionLink = (action, className) => {
    if (!action) return null
    const targetUrl = action.url || action.href || "#"

    if (isExternalUrl(targetUrl) || action.target === "_blank") {
      return (
        <a
          href={targetUrl}
          target={action.target || "_blank"}
          rel="noopener noreferrer"
          className={className}
          onClick={closeMenus}
        >
          {action.label}
        </a>
      )
    }

    if (isInternalPath(targetUrl)) {
      return (
        <Link to={targetUrl} className={className} onClick={closeMenus}>
          {action.label}
        </Link>
      )
    }

    return (
      <a href={targetUrl} className={className} onClick={closeMenus}>
        {action.label}
      </a>
    )
  }

  const renderBrandVisual = (withFixedHeight = false) => {
    if (logoSrc && !logoError) {
      return (
        <img
          className={`img-fluid${withFixedHeight ? ` ${styles.brandLogo}` : ""}`}
          src={logoSrc}
          alt={resolvedBrandName}
          onError={() => setLogoError(true)}
        />
      )
    }

    return (
      <span className={styles.brandFallback}>
        <span className={styles.brandBadge} aria-hidden="true">
          {brandInitial}
        </span>
        <span>{resolvedBrandName}</span>
      </span>
    )
  }

  const handleSearchToggle = () => {
    setSearchOpen(prev => !prev)
    if (onSearchClick) onSearchClick()
  }

  return (
    <header ref={headerRef} className={`site-header sticky-top ${styles.headerRoot}`}>
      <nav
        className="navbar navbar-expand-lg navbar-light"
        aria-label="Navigasi utama"
      >
        <div className="container">
          <div className="row align-items-center w-100">
            <div className="col-4 col-lg-auto me-auto mb-2">
              {isInternalPath(brandHref) ? (
                <Link
                  className={`navbar-brand ${styles.brandMargin}`}
                  to={brandHref}
                  onClick={closeMenus}
                >
                  {renderBrandVisual(true)}
                </Link>
              ) : (
                <a
                  className={`navbar-brand ${styles.brandMargin}`}
                  href={brandHref}
                  onClick={closeMenus}
                >
                  {renderBrandVisual(true)}
                </a>
              )}
            </div>

            <div className="col-8 col-lg-6 col-xl-4 ms-auto d-flex align-items-center mb-2">
              <button
                type="button"
                className={`d-lg-none navbar-burger p-0 ms-auto ${styles.burgerMargin} bg-transparent border-0`}
                aria-label="Buka menu navigasi"
                aria-controls="alt-header-mobile-menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(true)}
              >
                <BurgerIcon />
              </button>

              <div className="d-none d-md-flex align-items-center ms-lg-auto">
                <button
                  type="button"
                  className={`btn border-0 bg-transparent ${styles.searchToggle}${
                    searchOpen ? ` ${styles.searchToggleActive}` : ""
                  }`}
                  aria-label="Buka atau tutup pencarian"
                  aria-expanded={searchOpen}
                  aria-controls="alt-header-search-panel"
                  onClick={handleSearchToggle}
                >
                  <SearchIcon />
                </button>

                {renderActionLink(
                  secondaryAction,
                  "btn btn-sm btn-outline-primary py-2 px-3 me-2"
                )}

                {renderActionLink(
                  primaryAction,
                  "btn btn-sm btn-outline-primary py-2 px-3"
                )}
              </div>
            </div>

            <div className="col-12 col-xl-10 offset-lg-2 d-none d-lg-block">
              <div className="collapse navbar-collapse" id="nav01">
                <ul className="navbar-nav align-items-center">
                  {resolvedNavItems.map((item, idx) => {
                    const hasChildren =
                      Array.isArray(item.children) && item.children.length > 0
                    const isDropdownOpen = openDropdown === idx

                    return (
                      <React.Fragment key={`${item.label}-${idx}`}>
                        {idx > 0 && (
                          <li className="mx-4" aria-hidden="true">
                            <SeparatorDot />
                          </li>
                        )}

                        {hasChildren ? (
                          <li
                            className={`nav-item dropdown${
                              isDropdownOpen ? " show" : ""
                            }`}
                          >
                            <button
                              type="button"
                              className="nav-link dropdown-toggle btn btn-link text-start"
                              aria-expanded={isDropdownOpen}
                              onClick={() =>
                                setOpenDropdown(isDropdownOpen ? null : idx)
                              }
                            >
                              {item.label}
                            </button>
                            <ul
                              className={`dropdown-menu${
                                isDropdownOpen ? " show" : ""
                              }`}
                            >
                              {item.children.map((child, cIdx) => (
                                <li key={`${child.label}-${cIdx}`}>
                                  {renderNavLink(child, "dropdown-item")}
                                </li>
                              ))}
                            </ul>
                          </li>
                        ) : (
                          <li className="nav-item">
                            {renderNavLink(item, "nav-link", styles.navLinkActive)}
                          </li>
                        )}
                      </React.Fragment>
                    )
                  })}
                </ul>
              </div>
            </div>

            {searchOpen && (
              <div
                id="alt-header-search-panel"
                className={`col-12 d-none d-md-flex ${styles.desktopSearchPanel}`}
              >
                <HeaderSearch location={location} onNavigate={closeMenus} />
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile slide-over menu */}
      <div
        id="alt-header-mobile-menu"
        className={`${menuOpen ? "d-block" : "d-none"} navbar-menu position-fixed top-0 start-0 bottom-0 w-100 ${styles.drawerContainer}`}
        aria-hidden={!menuOpen}
      >
        <div
          className={`navbar-close navbar-backdrop position-fixed top-0 start-0 end-0 bottom-0 bg-dark ${styles.drawerBackdrop}`}
          onClick={closeMenus}
          role="presentation"
        />

        <nav
          className={`position-relative h-100 w-100 d-flex flex-column bg-white overflow-auto ${styles.drawerNav}`}
          aria-label="Navigasi mobile"
        >
          <div className="d-flex align-items-center">
            {isInternalPath(brandHref) ? (
              <Link
                className="me-auto h4 mb-0 text-decoration-none"
                to={brandHref}
                onClick={closeMenus}
              >
                {renderBrandVisual(false)}
              </Link>
            ) : (
              <a
                className="me-auto h4 mb-0 text-decoration-none"
                href={brandHref}
                onClick={closeMenus}
              >
                {renderBrandVisual(false)}
              </a>
            )}

            <button
              type="button"
              className="navbar-close btn p-0 border-0 bg-transparent"
              aria-label="Tutup menu navigasi"
              onClick={closeMenus}
            >
              <CloseIcon />
            </button>
          </div>

          <div className={styles.drawerSearch}>
            <HeaderSearch location={location} onNavigate={closeMenus} />
          </div>

          <div className={styles.drawerLinks}>
            <ul className="nav flex-column">
              {drawerItems.map((item, idx) => {
                const hasChildren =
                  Array.isArray(item.children) && item.children.length > 0

                return (
                  <li key={`${item.label}-${idx}`} className="nav-item mb-3">
                    {renderNavLink(
                      item,
                      `btn btn-link p-0 text-start text-dark fw-semibold ${styles.drawerLinkBtn}`,
                      styles.navLinkActive
                    )}

                    {hasChildren && (
                      <ul className={styles.drawerSubList}>
                        {item.children.map((child, cIdx) => (
                          <li key={`${child.label}-${cIdx}`} className="mb-2">
                            {renderNavLink(
                              child,
                              `btn btn-link p-0 text-start text-secondary ${styles.drawerLinkBtn}`,
                              styles.navLinkActive
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="mt-auto">
            {renderActionLink(
              secondaryAction,
              "btn btn-sm w-100 mb-3 btn-outline-primary"
            )}
            {renderActionLink(primaryAction, "btn btn-sm w-100 btn-primary")}
          </div>
        </nav>
      </div>
    </header>
  )
}

export default AltHeader
