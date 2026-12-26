import { useEffect, useState } from "react"
import { MotionConfig } from "motion/react"
import Stars from "./components/Stars"
import Navbar from "./components/Navbar"
import Landing from "./components/Landing"
import About from "./components/About"
import Works from "./components/Works"
import Journey from "./components/Journey"
import Contact from "./components/Contact"
import Payment from "./components/Payment"
import Testimonials from "./components/Testimonials"

export default function App() {
  const [ready, setReady] = useState(false)

  // Hold the page still while the intro plays
  useEffect(() => {
    history.scrollRestoration = "manual"
    if (!ready) window.scrollTo(0, 0)
    document.documentElement.style.overflow = ready ? "" : "hidden"
  }, [ready])

  return (
    <MotionConfig reducedMotion="user">
      {ready && <Navbar />}
      <Landing ready={ready} onReady={() => setReady(true)} />

      {/* Solid layer that slides over the slower landing */}
      <main className="relative z-10 overflow-x-clip rounded-t-[2.5rem] border-t border-white/10 bg-[#070914] shadow-[0_-30px_80px_#000a]">
        <div className="pointer-events-none sticky top-0 mb-[-100vh] h-screen">
          <Stars />
        </div>
        <div className="relative">
          <About />
          <Works />
          <section id="process">
            <Journey />
          </section>
          <Testimonials />
          <Payment />
          <Contact />
        </div>
      </main>
    </MotionConfig>
  )
}