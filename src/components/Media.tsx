type Embed = { src: string; tall?: boolean }

function getEmbed(url: string): Embed | null {
  if (!url.startsWith("http")) return null // local file

  const { hostname, pathname, searchParams } = new URL(url)
  const host = hostname.replace(/^(www|m|old|new)\./, "")

  if (host === "youtube.com" || host === "youtu.be") {
    const id =
      host === "youtu.be"
        ? pathname.split("/")[1]
        : searchParams.get("v") ?? pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1]
    if (!id) return null
    // loop only works on YouTube if playlist is set to the same id
    return { src: `https://www.youtube-nocookie.com/embed/${id}?playsinline=1` }
  }

  if (host === "twitter.com" || host === "x.com") {
    const id = pathname.match(/\/status\/(\d+)/)?.[1]
    return id ? { src: `https://platform.twitter.com/embed/Tweet.html?id=${id}&theme=dark&dnt=true`, tall: true } : null
  }

  if (host === "reddit.com" && pathname.includes("/comments/")) {
    return { src: `https://embed.reddit.com${pathname}?embed=true&theme=dark`, tall: true }
  }

  return null
}

export default function Media({ src, poster, title }: { src: string; poster?: string; title: string }) {
  const embed = getEmbed(src)

  if (!embed) {
    return <video src={src} poster={poster} controls playsInline preload="metadata" className="aspect-video w-full object-cover" />
  }

  return (
    <iframe
      src={embed.src}
      title={title}
      loading="lazy"
      allow="encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      className={`w-full border-0 ${embed.tall ? "h-[28rem]" : "aspect-video"}`}
    />
  )
}