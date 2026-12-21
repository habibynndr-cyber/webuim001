
import React from "react"

//import React from "react"

const Hero = () => {
  return (
    <section className="hero-section">
      <img
        src="https://images.unsplash.com/photo-1796000402513-c4ba1657429a?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
        alt="Hero"
        className="hero-image"
      />

      <div className="hero-overlay"></div>

      <div className="hero-text">
        <span className="badge bg-primary mb-3">
          blog artikel
        </span>

        <h1>
          ISLAMIC UNIVERSITY 
          <br />
          OF MADINAH
        </h1>

        <p>
          Jelajahi berbagai artikel menarik untuk
          menambah pengetahuan dan wawasan.
        </p>

        <a href="/artikel" className="btn btn-primary btn-lg">
          Jelajahi Artikel
        </a>
      </div>
    </section>
  )
}

export default Hero

/*
const HeroSection = () => {
  return (
    <section className="hero-section">
      <div className="container-fluid p-0">
        <img
          className="img-fluid w-100 hero-image"
          src="https://images.unsplash.com/photo-1796000402513-c4ba1657429a?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
          
          alt="Pemandangan untuk website artikel"
        />
      </div>

      <div className="container hero-content bg-body p-4 p-md-5 position-relative rounded shadow-sm">
        <div className="row">
          <div className="col-md-4 text-center align-self-center">
            <div className="border-md-end border-2">
              <p className="display-4 text-secondary mb-0">
                ARTIKEL
              </p>
            </div>
          </div>

          <div className="col-md-8">
            <h1 className="display-5 fw-semibold">
              Temukan Kumpulan Artikel
            </h1>
          </div>
        </div>

        <div className="row">
          <div className="col-md-9 offset-md-1">
            <div className="mt-4 mt-md-5">
              <p className="lead text-secondary">
                Selamat datang di Website Artikel. Temukan
                berbagai informasi, wawasan, dan pengetahuan
                menarik yang disajikan untuk menambah
                perspektif dan inspirasi kamu.
              </p>

              <a href="/posts" className="btn btn-primary mt-3">
                Mulai Cari
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
*/