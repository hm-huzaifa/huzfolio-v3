import { Capabilities } from "@/components/Capabilities";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { FeaturedWork } from "@/components/FeaturedWork";
import { Hero } from "@/components/Hero";
import { Section } from "@/components/Section";
import { Services } from "@/components/Services";
import { WorkIndex } from "@/components/WorkIndex";

export default function Home() {
  return (
    <>
      <Hero />
      <Section
        id="work"
        title="Selected work"
        intro="Production systems I designed and built. Open one for the full story."
      >
        <FeaturedWork />
        <div className="mt-16 md:mt-24">
          <WorkIndex />
        </div>
      </Section>
      <Section
        id="experience"
        title="Experience"
        intro="Open a role for the details."
      >
        <Experience />
      </Section>
      <Section id="skills" title="Toolkit">
        <Capabilities />
      </Section>
      <Section id="services" title="Client work">
        <Services />
      </Section>
      <Contact />
    </>
  );
}
