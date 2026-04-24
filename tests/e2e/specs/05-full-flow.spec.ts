import { test, expect } from '@playwright/test'
import { SidebarNav } from '../pages/SidebarNav'
import { DashboardPage } from '../pages/DashboardPage'

/**
 * CCA 전체 콘텐츠 생성 파이프라인 E2E 흐름 테스트
 * Source → Topic → Opportunity → Brief → Draft → Review
 */
test.describe('전체 콘텐츠 생성 파이프라인 흐름', () => {
  test('Step 1: 대시보드에서 파이프라인 전체 현황을 확인한다', async ({ page }) => {
    const dashboard = new DashboardPage(page)
    await dashboard.goto()

    await expect(dashboard.heading()).toBeVisible()
    await expect(dashboard.statCards).toHaveCount(4)

    for (let i = 0; i < 4; i++) {
      const count = await dashboard.getStatCount(i)
      expect(Number(count)).toBeGreaterThanOrEqual(0)
    }
  })

  test('Step 2: Sources 페이지에서 수집된 소스를 확인한다', async ({ page }) => {
    const nav = new SidebarNav(page)
    await page.goto('/')
    await nav.gotoSources()

    await expect(page).toHaveURL('/sources')
    await expect(page.locator('tbody tr')).toHaveCount(1)
    await expect(page.locator('text=AI Trends 2026')).toBeVisible()
    await expect(page.locator('text=https://news.example.com/ai-trends')).toBeVisible()

    await page.screenshot({ path: 'playwright-report/step2-sources.png' })
  })

  test('Step 3: Topics 페이지에서 분석된 토픽을 확인한다', async ({ page }) => {
    const nav = new SidebarNav(page)
    await page.goto('/')
    await nav.gotoTopics()

    await expect(page).toHaveURL('/topics')
    await expect(page.locator('h2')).toBeVisible()

    await page.screenshot({ path: 'playwright-report/step3-topics.png' })
  })

  test('Step 4: Opportunities 페이지에서 콘텐츠 기회를 확인한다', async ({ page }) => {
    const nav = new SidebarNav(page)
    await page.goto('/')
    await nav.gotoOpportunities()

    await expect(page).toHaveURL('/opportunities')
    await expect(page.locator('h2')).toBeVisible()

    await page.screenshot({ path: 'playwright-report/step4-opportunities.png' })
  })

  test('Step 5: Briefs 페이지에서 콘텐츠 브리프를 확인한다', async ({ page }) => {
    const nav = new SidebarNav(page)
    await page.goto('/')
    await nav.gotoBriefs()

    await expect(page).toHaveURL('/briefs')
    await expect(page.locator('h2')).toBeVisible()

    await page.screenshot({ path: 'playwright-report/step5-briefs.png' })
  })

  test('Step 6: Drafts 페이지에서 생성된 초안을 확인한다', async ({ page }) => {
    const nav = new SidebarNav(page)
    await page.goto('/')
    await nav.gotoDrafts()

    await expect(page).toHaveURL('/drafts')
    await expect(page.locator('h2')).toBeVisible()

    await page.screenshot({ path: 'playwright-report/step6-drafts.png' })
  })

  test('Step 7: Review 큐에서 초안을 검토하고 승인 흐름을 거친다', async ({ page }) => {
    const nav = new SidebarNav(page)
    await page.goto('/')
    await nav.gotoReview()

    await expect(page).toHaveURL('/review')
    await expect(page.locator('text=The Future of Content: Multi-Agent Architectures').first()).toBeVisible()
    await expect(page.locator('text=Tech Blog').first()).toBeVisible()
    await expect(page.locator('text=Slight technical jargon overflow')).toBeVisible()

    // 승인 모달 열기
    await page.locator('button:has-text("승인"), button:has-text("Approve")').first().click()
    await expect(page.locator('input[type="checkbox"]').first()).toBeVisible()

    // 체크리스트 전체 완료
    const checkboxes = page.locator('input[type="checkbox"]')
    const count = await checkboxes.count()
    for (let i = 0; i < count; i++) {
      await checkboxes.nth(i).check()
    }

    await page.screenshot({ path: 'playwright-report/step7-review-approve.png' })
  })

  test('전체 파이프라인: 모든 페이지가 오류 없이 로드된다', async ({ page }) => {
    const nav = new SidebarNav(page)
    const routes = ['/', '/sources', '/topics', '/opportunities', '/briefs', '/drafts', '/review', '/prompt-rules', '/audit-logs', '/settings']

    for (const route of routes) {
      await page.goto(route)
      await page.waitForLoadState('networkidle')

      const title = await page.title()
      expect(title).not.toContain('404')

      await expect(nav.logo()).toBeVisible()
    }
  })
})
