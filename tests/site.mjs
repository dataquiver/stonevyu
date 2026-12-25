/**
 * End-to-end check of the built site in Chromium.
 *
 *   npm run build && npm test
 *
 * Serves dist/, runs every screen size in parallel and writes
 * test-output/results.json. `npm test -- laptop` runs one screen size only. Set CHROMIUM_PATH to use an installed browser.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'

const SCREENS = {
  desktop: { width: 1920, height: 1080 },
  laptop: { width: 1366, height: 768 },
  tablet: { width: 820, height: 1180, touch: true },
  mobile: { width: 390, height: 844, touch: true },
}
const SECTIONS = ['top', 'collections', 'marble', 'spaces', 'why', 'journey', 'projects', 'contact']
const only = process.argv[2]
const results = []

const server = await preview({ preview: { port: 4180 } })
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
await mkdir('test-output', { recursive: true })

/** Moves to a share of a pinned section and waits for the page to settle there. */
const goTo = async (page, id, progress) => {
  await page.evaluate(
    ([id, progress]) => {
      const s = document.getElementById(id)
      window.scrollTo(0, s.getBoundingClientRect().top + scrollY + (s.offsetHeight - innerHeight) * progress)
    },
    [id, progress],
  )
  await settle(page, id)
}

/** Waits until three samples in a row are equal, however slow the machine is. */
const settle = async (page, id) => {
  let last = ''
  for (let i = 0, same = 0; i < 60 && same < 2; i++) {
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    await page.waitForTimeout(40)
    const now = `${await page.evaluate(() => scrollY)}${await signature(page, id)}`
    same = now === last ? same + 1 : 0
    last = now
  }
}

/** Scrolls up a touch until the navigation bar has come back. */
const revealBar = async (page) => {
  for (let i = 0; i < 20 && (await page.locator('.nav.is-hidden').count()); i++) {
    await page.evaluate(() => window.scrollBy(0, -40))
    await page.waitForTimeout(150)
  }
  await page.waitForTimeout(650)
}

/**
 * Everything scroll writes to the visible DOM of a section: transforms, clips,
 * opacities and custom properties. Hidden and off-screen elements are left out,
 * because the scenes skip updating what nobody can see.
 */
const signature = (page, id) =>
  page.evaluate(
    (id) =>
      [document.getElementById(id), ...document.getElementById(id).querySelectorAll('[style]')]
        .filter((el) => {
          const box = el.getBoundingClientRect()
          const near = box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth
          return near && el.checkVisibility({ visibilityProperty: true }) && !el.closest('.hero')
        })
        .map((el) => el.getAttribute('style'))
        .concat([...document.getElementById(id).querySelectorAll('[aria-current]')].map((el) => el.textContent))
        .join('|'),
    id,
  )

/** Mean per-channel difference of two PNG screenshots, compared at 320 px wide. */
const imageDifference = (page, a, b) =>
  page.evaluate(
    async (shots) => {
      const [x, y] = await Promise.all(
        shots.map(async (data) => {
          const image = new Image()
          image.src = `data:image/png;base64,${data}`
          await image.decode()
          const canvas = new OffscreenCanvas(320, Math.round((320 * image.height) / image.width))
          const ctx = canvas.getContext('2d')
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
          return ctx.getImageData(0, 0, canvas.width, canvas.height).data
        }),
      )
      return x.reduce((sum, v, i) => sum + Math.abs(v - y[i]), 0) / x.length
    },
    [a, b],
  )

async function run(name, { width, height, touch = false }, reduced = false) {
  const label = reduced ? `${name}, reduced motion` : name
  const check = (what, pass, detail = '') => results.push({ screen: label, check: what, pass: Boolean(pass), detail: String(detail) })
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  const page = await context.newPage()
  const problems = []
  let bytes = 0
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(m.text())
  })
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('requestfailed', (r) => problems.push(`${r.failure()?.errorText} ${r.url()}`))
  page.on('response', async (r) => {
    if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`)
    bytes += Number(r.headers()['content-length'] ?? 0)
  })

  const started = Date.now()
  await page.goto(url)
  await page.waitForSelector('main.is-ready', { timeout: 30000 })
  check('initial load', true, `ready in ${((Date.now() - started) / 1000).toFixed(1)} s, ${(bytes / 1e6).toFixed(2)} MB transferred`)
  await page.waitForSelector('.preloader', { state: 'detached' })

  const steps = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1]
  let overflow = 0
  for (const id of SECTIONS) {
    const forward = []
    for (const p of steps) {
      await goTo(page, id, p)
      forward.push(await signature(page, id))
      overflow = Math.max(overflow, await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
    }
    if (reduced) continue
    const changes = new Set(forward).size
    check(`${id}: scroll drives the scene`, changes >= 4, `${changes} distinct states over ${steps.length} stops`)
    let same = 0
    for (let i = steps.length - 1; i >= 0; i--) {
      await goTo(page, id, steps[i])
      same += (await signature(page, id)) === forward[i]
    }
    check(`${id}: reverse scroll retraces it`, same === steps.length, `${same} of ${steps.length} stops identical`)
  }
  check('no horizontal overflow', overflow <= 0, `${overflow}px`)

  if (!reduced) {
    // The two scenes with no idle motion must also draw the same picture on the way back.
    for (const [id, p] of [['top', 0.72], ['spaces', 0.2]]) {
      const shoot = async () => {
        await goTo(page, id, p)
        await page.waitForTimeout(700)
        return (await page.screenshot()).toString('base64')
      }
      const first = await shoot()
      await goTo(page, id, 0.98)
      const difference = await imageDifference(page, first, await shoot())
      check(`${id}: same picture after scrolling away and back`, difference < 2, `mean difference ${difference.toFixed(2)} of 255`)
    }
    check('WebGL scenes present', (await page.locator('canvas').count()) === 6, `${await page.locator('canvas').count()} canvases (3 WebGL, 3 film)`)
  } else {
    check('no canvas scenes, still versions shown', (await page.locator('canvas').count()) === 0)
    check('all six stones and four rooms readable', (await page.locator('.marble li').count()) === 6 && (await page.locator('.spaces figure').count()) === 4)
  }

  // Lazy images: bring each into view, then make sure it decoded.
  const broken = await page.evaluate(async () => {
    const images = [...document.images].filter((i) => i.offsetParent)
    for (const image of images) {
      image.scrollIntoView({ block: 'center' })
      if (!image.complete) await Promise.race([new Promise((r) => (image.onload = image.onerror = r)), new Promise((r) => setTimeout(r, 4000))])
    }
    return { total: images.length, bad: images.filter((i) => !i.naturalWidth).map((i) => i.currentSrc) }
  })
  check('every image loads', broken.bad.length === 0, `${broken.total} images ${broken.bad.join(' ')}`)
  check('every visible image has an alt attribute', await page.evaluate(() => [...document.images].every((i) => i.hasAttribute('alt'))))

  // Navigation.
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(500)
  for (const id of ['collections', 'marble', 'spaces', 'journey', 'projects']) {
    await revealBar(page)
    if (width < 900) await page.getByRole('button', { name: 'Open menu' }).click()
    await page.locator(`.nav__links a[href="#${id}"]`).click()
    await page
      .waitForFunction((id) => Math.abs(document.getElementById(id).getBoundingClientRect().top) < 3, id, { timeout: 6000 })
      .then(() => check(`navigation to ${id}`, true))
      .catch(async () => check(`navigation to ${id}`, false, await page.evaluate((id) => document.getElementById(id).getBoundingClientRect().top, id)))
  }

  // Calls to action and dialogs.
  const dialog = page.getByRole('dialog')
  await goTo(page, 'contact', 1)
  await page.waitForTimeout(400)
  for (const cta of ['Request a Quote', 'Visit Our Showroom', 'Contact Us']) {
    await page.locator('.cta').getByRole('button', { name: cta }).click()
    check(`"${cta}" opens its form`, await dialog.isVisible())
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'detached' })
  }
  await page.locator('.cta').getByRole('button', { name: 'Request a Quote' }).click()
  await dialog.getByRole('button', { name: 'Prepare enquiry' }).click()
  check('empty form is refused', await dialog.locator('form').isVisible())
  await dialog.getByLabel('Name').fill('Test Person')
  await dialog.getByLabel('Email').fill('test@example.com')
  await dialog.getByRole('button', { name: 'Prepare enquiry' }).click()
  check('completed form shows the enquiry', (await dialog.locator('pre').textContent()).includes('Test Person'))
  await page.keyboard.press('Escape')

  if (!reduced) {
    await page.locator('.collections .text-button').nth(4).evaluate((b) => b.click())
    check('Explore opens the collection', await dialog.getByRole('heading', { name: 'Onyx' }).isVisible())
    await page.keyboard.press('Escape')
    await goTo(page, 'marble', 0.13)
    await page.getByRole('button', { name: 'Honed' }).click()
    check('finish switch responds', (await page.getByRole('button', { name: 'Honed' }).getAttribute('aria-pressed')) === 'true')
    await page.locator('.marble__index button', { hasText: 'Grigio' }).click()
    await page.waitForTimeout(2600)
    check('stone index scrolls to the stone', await page.locator('.marble__index button[aria-current]').textContent() === 'Grigio')
    if (!touch) {
      const before = await page.evaluate(() => scrollY)
      await page.mouse.move(width / 2, height / 2)
      for (let i = 0; i < 5; i++) await page.mouse.wheel(0, 300)
      await page.waitForTimeout(1200)
      const down = await page.evaluate(() => scrollY)
      for (let i = 0; i < 5; i++) await page.mouse.wheel(0, -300)
      await page.waitForTimeout(1200)
      const up = await page.evaluate(() => scrollY)
      check('mouse wheel scrolls down and back', down > before + 800 && Math.abs(up - before) < 12, `${Math.round(before)} to ${Math.round(down)} to ${Math.round(up)}`)
    }
  }
  check('no console errors or failed requests', problems.length === 0, problems.join(' | '))
  await context.close()
}

// Three at a time: more would starve the software renderer.
const jobs = [
  ...Object.entries(SCREENS).filter(([name]) => !only || name === only).map(([name, screen]) => () => run(name, screen).catch((e) => results.push({ screen: name, check: 'run completed', pass: false, detail: e.message }))),
  ...(only && only !== 'reduced' ? [] : [() => run('laptop', SCREENS.laptop, true).catch((e) => results.push({ screen: 'reduced motion', check: 'run completed', pass: false, detail: e.message }))]),
]
const worker = async () => {
  for (let job; (job = jobs.shift()); ) await job()
}
await Promise.all([worker(), worker(), worker()])
await browser.close()
await server.close()

results.sort((a, b) => a.screen.localeCompare(b.screen))
await writeFile(`test-output/${only ?? 'results'}.json`, JSON.stringify(results, null, 1))
const failed = results.filter((r) => !r.pass)
for (const r of failed) console.log('FAIL', r.screen, '|', r.check, '|', r.detail)
for (const r of results.filter((r) => r.check === 'initial load')) console.log(r.screen, r.detail)
console.log(`${results.length - failed.length} of ${results.length} checks passed`)
process.exit(failed.length ? 1 : 0)
