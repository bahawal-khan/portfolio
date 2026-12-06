import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { About } from "@/components/sections/About";
import { Hero } from "@/components/sections/Hero";
import { Skills } from "@/components/sections/Skills";
import { Projects } from "@/components/sections/Projects";
import { SystemDesign } from "@/components/sections/SystemDesign";
import { ResumeBanner } from "@/components/sections/ResumeBanner";
import { Marquee } from "@/components/sections/Marquee";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { Contact } from "@/components/sections/Contact";

export default function HomePage() {
  return (
    <>
      <ScrollProgress />
      <Header />
      <main className="flex-1">
        <Hero />
        <Marquee />
        <About />
        <Projects />
        <Skills />
        <SystemDesign />
        <ResumeBanner />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
