export const DEFAULT_SEARCH_LOG_ENDPOINT = 'https://shengbeiwang.com/api/search-log'
export const LIVE_ORG_HOSTS = new Set(['shengbeiwang.org', 'www.shengbeiwang.org'])

const UNSAFE_KEYWORD_RE = /[:@/\\?#=<>`|\u0000-\u001f\u007f]|\d{7,}|\d{1,3}(?:\.\d{1,3}){3}/u
const sentInMemory = new Set()

function getUtcDay() {
  return new Date().toISOString().slice(0, 10)
}

/**
 * 清洗并验证站内搜索关键词，保留原始展示词与归一化归并词，过滤空白、过短/超长与敏感/恶意串。
 * @param {unknown} input
 * @returns {{ rawKeyword: string, keyword: string } | null}
 */
export function normalizeSearchKeyword(input) {
  if (typeof input !== 'string') return null
  const rawKeyword = input.trim().replace(/\s+/g, ' ')
  const keyword = rawKeyword.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase()
  if (!keyword || keyword.length < 2 || keyword.length > 40) return null
  if (UNSAFE_KEYWORD_RE.test(keyword) || UNSAFE_KEYWORD_RE.test(rawKeyword)) return null
  return { rawKeyword: rawKeyword.slice(0, 60), keyword }
}

/**
 * 仅线上正式域名（或显式配置了 NEXT_PUBLIC_SEARCH_LOG_ENDPOINT 的调试环境）向 .com 跨站上报，
 * 避免本地开发或预览环境污染正式库。
 */
export function shouldSendRemoteSearchLog(hostname, explicitEndpoint) {
  if (explicitEndpoint && String(explicitEndpoint).trim()) return true
  return LIVE_ORG_HOSTS.has(String(hostname || '').toLowerCase())
}

function markDeduped(storageKey) {
  if (sentInMemory.has(storageKey)) return false
  try {
    if (window.sessionStorage.getItem(storageKey) === '1') {
      sentInMemory.add(storageKey)
      return false
    }
  } catch {
    // 隐私模式下忽略 sessionStorage 错误，仅做内存去重
  }
  sentInMemory.add(storageKey)
  try {
    window.sessionStorage.setItem(storageKey, '1')
  } catch {
    // ignore
  }
  return true
}

function send51LaSearchEvent(cleaned, resultCount, surface) {
  if (typeof window === 'undefined') return
  const props = {
    keyword: cleaned.keyword.slice(0, 40),
    result_count: String(resultCount),
    no_results: resultCount === 0 ? '1' : '0',
    surface
  }
  const emit = () => {
    try {
      if (typeof window.LA?.track === 'function') {
        window.LA.track('site_search', props)
        return true
      }
    } catch {
      // 统计脚本异常不能影响页面交互
    }
    return false
  }
  if (emit()) return
  const sdk = document.getElementById('LA_COLLECT')
  sdk?.addEventListener('load', () => {
    setTimeout(emit, 120)
  }, { once: true })
}

/**
 * 上报 .org 站内搜索记录：
 * 1. 向 .com 受限跨站接口 /api/search-log 统一入库（不带 Cookie、不采集隐私）
 * 2. 同步向 51LA 上报 site_search 自定义事件作为备份
 */
export function trackSiteSearch({
  keyword,
  resultCount,
  surface = 'org_search',
  endpoint
} = {}) {
  if (typeof window === 'undefined') return false
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return false

  const cleaned = normalizeSearchKeyword(keyword)
  if (!cleaned) return false

  const count = Number.isFinite(Number(resultCount)) && Number(resultCount) >= 0
    ? Math.floor(Number(resultCount))
    : 0
  const safeSurface = surface === 'org_suggest' ? 'org_suggest' : 'org_search'
  const storageKey = `sbw_org_search:${getUtcDay()}:${safeSurface}:${cleaned.keyword}`
  if (!markDeduped(storageKey)) return false

  const explicitEndpoint = endpoint || process.env.NEXT_PUBLIC_SEARCH_LOG_ENDPOINT || ''
  const targetEndpoint = explicitEndpoint || DEFAULT_SEARCH_LOG_ENDPOINT
  const canSendRemote = shouldSendRemoteSearchLog(window.location?.hostname, explicitEndpoint)

  if (canSendRemote && typeof window.fetch === 'function') {
    try {
      window.fetch(targetEndpoint, {
        method: 'POST',
        mode: 'cors',
        credentials: 'omit',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyword: cleaned.rawKeyword,
          resultCount: count,
          surface: safeSurface
        })
      }).catch(() => {})
    } catch {
      // 忽略网络或拦截器异常
    }
  }

  if (LIVE_ORG_HOSTS.has(String(window.location?.hostname || '').toLowerCase()) || typeof window.LA?.track === 'function') {
    send51LaSearchEvent(cleaned, count, safeSurface)
  }

  return true
}

export function resetSearchTrackingCache() {
  sentInMemory.clear()
}
