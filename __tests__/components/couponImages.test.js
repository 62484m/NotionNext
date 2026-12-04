import { COUPON_GIF, refreshCouponImages } from '@/components/couponImages'

const href = 'https://s.tb.cn/c.0xr0s3'
const target = '/article/muni-aiji-yaohou-pro-review'

function renderLongArticle() {
  document.body.innerHTML = `
    <div id="notion-article"><div class="notion-page">
      ${Array.from({ length: 5 }, () => `<p class="notion-text">${'正文'.repeat(180)}</p>`).join('')}
      <div class="notion-block-e1ed698b70b641abbe280af9c72d4110">
        <a href="${href}"><img src="/images/original-coupon.png"></a>
      </div>
    </div></div>
  `
}

afterEach(() => {
  document.body.replaceChildren()
  window.history.replaceState(null, '', '/')
})

test.each([
  [target, ['bottom']],
  ['/article/other-long-review', ['inline', 'bottom']]
])('keeps the expected coupon placements on %s', (path, positions) => {
  window.history.replaceState(null, '', path)
  renderLongArticle()
  refreshCouponImages()
  const cards = [...document.querySelectorAll('[data-coupon-position]')]
  expect(cards.map(card => card.dataset.couponPosition)).toEqual(positions)
  expect(cards.every(card => card.href === href && card.querySelector('img').getAttribute('src') === COUPON_GIF)).toBe(true)
})
