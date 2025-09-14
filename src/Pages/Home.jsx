import React, { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";

import { Hero } from "../Components/Hero/Hero";
import { Popular } from "../Components/Popular/Popular";
import { NewCollections } from "../Components/NewCollections/NewCollections";
import FreshnessSlider from "../Components/FreshnessSlider/FreshnessSlider";
import { Testimonials } from "../Components/Testimonials/Testimonials";
import ExcellenceSection from "../Components/ExcellenceSection/ExcellenceSection";
import ActiveVideo from "../Components/ActiveVideo/ActiveVideo";


export const Home = () => {
  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
      easing: "ease-in-out",
    });
  }, []);

  return (
    <main>
      <section data-aos="fade-up" className="hero-section">
        <Hero />
      </section>

      <section data-aos="fade-up" className="hero-section">
        <ExcellenceSection />
      </section>

      <div className="pattern-wrapper">
        <section data-aos="fade-up">
          <Popular />
        </section>
      </div>

      <section data-aos="fade-up">
        <FreshnessSlider />
      </section>

      <div className="pattern-wrapper">
        <section data-aos="fade-up">
          <NewCollections />
        </section>
      </div>

     

      <div className="pattern-wrapper">
        <section data-aos="fade-up">
          <ActiveVideo />
        </section>
      </div>

      <div className="pattern-wrapper">
        <section data-aos="fade-up" className="newsletter-section">
          <Testimonials />
        </section>
      </div>
    </main>
  );
};

export default Home;
