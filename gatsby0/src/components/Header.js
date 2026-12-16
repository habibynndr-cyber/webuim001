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

  // Tutup dropdown submenu saat klik di luar header
  React.useEffect(() => {
    const handleClickOutside = event => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenDropdown(null)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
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

    const hasHomeLink = primaryNav.items.some(item => item.url === "/")
    if (hasHomeLink) {
      return primaryNav.items
    }

    return [
      { label: "Beranda", url: "/", target: "_self", children: [] },
      ...primaryNav.items,
    ]
  }, [primaryNav])

  const currentPath = location?.pathname || ""

  const isPathActive = url => {
    if (!url) return false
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
            <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-1">
              {navItems.map((item, idx) => {
                const hasChildren =
                  Array.isArray(item.children) && item.children.length > 0

                if (hasChildren) {
                  const isDropdownOpen = openDropdown === idx
                  return (
                    <li
                      key={`${item.label}-${idx}`}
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
