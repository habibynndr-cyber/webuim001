import React from "react"
import { Link } from "gatsby"
import { FaInstagram, FaFacebook, FaTelegram } from "react-icons/fa6"

const SOCIAL_LINKS = [
  { label: "Facebook", href: "#facebook", icon: <FaFacebook size="2rem" aria-hidden="true" /> },
  { label: "Instagram", href: "#instagram", icon: <FaInstagram size="2rem" aria-hidden="true" /> },
  { label: "Telegram", href: "#telegram", icon: <FaTelegram size="2rem" aria-hidden="true" /> },
]

const CATEGORIES = [
  { label: "Aqidah", to: "/artikel" },
  { label: "Fiqh", to: "/artikel" },
  { label: "Manhaj", to: "/artikel" },
  { label: "Hadits", to: "/artikel" },
  { label: "Alquran", to: "/artikel" },
  { label: "Sirah", to: "/artikel" },
  { label: "Adab", to: "/artikel" },
]

const USEFUL_LINKS = [
  { label: "Menu", to: "/" },
  { label: "Artikel", to: "/artikel" },
  { label: "FAQ", to: "/faq" },
  { label: "Kegiatan", to: "/library" },
]

const CONTACT_ITEMS = [
  "Address: Purwokerto, Banyumas",
  "Email: latief@gmail.com",
  "Phone: +6289 8729 88",
]

const FooterHeading = ({ title }) => (
  <>
    <h6 className="text-uppercase text-white fw-bold">{title}</h6>
    <hr
      className="mb-4 mt-0 d-inline-block mx-auto"
      style={{
        width: "60px",
        backgroundColor: "#7c4dff",
        height: "2px",
      }}
    />
  </>
)

const Footer = () => {
  return (
    <footer
      className="text-center text-lg-start text-white w-100"
      style={{
        backgroundColor: "#1c2331",
        margin: 0,
        padding: 0,
        borderTop: "7px solid #0f766e",
      }}
    >
      {/* Footer Links */}
      <section>
        <div className="container-fluid px-4 text-center text-md-start pt-4">
          <div className="row mt-3">
            {/* Website Information */}
            <div className="col-md-6 col-lg-3 mx-auto mb-4">
              <FooterHeading title="Website Artikel" />
              <p className="mb-0">webpages berisi artikel fawaid</p>
            </div>

            {/* Kategori */}
            <div className="col-md-6 col-lg-2 mx-auto mb-4">
              <FooterHeading title="Categories" />
              <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
                {CATEGORIES.map(({ label, to }) => (
                  <li key={label} className="mb-0">
                    <Link to={to} className="text-white">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Useful Links */}
            <div className="col-md-4 col-lg-2 mx-auto mb-4">
              <FooterHeading title="Useful Links" />
              <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
                {USEFUL_LINKS.map(({ label, to }) => (
                  <li key={label} className="mb-0">
                    <Link to={to} className="text-white">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div className="col-md-4 col-lg-3 mx-auto mb-4">
              <FooterHeading title="Contact" />
              <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
                {CONTACT_ITEMS.map(item => (
                  <li key={item} className="mb-0">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Social Media */}
            <div className="col-md-4 col-lg-2 mx-auto mb-4">
              <FooterHeading title="Social Media" />
              <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
                {SOCIAL_LINKS.map(({ label, href, icon }) => (
                  <li key={label} className="mb-0">
                    <a
                      href={href}
                      className="text-white d-inline-flex align-items-center gap-3"
                    >
                      {icon}
                      <span>{label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Copyright */}
      <div
        className="text-center p-3"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.2)" }}
      >
        © {new Date().getFullYear()} Barlingmascakeb. Hak Cipta Dilindungi.
      </div>
    </footer>
  )
}

export default Footer
