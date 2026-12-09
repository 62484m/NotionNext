/** @jest-environment node */

import { renderToString } from 'react-dom/server'
import Loadable from 'next/dist/shared/lib/loadable.shared-runtime'
import { useRouter } from 'next/router'
import { DynamicLayout, getBaseLayoutByTheme } from '@/themes/theme'

jest.unmock('next/dynamic')
jest.mock('next/config', () => () => ({
  publicRuntimeConfig: { THEMES: ['endspace', 'example'] }
}))
jest.mock('next/router', () => ({ useRouter: jest.fn() }))

jest.mock('@/themes/endspace', () => ({
  LayoutBase: ({ children }) => <main id='theme-endspace'>{children}</main>,
  LayoutIndex: () => <section id='home-cards'><a href='/article/demo'>Demo Post</a></section>,
  LayoutCategoryIndex: () => <section id='category-list'><a href='/category/review'>Reviews</a></section>,
  LayoutArchive: () => <section id='archive-list'><a href='/article/demo'>Archive Post</a></section>,
  LayoutTagIndex: () => <section id='tag-list'><a href='/tag/ok'>#OK</a></section>,
  LayoutPostList: () => <section id='post-list'><a href='/article/demo'>List Post</a></section>,
  LayoutSearch: () => <section id='search-page'>Search</section>,
  LayoutSlug: ({ post }) => <article>{post.title}</article>,
  Layout404: () => <section id='not-found'>404</section>
}))

jest.mock('@/themes/example', () => ({
  LayoutSlug: () => <article>Example theme article</article>
}))

it('includes all primary Endspace layouts in the first cold server render', async () => {
  // Next Pages Router preloads top-level registered dynamic components before rendering.
  await Loadable.preloadAll()
  const Base = getBaseLayoutByTheme('endspace')

  useRouter.mockReturnValue({ asPath: '/article/runhua' })
  const articleHtml = renderToString(
    <Base>
      <DynamicLayout theme='endspace' layoutName='LayoutSlug' post={{ title: 'Lubricant guide' }} />
    </Base>
  )
  expect(articleHtml).toContain('<main id="theme-endspace"><article>Lubricant guide</article></main>')

  useRouter.mockReturnValue({ asPath: '/' })
  const homeHtml = renderToString(
    <Base>
      <DynamicLayout theme='endspace' layoutName='LayoutIndex' />
    </Base>
  )
  expect(homeHtml).toContain('<a href="/article/demo">Demo Post</a>')

  useRouter.mockReturnValue({ asPath: '/category' })
  const categoryHtml = renderToString(
    <Base>
      <DynamicLayout theme='endspace' layoutName='LayoutCategoryIndex' />
    </Base>
  )
  expect(categoryHtml).toContain('<a href="/category/review">Reviews</a>')

  useRouter.mockReturnValue({ asPath: '/archive' })
  const archiveHtml = renderToString(
    <Base>
      <DynamicLayout theme='endspace' layoutName='LayoutArchive' />
    </Base>
  )
  expect(archiveHtml).toContain('<a href="/article/demo">Archive Post</a>')
})

it('respects the requested alternate theme for an article layout', async () => {
  useRouter.mockReturnValue({ asPath: '/article/runhua?theme=example' })
  const page = <DynamicLayout theme='endspace' layoutName='LayoutSlug' />
  renderToString(page)
  await Loadable.preloadAll()

  expect(renderToString(page)).toContain('<article>Example theme article</article>')
})
