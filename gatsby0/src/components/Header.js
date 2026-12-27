import * as React from "react"
import { Link, graphql, useStaticQuery } from "gatsby"
import HeaderSearch from "./HeaderSearch"
import * as styles from "./Header.module.css"

const DEFAULT_NAV_ITEMS = [
  { label: "Beranda", url: "/", target: "_self", children: [] },
  { label: "Artikel", url: "/artikel", target: "_self", children: [] },
  { label: "FAQ", url: "/faq", target: "_self", children: [] },
  { label: "Library", url: "/library", target: "_self", children: [] },
]

function isExternalUrl(url) {
  return /^https?:\/\//i.test(url || "")
}

const Header = ({ location, brand }) => {
  const navRef = React.useRef(null)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [openDropdown, setOpenDropdown] = React.useState(null)

  const data = useStaticQuery(graphql`
    query SiteHeaderQuery {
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

  // Tutup dropdown submenu saat klik di luar header atau tekan Escape
  React.useEffect(() => {
    const handleClickOutside = event => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenDropdown(null)
      }
    }

    const handleKeyDown = event => {
      if (event.key === "Escape") {
        setOpenDropdown(null)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [])

  const brandName = brand || data.site?.siteMetadata?.title || "Portal Artikel"
  const brandInitial = brandName.trim().charAt(0).toUpperCase() || "P"

  const navigations = data.allCmsNavigation?.nodes || []
  const primaryNav =
    navigations.find(n => n.handle === "home-nav") || navigations[0] || null

  const navItems = React.useMemo(() => {
    if (!primaryNav || !Array.isArray(primaryNav.items) || primaryNav.items.length === 0) {
      return DEFAULT_NAV_ITEMS
    }

    return primaryNav.items
  }, [primaryNav])

  const currentPath = location?.pathname || ""

  const isPathActive = url => {
    if (!url || url === "#") return false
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
  }

  const renderNavLink = (item, className) => {
    const url = item.url || "/"
    const active = isPathActive(url)

    if (isExternalUrl(url) || item.target === "_blank") {
      return (
        <a
          href={url}
          target={item.target || "_blank"}
          rel="noopener noreferrer"
          className={className}
          onClick={closeMenus}
        >
          {item.label}
        </a>
      )
    }

    return (
      <Link
        to={url}
        className={`${className}${active ? " active" : ""}`}
        aria-current={active ? "page" : undefined}
        onClick={closeMenus}
      >
        {item.label}
      </Link>
    )
  }

  return (
    <header ref={navRef} className="site-header sticky-top">
      <nav
        className="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm"
        aria-label="Navigasi utama"
      >
        <div className="container">
          <Link
            className={`navbar-brand ${styles.brand}`}
            to="/"
            onClick={closeMenus}
          >
            <span className={styles.brandBadge} aria-hidden="true">
              {brandInitial}
            </span>
            <span>{brandName}</span>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            aria-label="Buka atau tutup menu navigasi"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(prev => !prev)}
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div
            className={`collapse navbar-collapse${menuOpen ? " show" : ""}`}
          >
            <ul className="navbar-nav align-items-lg-center me-auto mb-2 mb-lg-0 gap-lg-1">
              {navItems.map((item, idx) => {
                const children = Array.isArray(item.children) ? item.children : []
                const hasChildren = children.length > 0

                if (hasChildren) {
                  const isDropdownOpen = openDropdown === idx
                  const isDropdownActive = children.some(child =>
                    isPathActive(child.url)
                  )

                  return (
                    <li
                      key={`${item.label}-${idx}`}
                      className={`nav-item dropdown${
                        isDropdownOpen ? " show" : ""
                      }`}
                    >
                      <button
                        type="button"
                        className={`nav-link dropdown-toggle border-0 bg-transparent text-start${
                          isDropdownOpen ? " show" : ""
                        }${isDropdownActive ? " active" : ""}`}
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
                        {children.map((child, cIdx) => (
                          <li key={`${child.url || child.label}-${cIdx}`}>
                            {renderNavLink(child, "dropdown-item")}
                          </li>
                        ))}
                      </ul>
                    </li>
                  )
                }

                return (
                  <li key={`${item.label}-${idx}`} className="nav-item">
                    {renderNavLink(item, "nav-link")}
                  </li>
                )
              })}
            </ul>

            <HeaderSearch location={location} onNavigate={closeMenus} />
          </div>
        </div>
      </nav>
    </header>
  )
}

export default Header
