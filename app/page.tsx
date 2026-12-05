import Nav from "@/components/Nav";
import Hero from "@/components/home/Hero";
import TrustedBy from "@/components/home/TrustedBy";
import Work from "@/components/home/Work";
import Outcomes from "@/components/home/Outcomes";
import WhatWeBuild from "@/components/home/WhatWeBuild";
// import MobileApp from "@/components/home/MobileApp";
import HowItWorks from "@/components/HowItWorks";
import Numbers from "@/components/home/Numbers";
import About from "@/components/home/About";
import FinalCTA from "@/components/home/FinalCTA";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="bg-white text-[#0a0a0a]" style={{ overflowX: "clip" }}>
      <Nav lightText />
      <Hero />
      <TrustedBy />
      <Outcomes />
      <WhatWeBuild />
      {/* <MobileApp /> */}
      <Work />
      <HowItWorks />
      <Numbers />
      <About />
      <FinalCTA />
      <Footer />
    </main>
  );
}
