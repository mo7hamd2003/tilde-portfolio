import { Intro } from "@/components/intro/Intro";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Problems } from "@/components/Problems";
import { Services } from "@/components/Services";
import { Work } from "@/components/Work";
import { Process } from "@/components/Process";
import { Matcher } from "@/components/Matcher";
import { About } from "@/components/About";
import { Proof } from "@/components/Proof";
import { Engagement } from "@/components/Engagement";
import { Faq } from "@/components/Faq";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Intro />
      <Nav />
      <main id="main">
        <Hero />
        <Problems />
        <Services />
        <Work />
        <Process />
        <Matcher />
        <About />
        <Proof />
        <Engagement />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
