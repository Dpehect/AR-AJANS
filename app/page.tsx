import Providers from "@/components/Providers";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Showcase from "@/components/Showcase";
import About from "@/components/About";
import Portfolio from "@/components/Portfolio";
import Services from "@/components/Services";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <Providers>
      <a href="#isler" className="skip">
        İçeriğe geç
      </a>
      <Header />
      <main>
        <Hero />
        <Showcase />
        <About />
        <Portfolio />
        <Services />
        <Contact />
      </main>
      <Footer />
      <div className="grain" aria-hidden="true" />
    </Providers>
  );
}
