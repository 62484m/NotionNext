import shortUrlHistory from './shengbeiwangArticleViewHistory.json'

const counts = new Map()
const listeners = new Set()

export function getArticleCounter(post, url) {
  if (post?.type !== 'Post' || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(post.id)) {
    return null
  }

  // Keep one counter for a Notion article even when its public slug changes.
  const stablePath = `/article/${post.id.toLowerCase()}`
  const publicPath = '/' + (post.slug || '').replace(/^\/+|\/+$/g, '')
  const verifiedHistory = url.hostname === 'shengbeiwang.org' ? shortUrlHistory[post.id] : null
  const paths = new Set([verifiedHistory?.path, publicPath])
  const legacy = [...paths]
    .filter(path => path?.startsWith('/article/') && path !== stablePath)
    .map(path => ({
      url: url.origin + path,
      count: path === verifiedHistory?.path ? verifiedHistory.count : null
    }))

  return { id: post.id, url: url.origin + stablePath, legacy }
}

export function readPageViews(stats) {
  const count = stats?.page_pv
  return Number.isSafeInteger(count) && count >= 0 ? count : null
}

export function mergeArticleViews(current, legacy) {
  if (current == null || legacy.some(count => count == null)) return null
  const total = legacy.reduce((sum, count) => sum + count, current)
  return Number.isSafeInteger(total) && total > 0 ? total : null
}

export function getArticleViews(id) {
  return counts.get(id) ?? null
}

export function publishArticleViews(id, count) {
  if (count == null || count <= (counts.get(id) ?? 0)) return
  counts.set(id, count)
  listeners.forEach(listener => listener())
}

export function subscribeArticleViews(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
