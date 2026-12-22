import Hero from "../components/site/Hero";
import Families from "../components/site/Families";
import HowItWorks from "../components/site/HowItWorks";
import AlertSection from "../components/site/AlertSection";
import Statement from "../components/site/Statement";
import StatusSection from "../components/site/StatusSection";
import Clinicians from "../components/site/Clinicians";
import About from "../components/site/About";
import Faq from "../components/site/Faq";
import Waitlist from "../components/site/Waitlist";
import { usePageMeta } from "../seo";

function HomePage() {
  usePageMeta("/");

  return (
    <>
      <Hero />
      {/* The page moves between night and day only four times: each light
          stretch is one sheet laid over the navy ground (.sheet, index.css). */}
      <div className="sheet">
        <Families />
      </div>
      <HowItWorks />
      <AlertSection />
      <Statement />
      <div className="sheet">
        <StatusSection />
        <Clinicians />
        <About />
        <Faq />
      </div>
      <Waitlist />
    </>
  );
}

export default HomePage;
