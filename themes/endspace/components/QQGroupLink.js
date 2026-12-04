import QqFillIcon from 'remixicon-react/QqFillIcon'
import { IconArrowUpRight } from '@tabler/icons-react'

const QQ_GROUP_HOSTS = new Set(['qm.qq.com', 'jq.qq.com', 'qun.qq.com'])

export function readQQGroupLink(value) {
  if (typeof value !== 'string' || !value.trim()) return null
  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'https:' || !QQ_GROUP_HOSTS.has(url.hostname) ||
        url.username || url.password || url.port) return null
    return url.href
  } catch {
    return null
  }
}

export default function QQGroupLink({ url, placement, className }) {
  if (!url) return null

  return (
    <a
      href={url}
      target='_blank'
      rel='noopener'
      data-qq-group-entry={placement}
      className={className}
    >
      <QqFillIcon size={18} aria-hidden='true' />
      <span>加入 QQ 群</span>
      {placement === 'desktop' && <IconArrowUpRight size={16} aria-hidden='true' />}
    </a>
  )
}
