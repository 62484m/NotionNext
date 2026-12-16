import {
  DEFAULT_SEARCH_LOG_ENDPOINT,
  normalizeSearchKeyword,
  resetSearchTrackingCache,
  shouldSendRemoteSearchLog,
  trackSiteSearch
} from '@/lib/searchTracking'

describe('searchTracking (.org)', () => {
  const originalFetch = window.fetch
  const originalLA = window.LA

  beforeEach(() => {
    resetSearchTrackingCache()
    window.sessionStorage.clear()
    window.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 204 }))
    window.LA = { track: jest.fn() }
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'visible'
    })
  })

  afterEach(() => {
    window.fetch = originalFetch
    window.LA = originalLA
    delete process.env.NEXT_PUBLIC_SEARCH_LOG_ENDPOINT
  })

  test('normalizes valid keywords and filters noise or sensitive inputs', () => {
    expect(normalizeSearchKeyword('  ＭＵＮＩ　埃及妖后  ')).toEqual({
      rawKeyword: 'ＭＵＮＩ 埃及妖后',
      keyword: 'muni 埃及妖后'
    })
    for (const bad of [
      '',
      ' ',
      'x',
      '字'.repeat(41),
      'user@example.com',
      '192.168.1.1',
      '13900139000',
      'https://shengbeiwang.org',
      '<script>1</script>'
    ]) {
      expect(normalizeSearchKeyword(bad)).toBeNull()
    }
  })

  test('only enables remote reporting when an explicit endpoint is configured', () => {
    expect(DEFAULT_SEARCH_LOG_ENDPOINT).toBe('')
    expect(shouldSendRemoteSearchLog('shengbeiwang.org', '')).toBe(false)
    expect(shouldSendRemoteSearchLog('www.shengbeiwang.org', '')).toBe(false)
    expect(shouldSendRemoteSearchLog('localhost', '')).toBe(false)
    expect(shouldSendRemoteSearchLog('deploy-preview-1--sbw.netlify.app', '')).toBe(false)
    expect(shouldSendRemoteSearchLog('localhost', 'http://localhost:3210/api/search-log')).toBe(true)
  })

  test('does not send remote fetch by default, still tracks 51LA and deduplicates', () => {
    const ok1 = trackSiteSearch({
      keyword: '  新品未测评  ',
      resultCount: 0,
      surface: 'org_search'
    })
    expect(ok1).toBe(true)
    expect(window.fetch).not.toHaveBeenCalled()
    expect(window.LA.track).toHaveBeenCalledTimes(1)
    expect(window.LA.track).toHaveBeenCalledWith('site_search', {
      keyword: '新品未测评',
      result_count: '0',
      no_results: '1',
      surface: 'org_search'
    })

    // 同日同入口重复搜索应去重
    const ok2 = trackSiteSearch({
      keyword: '新品未测评',
      resultCount: 0,
      surface: 'org_search'
    })
    expect(ok2).toBe(false)
    expect(window.LA.track).toHaveBeenCalledTimes(1)
  })

  test('sends remote CORS beacon when explicit endpoint is provided', () => {
    const customEndpoint = 'https://example.invalid/api/search-log'
    const ok = trackSiteSearch({
      keyword: '  测试词  ',
      resultCount: 1,
      surface: 'org_suggest',
      endpoint: customEndpoint
    })
    expect(ok).toBe(true)
    expect(window.fetch).toHaveBeenCalledTimes(1)
    expect(window.fetch).toHaveBeenCalledWith(
      customEndpoint,
      expect.objectContaining({
        method: 'POST',
        mode: 'cors',
        credentials: 'omit',
        keepalive: true,
        body: JSON.stringify({
          keyword: '测试词',
          resultCount: 1,
          surface: 'org_suggest'
        })
      })
    )
  })

  test('does not fire when document is hidden or keyword is invalid', () => {
    const customEndpoint = 'https://example.invalid/api/search-log'
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'hidden'
    })
    expect(trackSiteSearch({ keyword: '狂飙巨星', resultCount: 2, endpoint: customEndpoint })).toBe(false)
    expect(window.fetch).not.toHaveBeenCalled()

    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'visible'
    })
    expect(trackSiteSearch({ keyword: 'a', resultCount: 0, endpoint: customEndpoint })).toBe(false)
    expect(window.fetch).not.toHaveBeenCalled()
  })
})
