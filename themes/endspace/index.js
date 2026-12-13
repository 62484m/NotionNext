'use client'

import { COUPON_GIF } from '@/components/couponImages'

import Comment from '@/components/Comment'
import NotionPage from '@/components/NotionPage'
import ShareBar from '@/components/ShareBar'
import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { isBrowser } from '@/lib/utils'
import { trackSiteSearch } from '@/lib/searchTracking'
import { Transition } from '@headlessui/react'
import Image from 'next/image'
import { useRouter } from 'next/router'
import { useEffect, useRef } from 'react'
import BlogListArchive from './components/BlogListArchive'
import { BlogPostCard } from './components/BlogPostCard'
import { BlogListPage } from './components/BlogListPage'
import { BlogListScroll } from './components/BlogListScroll'
import { Footer } from './components/Footer'
import { PostLock } from './components/PostLock'
import { PostMeta } from './components/PostMeta'
import SearchInput from './components/SearchInput'
import { SideBar } from './components/SideBar'
import { SideNav } from './components/SideNav'
import TitleBar from './components/TitleBar'
import LoadingCover from './components/LoadingCover'
import MobileNav from './components/MobileNav'
import ArticleAdjacent from './components/ArticleAdjacent'
import ArticleSidebarAds from './components/ArticleSidebarAds'
import sidebarAdStyles from './components/ArticleSidebarAds.module.css'
import { readSidebarSections } from './components/sidebarSections'
import { readQQGroupLink } from './components/QQGroupLink'
import FloatingControls from './components/FloatingControls'
import V2RedirectBanner from './components/V2RedirectBanner'
import useViewportScale from './components/useViewportScale'
import replaceEndspaceSearchResult from './components/searchHighlight'
import CONFIG from './config'
import { Style } from './style'
import { IconLoader2 } from '@tabler/icons-react'

/**
 * Endspace Theme - Endfield Style
 * Base layout framework
 * @returns {JSX.Element}
 * @constructor
 */
const LayoutBase = (props) => {
  const { children, post } = props
  const { onLoading, fullWidth, locale } = useGlobal()
  const toc = post?.toc
  const isArticle = post?.type === 'Post' || post?.slug?.startsWith('article/')
  const sidebarSections = isArticle && !fullWidth && !props.lock
    ? readSidebarSections(props.NOTION_CONFIG?.ENDSPACE_SIDEBAR_ADS, post.slug)
    : []
  const qqGroupLink = readQQGroupLink(props.NOTION_CONFIG?.ENDSPACE_QQ_GROUP_LINK)
  const articleQQGroupLink = isArticle ? qqGroupLink : null
  const showArticleSidebar = sidebarSections.length > 0 || Boolean(articleQQGroupLink)

  // Article detail page vertical layout
  const LAYOUT_VERTICAL =
    post && siteConfig('ENDSPACE_ARTICLE_LAYOUT_VERTICAL', false, CONFIG)

  // Website sidebar reverse layout
  const LAYOUT_SIDEBAR_REVERSE = siteConfig('LAYOUT_SIDEBAR_REVERSE', false)

  // Loading animation
  const LOADING_COVER = siteConfig('ENDSPACE_LOADING_COVER', false, CONFIG)

  // Viewport scale - Endfield style (using hook default params: 1920x1080 landscape / 390x844 portrait)
  useViewportScale()

  const nestHostRef = useRef(null)
  useEffect(() => {
    const el = nestHostRef.current
    if (!el || !siteConfig('NEST')) return
    el.setAttribute('zIndex', '-1')
    el.setAttribute('opacity', '0.5')
    el.setAttribute('color', '100,100,100')
    el.setAttribute('count', '99')
  }, [])

  return (
    <div
      id="theme-endspace"
      className={`${siteConfig('FONT_STYLE')} min-h-screen relative`}
    >
      <Style />

      {/* Nest: mount point for public/js/nest.js (reads zIndex/opacity/color/count attributes) */}
      {siteConfig('NEST') && (
        <div
          ref={nestHostRef}
          id="__nest"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            pointerEvents: 'none',
            zIndex: 0
          }}
        />
      )}

      {/* Article content arrives with the page data and can be used immediately. */}
      {LOADING_COVER && !post && <LoadingCover />}

      {/* Left vertical navigation (desktop) */}
      <SideNav {...props} />

      {/* Mobile navigation */}
      <MobileNav {...props} qqGroupLink={qqGroupLink} />

      {/* Main content area - using flex layout for sticky footer */}
      <div className="md:ml-[5rem] flex flex-col min-h-screen">
        {/* Title bar */}
        {!fullWidth && <TitleBar {...props} />}

        {/* Soft referral banner to 2.0 community on shengbeiwang.com */}
        <V2RedirectBanner />

        {/* Content container - flex-grow to fill remaining space */}
        <div id="container-inner" className="w-full relative z-10 flex-grow">
          <div
            id="container-wrapper"
            className={`relative mx-auto justify-center md:flex py-8 px-4 md:px-8 lg:px-12 max-w-screen-xl xl:max-w-screen-2xl items-start ${showArticleSidebar ? sidebarAdStyles.contentWithSidebar : ''}`}
          >
            {/* Main content - Centered */}
            <div
              className={`${
                fullWidth
                  ? 'w-full'
                  : 'max-w-4xl w-full mx-auto'
              }`}
            >
              <Transition
                show={!onLoading}
                appear={true}
                enter="transition ease-in-out duration-700 transform order-first"
                enterFrom="opacity-0 translate-y-16"
                enterTo="opacity-100"
                leave="transition ease-in-out duration-300 transform"
                leaveFrom="opacity-100 translate-y-0"
                leaveTo="opacity-0 -translate-y-16"
                unmount={false}
              >
                {props.slotTop}
                {children}
              </Transition>
            </div>
            
            {showArticleSidebar
              ? <ArticleSidebarAds sections={sidebarSections} qqGroupLink={articleQQGroupLink} />
              : !fullWidth && <div />}
          </div>
        </div>

        {/* Footer */}
        {!fullWidth && <Footer />}

        {/* Floating Controls (Unified) */}
        <FloatingControls toc={toc} {...props} />
      </div>
    </div>
  )
}

/**
 * Homepage Layout
 * @param {*} props
 * @returns
 */
const LayoutIndex = (props) => {
  const { NOTION_CONFIG = {} } = props
  const image = NOTION_CONFIG.ENDSPACE_HOME_AD_IMAGE
  const link = NOTION_CONFIG.ENDSPACE_HOME_AD_LINK
  const hasBanner = [image, link].every(
    value => typeof value === 'string' && /^https:\/\/[^\s/]+/i.test(value.trim())
  )

  return (
    <>
      {hasBanner && (
        <div id="endspace-home-ad" className="mb-6">
          <a
            className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
            href={link.trim()}
            rel="sponsored"
          >
            <Image
              src={link.trim() === 'https://s.tb.cn/c.0xr0s3' ? COUPON_GIF : image.trim()}
              alt="查看首页优惠活动"
              width={2000}
              height={667}
              className="block h-auto w-full"
              loading="eager"
              unoptimized
            />
          </a>
        </div>
      )}
      <section
        id="endspace-home-guide"
        aria-label="飞机杯测评与选购指南"
        className="endspace-frame mb-6 p-5 md:p-6"
      >
        <h1 className="text-xl md:text-2xl font-black text-[var(--endspace-text-primary)] mb-2 leading-tight">
          飞机杯测评与选购指南
        </h1>
        <p className="text-sm text-[var(--endspace-text-secondary)] mb-4 leading-relaxed">
          有想看的型号，直接查测评。第一次买，可以先看推荐总榜和新手指南。
        </p>
        <nav aria-label="首页快捷入口" className="flex flex-wrap items-center gap-2.5">
          <SmartLink
            href="/search"
            className="inline-flex items-center px-3.5 py-2 text-sm font-bold bg-[var(--endspace-text-primary)] text-white hover:opacity-90 transition-opacity"
          >
            按型号查测评
          </SmartLink>
          <SmartLink
            href="/article/3c9e9d8a-dbf7-80cd-90d8-fac909b15341"
            className="inline-flex items-center px-3.5 py-2 text-sm font-bold border border-[var(--endspace-border-base)] text-[var(--endspace-text-primary)] hover:bg-[var(--endspace-accent-yellow)] hover:border-black transition-colors"
          >
            看推荐总榜
          </SmartLink>
          <SmartLink
            href="/article/3c9e9d8a-dbf7-80e6-8427-c362bbc31a40"
            className="inline-flex items-center px-3.5 py-2 text-sm font-bold border border-[var(--endspace-border-base)] text-[var(--endspace-text-primary)] hover:bg-[var(--endspace-accent-yellow)] hover:border-black transition-colors"
          >
            看新手选购
          </SmartLink>
        </nav>
      </section>
      <LayoutPostList
        {...props}
        showArticleViews={siteConfig('ANALYTICS_BUSUANZI_ENABLE', false, NOTION_CONFIG)}
      />
    </>
  )
}

/**
 * Article List Layout
 * @param {*} props
 * @returns
 */
const LayoutPostList = (props) => {
  return (
    <>
      {siteConfig('POST_LIST_STYLE') === 'page' ? (
        <BlogListPage {...props} />
      ) : (
        <BlogListScroll {...props} />
      )}
    </>
  )
}

/**
 * Article Detail Layout
 * @param {*} props
 * @returns
 */
const LayoutSlug = (props) => {
  const { post, lock, validPassword } = props
  const router = useRouter()
  
  // Use configurable timeout from post.config.js (default 9 seconds)
  const waiting404 = siteConfig('POST_WAITING_TIME_FOR_404') * 1000

  useEffect(() => {
    // Important: Store timeout ID and clean up on unmount to prevent
    // 404 redirects when user navigates away quickly
    const timeoutId = setTimeout(() => {
      const article = isBrowser && document.getElementById('article-wrapper')
      if (!article) {
        router.push('/404').then(() => {
          console.warn('Page not found:', router.asPath)
        })
      }
    }, waiting404)
    
    // Cleanup: cancel timeout when component unmounts or router changes
    return () => clearTimeout(timeoutId)
  }, [router])

  return (
    <>
      {lock ? (
        <PostLock validPassword={validPassword} />
      ) : (
        post && (
          <div className="relative">
            {/* Post Metadata Header */}
            <PostMeta post={post} />

             {/* Article Content Frame */}
            <div id="article-wrapper" className="endspace-frame p-8 md:p-12 mb-12">
               {/* Content Watermark/Background decoration - 可在config.js中自定义 */}
               <div className="absolute top-4 right-4 text-[var(--endspace-text-muted)] opacity-10 text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl 2xl:text-8xl font-black pointer-events-none select-none z-0">
                 {siteConfig('ENDSPACE_ARTICLE_WATERMARK_TEXT', 'CLOUD09', CONFIG)}
               </div>
               
              <div className="relative z-10">
                <NotionPage post={post} />
              </div>

              {/* Footer of the card - Share Bar（与 siteConfig 布尔/字符串兼容） */}
              {Boolean(siteConfig('POST_SHARE_BAR_ENABLE')) && (
                <div className="mt-12 pt-8 border-t border-[var(--endspace-border-base)] flex justify-end items-center">
                  <ShareBar post={post} />
                </div>
              )}
            </div>

            {/* Previous / Next Article Navigation */}
            <ArticleAdjacent prev={props.prev} next={props.next} />

            <div id="comments">
              <Comment frontMatter={post} />
            </div>
          </div>
        )
      )}
    </>
  )
}

/**
 * 404 Page
 * @param {*} props
 * @returns
 */
const Layout404 = (props) => {
  const router = useRouter()
  const { locale } = useGlobal()

  useEffect(() => {
    // Delay 3 seconds, if loading fails redirect to home
    setTimeout(() => {
      const article = isBrowser && document.getElementById('article-wrapper')
      if (!article) {
        router.push('/').then(() => {
          // console.log('Page not found:', router.asPath)
        })
      }
    }, 3000)
  }, [])

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="endspace-card p-12 text-center tech-corner max-w-2xl mx-auto">
        <div className="mb-8">
          <div className="relative flex justify-center items-center mb-6">
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-[#FBFB46] opacity-90 pointer-events-none" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }} />
             <div className="relative text-8xl font-black text-black z-10">
               404
             </div>
          </div>
          <h1 className="text-2xl font-bold text-[var(--endspace-text-primary)] mb-2">页面未找到</h1>
          <div className="text-[var(--endspace-text-muted)] text-sm">
            你访问的页面可能已移动或不存在
          </div>
        </div>

        <div className="flex items-center justify-center gap-1 text-cyan-400 mb-8">
          <IconLoader2 size={16} stroke={1.5} className="animate-spin" />
          <span className="tech-text text-sm">3 秒后自动返回首页...</span>
        </div>

        <SmartLink href="/">
          <button className="endspace-button-primary px-8 py-3">
            <span className="tech-text">返回首页</span>
          </button>
        </SmartLink>

        {/* Status indicators */}
        <div className="mt-8 pt-8 border-t border-gray-800 flex items-center justify-center gap-4 text-xs text-gray-600 tech-text">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-red-500 rounded-full" />
            <span>状态异常</span>
          </div>
          <span>|</span>
          <div>错误码：404</div>
          <span>|</span>
          <div>页面不存在</div>
        </div>
      </div>
    </div>
  )
}

/**
 * Search Page
 * @param {*} props
 * @returns
 */
const LayoutSearch = (props) => {
  const { keyword, posts = [], postCount } = props
  const router = useRouter()

  useEffect(() => {
    if (isBrowser) {
      // Highlight search results
      const container = document.getElementById('posts-wrapper')
      if (container) {
        replaceEndspaceSearchResult({
          doms: container,
          search: keyword,
          target: {
            element: 'span',
            className: 'endspace-search-highlight'
          }
        })
      }
    }
  }, [keyword, posts])

  useEffect(() => {
    if (!isBrowser || router?.isFallback || !keyword) return
    const totalResults = typeof postCount === 'number'
      ? postCount
      : (Array.isArray(posts) ? posts.length : 0)
    let reported = false
    const report = () => {
      if (reported || document.visibilityState === 'hidden') return
      reported = true
      trackSiteSearch({
        keyword,
        resultCount: totalResults,
        surface: 'org_search'
      })
    }
    report()
    document.addEventListener('visibilitychange', report)
    return () => document.removeEventListener('visibilitychange', report)
  }, [keyword, postCount, posts, router?.isFallback])

  return (
    <>
      <div className="mb-8">
        <SearchInput {...props} />
      </div>
      {/* Search results list - no pagination */}
      <div className="w-full">
        {keyword && posts?.length === 0 ? (
          <div className="endspace-frame p-6 text-sm text-[var(--endspace-text-secondary)] space-y-3">
            <p className="font-bold text-[var(--endspace-text-primary)]">
              没有找到和“{keyword}”直接匹配的测评
            </p>
            <p>
              可以换一个简称再搜，或者先看看{' '}
              <SmartLink href="/article/3c9e9d8a-dbf7-80cd-90d8-fac909b15341" className="underline font-bold text-[var(--endspace-text-primary)]">
                推荐总榜
              </SmartLink>
              {' '}和{' '}
              <SmartLink href="/article/3c9e9d8a-dbf7-80e6-8427-c362bbc31a40" className="underline font-bold text-[var(--endspace-text-primary)]">
                2026新手选购指南
              </SmartLink>
              。
            </p>
          </div>
        ) : (
          <div id="posts-wrapper">
            {posts?.map((post) => (
              <BlogPostCard key={post.id} post={post} showSummary={true} />
            ))}
          </div>
        )}
        {!keyword && (
          <div className="endspace-frame p-5 text-sm text-[var(--endspace-text-secondary)] flex flex-wrap items-center justify-between gap-3">
            <span>还没想好查哪款？可以直接看站内核心推荐：</span>
            <div className="flex flex-wrap items-center gap-2.5">
              <SmartLink
                href="/article/3c9e9d8a-dbf7-80cd-90d8-fac909b15341"
                className="px-3 py-1.5 text-xs font-bold border border-[var(--endspace-border-base)] text-[var(--endspace-text-primary)] hover:bg-[#FBFB46] hover:border-black transition-colors"
              >
                看推荐总榜
              </SmartLink>
              <SmartLink
                href="/article/3c9e9d8a-dbf7-80e6-8427-c362bbc31a40"
                className="px-3 py-1.5 text-xs font-bold border border-[var(--endspace-border-base)] text-[var(--endspace-text-primary)] hover:bg-[#FBFB46] hover:border-black transition-colors"
              >
                看新手选购
              </SmartLink>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

/**
 * Archive List
 * @param {*} props
 * @returns Articles grouped by date
 */
const LayoutArchive = (props) => {
  const { archivePosts = {}, categoryOptions = [], tagOptions = [], postCount } = props
  const archiveTitles = Object.keys(archivePosts)
  const archivePostCount = archiveTitles.reduce(
    (count, archiveTitle) => count + (archivePosts[archiveTitle]?.length || 0),
    0
  )
  const totalPostCount = postCount || archivePostCount
  return (
    <>
      <div className="mb-10 pb-20 min-h-screen w-full space-y-12">
        <section className="archive-section">
          <SearchInput
            {...props}
            compact
            titleMeta={`共 ${totalPostCount} 篇文章`}
          />
        </section>

        <section className="archive-section">
          <div className="flex items-end gap-3 mb-8 pb-2 border-b border-[var(--endspace-border-base)] relative tech-text tracking-wider">
            <span className="endspace-archive-heading-title text-4xl font-black z-10 relative">全部分类</span>
            <span className="endspace-section-meta">
              共 {categoryOptions.length} 个分类
            </span>
            <div className="flex-1" />
          </div>
          <div id="archive-category-list" className="flex flex-wrap gap-3">
            {categoryOptions?.map((category) => (
              <SmartLink
                key={category.name}
                href={`/category/${category.name}`}
                passHref
                legacyBehavior
              >
                <a className="ef-btn archive-filter-btn group">
                  <span className="ef-btn-indicator"></span>
                  <span className="ef-btn-text">
                    {category.name}
                    {typeof category.count === 'number' ? `(${category.count})` : ''}
                  </span>
                </a>
              </SmartLink>
            ))}
          </div>
        </section>

        <section className="archive-section">
          <div className="flex items-end gap-3 mb-8 pb-2 border-b border-[var(--endspace-border-base)] relative tech-text tracking-wider">
            <span className="endspace-archive-heading-title text-4xl font-black z-10 relative">全部标签</span>
            <span className="endspace-section-meta">
              共 {tagOptions.length} 个标签
            </span>
            <div className="flex-1" />
          </div>
          <div id="archive-tags-list" className="flex flex-wrap gap-3">
            {tagOptions.map((tag) => (
              <SmartLink
                key={tag.name}
                href={`/tag/${encodeURIComponent(tag.name)}`}
                passHref
                legacyBehavior
              >
                <a className="ef-btn archive-filter-btn group">
                  <span className="ef-btn-indicator"></span>
                  <span className="ef-btn-text">
                    #{tag.name}
                    {typeof tag.count === 'number' ? `(${tag.count})` : ''}
                  </span>
                </a>
              </SmartLink>
            ))}
          </div>
        </section>

        <section className="archive-section">
          <div>
            {archiveTitles.map((archiveTitle) => (
              <BlogListArchive
                key={archiveTitle}
                archiveTitle={archiveTitle}
                archivePosts={archivePosts}
              />
            ))}
          </div>
        </section>
      </div>
    </>
  )
}

/**
 * Category Index
 * @param {*} props
 * @returns
 */
const LayoutCategoryIndex = (props) => {
  const { categoryOptions } = props
  return (
    <>
      <Style />
      <div className="endspace-card p-8">
        <h1 className="text-3xl font-black text-[var(--endspace-text-primary)] mb-8 tracking-wide">
          全部分类
        </h1>
        <div
          id="category-list"
          className="flex flex-wrap gap-3"
        >
          {categoryOptions?.map((category) => (
            <SmartLink
              key={category.name}
              href={`/category/${category.name}`}
              passHref
              legacyBehavior
            >
              <a className="ef-btn group">
                <span className="ef-btn-indicator"></span>
                <span className="ef-btn-text">{category.name}</span>
              </a>
            </SmartLink>
          ))}
        </div>
      </div>
    </>
  )
}

/**
 * Tag Index
 * @param {*} props
 * @returns
 */
const LayoutTagIndex = (props) => {
  const { tagOptions } = props
  return (
    <>
      <Style />
      <div className="endspace-frame p-8">
        <h1 className="text-3xl font-black text-[var(--endspace-text-primary)] mb-8 tracking-wide">
          全部标签
        </h1>
        <div id="tags-list" className="flex flex-wrap gap-3">
          {tagOptions.map((tag) => (
            <SmartLink
              key={tag.name}
              href={`/tag/${encodeURIComponent(tag.name)}`}
              passHref
              legacyBehavior
            >
              <a className="ef-btn group">
                <span className="ef-btn-indicator"></span>
                <span className="ef-btn-text">#{tag.name}</span>
              </a>
            </SmartLink>
          ))}
        </div>
      </div>
    </>
  )
}

export {
  Layout404,
  LayoutArchive,
  LayoutBase,
  LayoutCategoryIndex,
  LayoutIndex,
  LayoutPostList,
  LayoutSearch,
  LayoutSlug,
  LayoutTagIndex,
  CONFIG as THEME_CONFIG
}
