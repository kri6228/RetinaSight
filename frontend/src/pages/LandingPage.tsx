import Navbar from '../components/landingpage/Navbar'
import HeroSection from '../components/landingpage/HeroSection'
import TrustStrip from '../components/landingpage/TrustStrip'
import DiagnosticJourney from '../components/landingpage/DiagnosticJourney'
import DiagnosticLens from '../components/landingpage/DiagnosticLens'
import SeverityExplorer from '../components/landingpage/SeverityExplorer'
import ExplainableAI from '../components/landingpage/ExplainableAI'
import ClinicalWorkflow from '../components/landingpage/ClinicalWorkflow'
import ClinicalImpact from '../components/landingpage/ClinicalImpact'
import CTASection from '../components/landingpage/CTASection'
import Footer from '../components/landingpage/Footer'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-clinicalBg text-mainText flex flex-col scroll-smooth overflow-x-hidden">
      {/* Navigation Header overlay */}
      <Navbar />

      {/* Hero Intro section (Pale blue background) */}
      <HeroSection />

      {/* Capability highlights (Deep navy background strip) */}
      <TrustStrip />

      <main className="flex-1">
        {/* Step-by-step pipeline journey (Warm off-white background) */}
        <DiagnosticJourney />

        {/* Draggable attention lens slider (Light clinical blue background) */}
        <DiagnosticLens />

        {/* Severity class spectrum explorer (Warm off-white background) */}
        <SeverityExplorer />

        {/* Explainability break (Deep navy background) */}
        <ExplainableAI />

        {/* Connection flow diagrams (Light clinical blue background) */}
        <ClinicalWorkflow />

        {/* Connected outcomes block (Warm off-white background) */}
        <ClinicalImpact />
      </main>

      {/* Final Action Call (Primary navy background) */}
      <CTASection />

      {/* Disclaimer and navigation footer (Deep navy background) */}
      <Footer />
    </div>
  )
}
