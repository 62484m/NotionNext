import busuanzi from '@/lib/plugins/busuanzi'
import { useRouter } from 'next/router'
import { useGlobal } from '@/lib/global'
// import { useRouter } from 'next/router'
import { useEffect, useRef } from 'react'
import { getArticleCounter } from '@/lib/plugins/articleViews'

export default function Busuanzi ({ post }) {
  const { theme } = useGlobal()
  const router = useRouter()
  const lastVisit = useRef()

  useEffect(() => {
    if (!theme || !router.isReady) return
    const url = new URL(window.location.href)
    const article = getArticleCounter(post, url)
    const visit = article?.url || url.pathname + url.search
    if (visit === lastVisit.current) return
    lastVisit.current = visit
    busuanzi.fetch(article, url.href)
  }, [theme, router.isReady, router.asPath, post])

  return null
}
