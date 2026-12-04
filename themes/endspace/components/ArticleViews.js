import { IconEye } from '@tabler/icons-react'
import { useEffect, useSyncExternalStore } from 'react'
import { getArticleViews, subscribeArticleViews } from '@/lib/plugins/articleViews'
import { fetchArticleViews } from '@/lib/plugins/busuanzi'

const noServerCount = () => null

export function ArticleViews({ post, cardRef }) {
  const views = useSyncExternalStore(
    subscribeArticleViews,
    () => getArticleViews(post.id),
    noServerCount
  )

  useEffect(() => {
    const card = cardRef?.current
    if (!card) return

    if (typeof IntersectionObserver !== 'function') {
      fetchArticleViews(post)
      return
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        observer.disconnect()
        fetchArticleViews(post)
      }
    }, { rootMargin: '160px 0px' })
    observer.observe(card)
    return () => observer.disconnect()
  }, [cardRef, post])

  if (views == null) return null

  return (
    <span className="flex items-center gap-2 whitespace-nowrap" data-article-views={views}>
      <IconEye
        size={cardRef ? 12 : 14}
        stroke={1.5}
        className="text-[var(--endspace-text-muted)]"
        aria-hidden="true"
      />
      <span>浏览 {views.toLocaleString('zh-CN')} 次</span>
    </span>
  )
}
