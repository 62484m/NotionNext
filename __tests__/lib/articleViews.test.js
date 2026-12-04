import { act, render, screen } from '@testing-library/react'
import {
  getArticleCounter,
  mergeArticleViews,
  publishArticleViews,
  readPageViews
} from '@/lib/plugins/articleViews'
import { PostMeta } from '@/themes/endspace/components/PostMeta'

const host = 'https://shengbeiwang.org'
const post = {
  id: '672e9d8a-dbf7-82d1-9f13-015a47a5c951',
  slug: 'article/how-to-use',
  type: 'Post',
  title: '使用教程',
  wordCount: 100
}

test('old links, new links and campaign parameters use one article counter', () => {
  const oldUrl = new URL(`${host}/article/${post.id}`)
  const newUrl = new URL(`${host}/article/how-to-use?utm_source=test#read`)
  const counter = getArticleCounter(post, oldUrl)
  expect(getArticleCounter(post, newUrl)).toEqual(counter)
  expect(counter.url).toBe(oldUrl.href)
  expect(counter.legacy).toHaveLength(1)
  expect(counter.legacy[0].url).toBe(`${host}/article/how-to-use`)
  expect(counter.legacy[0].count).toBeGreaterThan(0)
})

test('an article already using its stable URL does not add that count again', () => {
  const url = new URL(`${host}/article/${post.id}`)
  const counter = getArticleCounter({ ...post, slug: url.pathname }, url)
  expect(counter.legacy.map(entry => entry.url)).not.toContain(counter.url)
  expect(mergeArticleViews(3, [523])).toBe(526)
  expect(mergeArticleViews(3, [0])).toBe(3)
  expect(mergeArticleViews(0, [])).toBeNull()
  expect(mergeArticleViews(null, [523])).toBeNull()
  expect(mergeArticleViews(3, [null])).toBeNull()
  expect(readPageViews({ site_pv: 1000 })).toBeNull()
})

test('the header inserts the count after the word count only when data arrives', () => {
  const { rerender } = render(<PostMeta post={post} />)
  const wordCount = screen.getByText('100 CHARS')
  expect(screen.queryByText(/浏览/)).not.toBeInTheDocument()
  act(() => publishArticleViews(post.id, 526))
  const count = screen.getByText('浏览 526 次')
  expect(wordCount.parentElement.nextElementSibling).toContainElement(count)
  rerender(<PostMeta post={{ ...post, id: '3c9e9d8a-dbf7-80cd-90d8-fac909b15341' }} />)
  expect(screen.queryByText(/浏览/)).not.toBeInTheDocument()
})
