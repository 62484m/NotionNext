import { render, screen } from '@testing-library/react'
import QQGroupLink, { readQQGroupLink } from '@/themes/endspace/components/QQGroupLink'
import ArticleSidebarAds from '@/themes/endspace/components/ArticleSidebarAds'

const invite = 'https://qm.qq.com/q/example'

test('accepts official HTTPS invitations and rejects unsupported destinations', () => {
  expect(readQQGroupLink(` ${invite} `)).toBe(invite)
  expect(readQQGroupLink('https://jq.qq.com/?k=example')).toBe('https://jq.qq.com/?k=example')
  for (const value of ['', 'http://qm.qq.com/q/example', 'https://qm.qq.com.fake.example', 'javascript:alert(1)']) {
    expect(readQQGroupLink(value)).toBeNull()
  }
})

test('both layouts link directly to the same invitation, with no empty link', () => {
  const { rerender } = render(<QQGroupLink url={invite} placement='mobile' />)
  expect(screen.getByRole('link', { name: '加入 QQ 群' })).toHaveAttribute('href', invite)
  rerender(<ArticleSidebarAds sections={[]} qqGroupLink={invite} />)
  const desktop = screen.getByRole('link', { name: '加入 QQ 群' })
  expect(desktop).toHaveAttribute('href', invite)
  expect(desktop).toHaveAttribute('target', '_blank')
  rerender(<ArticleSidebarAds sections={[]} />)
  expect(screen.queryByRole('link', { name: '加入 QQ 群' })).not.toBeInTheDocument()
})
