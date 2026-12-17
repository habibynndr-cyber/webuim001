
import React from "react"

const Footer = () => {
  return (
    

      
      <footer
        className="text-center text-lg-start text-white w-100"
        style={{

         backgroundColor: "#1c2331" ,
         margin: 0,
         padding: 0,
            
        }}
      >

        {/* Social Media */}
        <section
          className="d-flex justify-content-between align-items-center flex-wrap gap-3 p-4"
          style={{ backgroundColor: "#6351ce" }}
        >
          <div>
            <span>Temukan kami di Media Sosial berikut:</span>
          </div>

          <div>
            <a href="#facebook" className="text-white me-4">Facebook</a>
            <a href="#twitter" className="text-white me-4">Twitter</a>
            <a href="#instagram" className="text-white me-4">Instagram</a>
            <a href="#github" className="text-white">GitHub</a>
          </div>
        </section>

        {/* Footer Links */}
        <section>
          <div className="container-fluid px-4 text-center text-md-start mt-5">
            <div className="row mt-3">

              {/* Website Information */}
              <div className="col-md-3 col-lg-4 col-xl-3 mx-auto mb-4">
                <h6 className="text-uppercase fw-bold">
                  Website Artikel
                </h6>

                <hr
                  className="mb-4 mt-0 d-inline-block mx-auto"
                  style={{
                    width: "60px",
                    backgroundColor: "#7c4dff",
                    height: "2px",
                  }}
                />

                <p>
                  webpages berisi artikel fawaid
                </p>
              </div>

              {/* Kategori */}
              <div className="col-md-2 col-lg-2 col-xl-2 mx-auto mb-4">
                <h6 className="text-uppercase fw-bold">
                  Categories
                </h6>

                <hr
                  className="mb-4 mt-0 d-inline-block mx-auto"
                  style={{
                    width: "60px",
                    backgroundColor: "#7c4dff",
                    height: "2px",
                  }}
                />

                <p><a href="/artikel" className="text-white">Aqidah</a></p>
                <p><a href="/artikel" className="text-white">Fiqh</a></p>
                <p><a href="/artikel" className="text-white">Hadits</a></p>
                <p><a href="/artikel" className="text-white">Akhlak</a></p>
              </div>

              {/* Useful Links */}
              <div className="col-md-3 col-lg-2 col-xl-2 mx-auto mb-4">
                <h6 className="text-uppercase fw-bold">
                  Useful Links
                </h6>

                <hr
                  className="mb-4 mt-0 d-inline-block mx-auto"
                  style={{
                    width: "60px",
                    backgroundColor: "#7c4dff",
                    height: "2px",
                  }}
                />

                <p><a href="/" className="text-white">Menu</a></p>
                <p><a href="/artikel" className="text-white">Artikel</a></p>
                <p><a href="/faq" className="text-white">FAQ</a></p>
                <p><a href="/library" className="text-white">Kegiatan</a></p>
              </div>

              {/* Contact */}
              <div className="col-md-4 col-lg-3 col-xl-3 mx-auto mb-4">
                <h6 className="text-uppercase fw-bold">
                  Contact
                </h6>

                <hr
                  className="mb-4 mt-0 d-inline-block mx-auto"
                  style={{
                    width: "60px",
                    backgroundColor: "#7c4dff",
                    height: "2px",
                  }}
                />

                <p>Address: Purwokerto, Banyumas</p>
                <p>Email: latief@gmail.com</p>
                <p>Phone: +6289 8729 88</p>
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
