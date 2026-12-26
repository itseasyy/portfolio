import { useState, type FormEvent } from "react"
import { motion } from "motion/react"
import Glass from "./Glass"
import Shapes from "./Shapes"

// Fill these in. Anything left empty stays hidden.
const EMAIL = "easydev.work@gmail.com"
const DISCORD = "itseasyyy"
const GITHUB = "itseasyy"
const TWITTER = "easydev_rblx"

const field = "w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none focus:border-cyan-300"
const pill = "cursor-pointer rounded-full px-6 py-3 font-medium"

export default function Contact() {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(DISCORD)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  // Opens the visitor's email app with the message filled in
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const subject = encodeURIComponent(`Commission request from ${data.get("name")}`)
    const body = encodeURIComponent(String(data.get("message")))
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`
  }

  return (
    <section id="contact" className="relative px-6 py-32 text-center">
      <Shapes variant="contact" />
      <div className="aurora left-1/3 top-24 size-96 bg-cyan-500" />
      <div className="relative mx-auto max-w-xl">
        <h2 className="text-4xl font-semibold sm:text-6xl">Got something to build?</h2>
        <p className="mt-4 text-lg text-indigo-100/70">I'm taking commissions. Tell me what your game needs.</p>

        {EMAIL && (
          <Glass className="mt-10 rounded-[2rem] p-5 text-left">
            <form onSubmit={send} className="space-y-3">
              <input name="name" required placeholder="Your name" aria-label="Your name" className={field} />
              <textarea name="message" required rows={4} placeholder="What should I build?" aria-label="Your message" className={field} />
              <button className="w-full cursor-pointer rounded-full bg-gradient-to-r from-cyan-300 to-pink-400 py-3 font-semibold text-black">
                Write the email
              </button>
            </form>
          </Glass>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <motion.a href={`https://github.com/${GITHUB}`} whileHover={{ scale: 1.07 }} whileTap={{ scale: 0.92 }}>
            <Glass className={pill}>GitHub</Glass>
          </motion.a>
          {DISCORD && (
            <motion.button onClick={copy} whileHover={{ scale: 1.07 }} whileTap={{ scale: 0.92 }}>
              <Glass className={pill}>{copied ? "Copied" : `Discord: ${DISCORD}`}</Glass>
            </motion.button>
          )}
          {EMAIL && (
            <motion.a href={`mailto:${EMAIL}`} whileHover={{ scale: 1.07 }} whileTap={{ scale: 0.92 }}>
              <Glass className={pill}>Email me</Glass>
            </motion.a>
          )}
          {TWITTER && (
            <motion.a href={`https://x.com/${TWITTER}`} whileHover={{ scale: 1.07 }} whileTap={{ scale: 0.92 }}>
              <Glass className={pill}>Twitter</Glass>
            </motion.a>
          )}
        </div>
      </div>
    </section>
  )
}