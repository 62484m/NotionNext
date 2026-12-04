function readText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function readUrl(value) {
  const url = readText(value)
  if (!url || /[\\\x00-\x1f\x7f]/.test(url)) return null
  if (url.startsWith('/') && !url.startsWith('//')) return url.replace(/ /g, '%20')

  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password
      ? parsed.href
      : null
  } catch {
    return null
  }
}

export function readSidebarSections(config, slug) {
  if (!Array.isArray(config)) return []

  return config.flatMap(section => {
    const title = readText(section?.title)
    if (!title || !Array.isArray(section.items)) return []
    const type = section.type === 'links' ? 'links' : 'images'
    const items = section.items.flatMap(item => {
      const link = readUrl(item?.link)
      if (!link) return []
      if (type === 'links') {
        const label = readText(item.title)
        return label && link !== `/${slug}` ? [{ title: label, link }] : []
      }

      const image = readUrl(item.image)
      return image ? [{
        image,
        link,
        alt: readText(item.alt) || title,
        buttonText: readText(item.buttonText)
      }] : []
    })

    return items.length ? [{ title, type, items }] : []
  })
}
