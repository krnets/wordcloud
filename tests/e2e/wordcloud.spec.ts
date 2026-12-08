import { expect, test } from '@playwright/test'

test.describe('WordCloud end-to-end workflow', () => {
  test('generates word cloud from pasted text, scales sizes, prevents overlap, and supports customization', async ({
    page,
  }) => {
    await page.goto('/')

    // Initial sample text should render an SVG word cloud
    const svg = page.getByTestId('wordcloud-svg')
    await expect(svg).toBeVisible()
    await expect(svg.locator('text').first()).toBeVisible({ timeout: 10_000 })

    // Clear text -> empty state appears
    await page.getByRole('button', { name: 'Clear source text' }).click()
    await expect(page.getByTestId('empty-cloud-state')).toBeVisible()

    // Enter custom text with clear frequency hierarchy
    const textarea = page.locator('#source-text-input')
    await textarea.fill(
      [
        'architecture architecture architecture architecture architecture architecture',
        'typescript typescript typescript typescript',
        'accessibility accessibility',
        'minimalism',
      ].join(' '),
    )

    await expect(svg.locator('text[data-word="architecture"]')).toBeVisible({
      timeout: 10_000,
    })
    await expect(svg.locator('text[data-word="minimalism"]')).toBeVisible()

    // Verify font size of most frequent word > least frequent word
    const archSize = Number(
      await svg
        .locator('text[data-word="architecture"]')
        .getAttribute('font-size'),
    )
    const minSize = Number(
      await svg
        .locator('text[data-word="minimalism"]')
        .getAttribute('font-size'),
    )
    expect(archSize).toBeGreaterThan(minSize)

    // Verify rendered word glyphs do not overlap at the pixel level
    const overlapReport = await svg.evaluate((svgEl) => {
      const vb = svgEl.getAttribute('viewBox')!.split(' ').map(Number)
      const [, , width, height] = vb
      const words = Array.from(svgEl.querySelectorAll('text')).map((el) => {
        const transform = el.getAttribute('transform') ?? ''
        const tMatch = transform.match(/translate\(([-\d.]+),\s*([-\d.]+)\)/)
        const rMatch = transform.match(/rotate\(([-\d.]+)\)/)
        return {
          text: el.textContent ?? '',
          fontFamily: el.getAttribute('font-family') ?? 'Inter, sans-serif',
          fontWeight: el.getAttribute('font-weight') ?? '600',
          fontSize: Number(el.getAttribute('font-size') ?? '16'),
          x: tMatch ? Number(tMatch[1]) : 0,
          y: tMatch ? Number(tMatch[2]) : 0,
          rotate: rMatch ? Number(rMatch[1]) : 0,
        }
      })

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!
      const occupied = new Uint8Array(width * height)
      const collisions: string[] = []

      for (const word of words) {
        ctx.clearRect(0, 0, width, height)
        ctx.save()
        ctx.translate(width / 2 + word.x, height / 2 + word.y)
        if (word.rotate) ctx.rotate((word.rotate * Math.PI) / 180)
        ctx.font = `${word.fontWeight} ${word.fontSize}px ${word.fontFamily}`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'alphabetic'
        ctx.fillStyle = '#000'
        ctx.fillText(word.text, 0, 0)
        ctx.restore()

        const data = ctx.getImageData(0, 0, width, height).data
        let hit = false
        for (let p = 0; p < width * height; p++) {
          if (data[p * 4 + 3] > 180) {
            if (occupied[p]) {
              hit = true
              break
            }
          }
        }
        if (hit) {
          collisions.push(word.text)
        }
        for (let p = 0; p < width * height; p++) {
          if (data[p * 4 + 3] > 180) {
            occupied[p] = 1
          }
        }
      }

      return { count: words.length, collisions }
    })

    expect(overlapReport.count).toBe(4)
    expect(overlapReport.collisions).toEqual([])

    // Switch to Colours tab and pick Sunset palette + solid background
    await page.getByRole('tab', { name: /Colours/i }).click()
    await page.getByRole('radio', { name: 'Sunset' }).click()
    await page.locator('#transparent-bg').click()
    await expect(svg.locator('rect')).toBeVisible()

    // Switch to Table tab, hover a word in SVG, verify row highlight, and hide a word
    await page.getByRole('tab', { name: /Table/i }).click()
    await expect(page.getByTestId('frequency-table')).toBeVisible()

    await svg.locator('text[data-word="architecture"]').hover()
    await expect(page.getByTestId('freq-row-architecture')).toHaveAttribute(
      'data-highlighted',
      'true',
    )

    // Hide "minimalism" from the table and verify it disappears from the cloud
    await page
      .getByRole('button', { name: 'Hide "minimalism" from cloud' })
      .click()
    await expect(svg.locator('text[data-word="minimalism"]')).toHaveCount(0)

    // Reload page and confirm persistence
    await page.reload()
    await expect(textarea).toHaveValue(/architecture/)
    await expect(svg.locator('text[data-word="architecture"]')).toBeVisible({
      timeout: 10_000,
    })
    await expect(svg.locator('text[data-word="minimalism"]')).toHaveCount(0)
  })

  test('exports valid SVG and PNG files', async ({ page }) => {
    await page.goto('/')
    const svg = page.getByTestId('wordcloud-svg')
    await expect(svg.locator('text').first()).toBeVisible({ timeout: 10_000 })

    // Export SVG
    const svgDownloadPromise = page.waitForEvent('download')
    await page
      .getByRole('button', { name: 'Export word cloud or project data' })
      .click()
    await page.getByRole('menuitem', { name: /SVG Vector Image/i }).click()
    const svgDownload = await svgDownloadPromise
    expect(svgDownload.suggestedFilename()).toBe('wordcloud.svg')
    const svgStream = await svgDownload.createReadStream()
    const svgChunks: Buffer[] = []
    if (svgStream) {
      for await (const chunk of svgStream) {
        svgChunks.push(Buffer.from(chunk))
      }
    }
    const svgText = Buffer.concat(svgChunks).toString('utf8')
    expect(svgText).toContain('<svg xmlns="http://www.w3.org/2000/svg"')
    expect(svgText).toContain('<text')

    // Export PNG 1x
    const pngDownloadPromise = page.waitForEvent('download')
    await page
      .getByRole('button', { name: 'Export word cloud or project data' })
      .click()
    await page.getByRole('menuitem', { name: /PNG — 1×/i }).click()
    const pngDownload = await pngDownloadPromise
    expect(pngDownload.suggestedFilename()).toBe('wordcloud-1x.png')
    const pngStream = await pngDownload.createReadStream()
    const pngChunks: Buffer[] = []
    if (pngStream) {
      for await (const chunk of pngStream) {
        pngChunks.push(Buffer.from(chunk))
      }
    }
    const pngBuf = Buffer.concat(pngChunks)
    // Verify PNG magic signature: 89 50 4E 47 0D 0A 1A 0A
    expect(pngBuf.subarray(0, 4).toString('hex')).toBe('89504e47')
    expect(pngBuf.length).toBeGreaterThan(1000)
  })

  test('works cleanly on mobile viewports', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')

    const svg = page.getByTestId('wordcloud-svg')
    await expect(svg.locator('text').first()).toBeVisible({ timeout: 10_000 })

    // Open source drawer on mobile
    await page.getByRole('button', { name: 'Expand source sidebar' }).click()
    await expect(page.locator('#source-text-input')).toBeVisible()
  })
})
