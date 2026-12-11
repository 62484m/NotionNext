import { useEffect, useState } from 'react'
import { IconArrowUpRight, IconX } from '@tabler/icons-react'

const STORAGE_KEY = 'sbw_org_v2_banner_dismissed_v1'
const TARGET_URL = 'https://shengbeiwang.com/?utm_source=shengbeiwang_org&utm_medium=top_banner'

/**
 * Soft, non-intrusive top referral banner pointing .org readers to the 2.0 community on .com.
 * Keeps existing SEO structure untouched and supports per-session dismiss.
 */
export default function V2RedirectBanner() {
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.sessionStorage.getItem(STORAGE_KEY) === '1') {
        setDismissed(true)
      }
    } catch {
      // ignore storage access issues
    }
  }, [])

  const handleDismiss = () => {
    setDismissed(true)
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(STORAGE_KEY, '1')
      }
    } catch {
      // ignore
    }
  }

  if (dismissed) return null

  return (
    <aside
      aria-label="圣杯网 2.0 新版提示"
      className="w-full border-b border-zinc-200/90 bg-[#f7f7f5] text-zinc-700"
    >
      <div className="mx-auto flex max-w-screen-xl xl:max-w-screen-2xl items-center justify-between gap-3 px-4 py-2.5 md:px-8 lg:px-12">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-xs md:text-[13px] leading-relaxed">
          <span className="inline-flex shrink-0 items-center rounded bg-zinc-900 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-white">
            新版上线
          </span>
          <span className="text-zinc-700">
            圣杯网 2.0 玩家社区已启用：查综合榜单、看真人短评避坑、参与 1 秒 PK 投票
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={TARGET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-zinc-300 bg-white px-3 py-1 text-xs font-semibold text-zinc-900 transition-colors hover:border-zinc-900 hover:bg-zinc-900 hover:text-white"
          >
            <span>去新版看看</span>
            <IconArrowUpRight size={14} stroke={2} />
          </a>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="收起新版提示"
            title="收起提示"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-200/70 hover:text-zinc-700"
          >
            <IconX size={14} stroke={1.8} />
          </button>
        </div>
      </div>
    </aside>
  )
}
