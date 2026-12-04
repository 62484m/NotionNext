import React from 'react'
import styles from './ArticleSidebarAds.module.css'
import QQGroupLink from './QQGroupLink'

export default function ArticleSidebarAds({ sections, qqGroupLink }) {
  return (
    <aside className={`${styles.sidebar} ${qqGroupLink ? styles.communitySidebar : ''}`} aria-label='文章侧栏'>
      {sections.map(({ title, type, items }, index) => (
        <section key={`${index}-${title}`} className={`${styles.card} ${styles.wideSection}`} aria-labelledby={`article-sidebar-${index}`}>
          <h2 id={`article-sidebar-${index}`} className={styles.title}>{title}</h2>
          {type === 'links'
            ? items.map((item, itemIndex) => (
              <a key={`${itemIndex}-${item.link}`} href={item.link} className={styles.related}>
                {item.title} <span aria-hidden='true'>→</span>
              </a>
            ))
            : items.map((item, itemIndex) => (
              <a
                key={`${itemIndex}-${item.link}`}
                href={item.link}
                target='_blank'
                rel='sponsored noopener'
                className={styles.ad}
              >
                <picture>
                  <source media='(min-width: 1440px)' srcSet={item.image} />
                  {/* Only the desktop source supplies an image URL. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className={styles.image} alt={item.alt} loading='lazy' decoding='async' />
                </picture>
                {item.buttonText && (
                  <span className={styles.cta}>
                    {item.buttonText} <span aria-hidden='true'>↗</span>
                  </span>
                )}
              </a>
            ))}
        </section>
      ))}
      <QQGroupLink
        url={qqGroupLink}
        placement='desktop'
        className={`${styles.card} ${styles.communityLink}`}
      />
    </aside>
  )
}
