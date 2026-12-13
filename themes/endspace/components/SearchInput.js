import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/router'
import { IconX } from '@tabler/icons-react'
import SmartLink from '@/components/SmartLink'
import { trackSiteSearch } from '@/lib/searchTracking'

const HOT_KEYWORDS = [
  '狂飙巨星',
  '雷系彼女',
  '穿心朋克',
  '可可狼姬',
  '麻美',
  'R20',
  '维纳斯',
  '清洗',
  '润滑油'
]

/**
 * SearchInput Component - Refined Tech Interface
 * Search input component
 */
export const SearchInput = ({ keyword = '', locale, compact = false, titleMeta = '', allNavPages = [] }) => {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState(keyword || '')
  const [isFocused, setIsFocused] = useState(false)
  const isComposingRef = useRef(false)
  const inputFocusClass = compact
    ? 'focus:bg-[var(--endspace-bg-secondary)] focus:text-[var(--endspace-text-primary)] focus:border-[var(--endspace-border-base)]'
    : 'focus:bg-black focus:text-[#FBFB46] focus:border-[var(--endspace-accent-yellow)]'
  const normalizedSearchTerm = searchTerm.trim().toLowerCase()
  const suggestions = normalizedSearchTerm
    ? allNavPages
      .filter(post => {
        const searchableText = [
          post?.title,
          post?.summary,
          post?.category,
          ...(Array.isArray(post?.tags) ? post.tags : [])
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        return searchableText.includes(normalizedSearchTerm)
      })
    : []

  useEffect(() => {
    setSearchTerm(keyword || '')
  }, [keyword])

  // 当用户在搜索框停顿且下拉联想无匹配时（未按回车直接离开），防抖 1500ms 记录缺口选题词
  useEffect(() => {
    if (isComposingRef.current) return
    const trimmed = searchTerm.trim()
    const currentKeyword = String(keyword || '').trim()
    if (trimmed.length < 2 || suggestions.length > 0 || trimmed === currentKeyword) return
    const timer = setTimeout(() => {
      if (isComposingRef.current) return
      trackSiteSearch({
        keyword: trimmed,
        resultCount: 0,
        surface: 'org_suggest'
      })
    }, 1500)
    return () => clearTimeout(timer)
  }, [searchTerm, suggestions.length, keyword])

  const submitKeyword = (value) => {
    const trimmed = String(value || '').trim()
    if (trimmed) {
      setSearchTerm(trimmed)
      router.push(`/search/${encodeURIComponent(trimmed)}`)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    submitKeyword(searchTerm)
  }

  const handleClear = () => {
    setSearchTerm('')
  }

  return (
    <div className={`${compact ? '' : 'endspace-frame p-6'} transition-colors ${isFocused && !compact ? 'border-[var(--endspace-accent-yellow)]' : ''}`}>
      <form onSubmit={handleSearch} className="space-y-4">
        {/* Search Label */}
        <div className="endspace-section-title flex flex-wrap items-baseline gap-3">
          {compact ? (
            <span className="text-3xl md:text-4xl font-black text-[var(--endspace-text-primary)] tracking-tight">
              站内搜索
            </span>
          ) : (
            <h1 className="text-2xl md:text-3xl font-black text-[var(--endspace-text-primary)] tracking-tight">
              按型号 / 品牌查测评
            </h1>
          )}
          {titleMeta && (
            <span className="endspace-section-meta">
              {titleMeta}
            </span>
          )}
        </div>

        {/* Search Input Container */}
        <div className="relative group">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onCompositionStart={() => { isComposingRef.current = true }}
            onCompositionEnd={() => { isComposingRef.current = false }}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="输入品牌、型号或问题，例如：狂飙巨星、雷系彼女、麻美、清洗"
            aria-label="按型号、品牌或关键词搜索测评"
            className={`w-full px-4 py-3 bg-[var(--endspace-bg-secondary)] border border-[var(--endspace-border-base)] text-[var(--endspace-text-primary)] ${inputFocusClass} focus:outline-none transition-colors pr-24 text-sm placeholder-[var(--endspace-text-muted)]`}
          />

          {isFocused && suggestions.length > 0 && (
            <div
              className="absolute left-0 right-0 top-full z-30 mt-2 max-h-80 overflow-y-auto border border-[var(--endspace-border-base)] bg-[var(--endspace-bg-primary)] shadow-lg"
              onMouseDown={event => event.preventDefault()}
            >
              {suggestions.map((post, index) => (
                <SmartLink
                  key={post.id || post.slug}
                  href={`/${post.slug}`}
                  onClick={() => {
                    trackSiteSearch({
                      keyword: searchTerm,
                      resultCount: suggestions.length,
                      surface: 'org_suggest'
                    })
                  }}
                >
                  <div className="group/item flex cursor-pointer items-start gap-3 border-b border-[var(--endspace-border-base)] px-3 py-2.5 last:border-b-0 hover:bg-[#FBFB46]">
                    <span className="mt-0.5 w-5 flex-shrink-0 text-[10px] font-mono text-[var(--endspace-text-muted)] group-hover/item:text-black">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold text-[var(--endspace-text-primary)] group-hover/item:text-black">
                        {post.title || post.slug}
                      </div>
                      <div className="mt-1 truncate text-[10px] text-[var(--endspace-text-muted)] group-hover/item:text-black">
                        {[post.category, ...(Array.isArray(post.tags) ? post.tags.slice(0, 3).map(tag => `#${tag}`) : [])]
                          .filter(Boolean)
                          .join(' / ') || '文章'}
                      </div>
                    </div>
                  </div>
                </SmartLink>
              ))}
            </div>
          )}

          {/* Clear Button */}
          {searchTerm && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="清空搜索"
              className="absolute right-16 top-1/2 -translate-y-1/2 text-[var(--endspace-text-muted)] hover:text-red-500 transition-colors px-2"
            >
              <IconX size={14} stroke={1.5} />
            </button>
          )}

          {/* Search Button (Enter) */}
          <button
            type="submit"
            aria-label="搜索"
            className="absolute right-1 top-1 bottom-1 px-4 bg-[var(--endspace-bg-tertiary)] text-black hover:bg-[#FBFB46] hover:text-black transition-colors font-bold text-xs border-l border-[var(--endspace-border-base)]"
          >
            搜索
          </button>
        </div>

        {/* Hot Keywords */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--endspace-text-muted)]">
          <span className="font-medium text-[var(--endspace-text-secondary)]">热门搜索：</span>
          {HOT_KEYWORDS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => submitKeyword(term)}
              className="px-2.5 py-1 border border-[var(--endspace-border-base)] text-[var(--endspace-text-primary)] hover:bg-[#FBFB46] hover:border-black hover:text-black transition-colors"
            >
              {term}
            </button>
          ))}
        </div>
      </form>
    </div>
  )
}

export default SearchInput
