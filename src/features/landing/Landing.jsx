import Navbar from '../../components/landing/Navbar'
import Hero from '../../components/landing/Hero'
import Stats from '../../components/landing/Stats'
import Roles from '../../components/landing/Roles'
import Flow from '../../components/landing/Flow'
import Compare from '../../components/landing/Compare'
import Trust from '../../components/landing/Trust'
import Docs from '../../components/landing/Docs'
import Roadmap from '../../components/landing/Roadmap'
import Voices from '../../components/landing/Voices'
import Faq from '../../components/landing/Faq'
import Cta from '../../components/landing/Cta'
import Footer from '../../components/landing/Footer'
import LandingChat from '../../components/landing/LandingChat'

export default function Landing() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Navbar />

      <main id="main">
        <Hero />
        <Stats />
        <Roles />
        <Flow />
        <Compare />
        <Trust />
        <Docs />
        <Roadmap />
        <Voices />
        <Faq />
        <Cta />
      </main>

      <Footer />
      <LandingChat />
    </>
  )
}
