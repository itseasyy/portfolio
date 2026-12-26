import { lazy, Suspense, useEffect, useState } from "react"
import Shapes from "./Shapes"

const Head = lazy(() => import("./Head"))

export default function About() {
  // Setting up the head can stall a phone, so there it waits for the intro to finish
  const [loadHead, setLoadHead] = useState(() => !window.matchMedia("(pointer: coarse)").matches)
  useEffect(() => {
    const timer = setTimeout(() => setLoadHead(true), 2000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section id="about" className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-8 px-6 py-24 lg:grid-cols-2">
      <Shapes variant="landing" />
      
      {/* First in the markup, so it sits on top on mobile */}
      <div className="h-80 sm:h-96 lg:order-2 lg:h-[34rem]">
        <Suspense fallback={null}>
          {loadHead && <Head />}
        </Suspense>
      </div>
      <div className="max-w-lg space-y-5 text-lg leading-relaxed text-indigo-100/80">
        <h2 className="text-4xl font-semibold text-white sm:text-6xl">About me</h2>
        <p>I'm EasyDev, a Roblox scripter based in Egypt. I've been writing Luau for over four years.</p>
        <p>I like building systems that are useful, complex and modular, the kind you can drop into a project and keep extending.</p>
        <p>I've recently started taking commissions.</p>
      </div>
    </section>
  )
}