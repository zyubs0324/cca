import { test, expect } from '@playwright/test'
import { SidebarNav } from '../pages/SidebarNav'

test.describe('사이드바 네비게이션', () => {
  test('CCA Admin 로고가 표시된다', async ({ page }) => {
    await page.goto('/')
    const nav = new SidebarNav(page)
    await expect(nav.logo()).toContainText('CCA Admin')
  })

  test('대시보드에서 활성 링크가 / 로 하이라이트된다', async ({ page }) => {
    await page.goto('/')
    const nav = new SidebarNav(page)
    await expect(nav.activeLink()).toHaveAttribute('href', '/')
  })

  test('Sources 페이지로 이동한다', async ({ page }) => {
    await page.goto('/')
    const nav = new SidebarNav(page)
    await nav.gotoSources()
    await expect(page).toHaveURL('/sources')
    await expect(nav.activeLink()).toHaveAttribute('href', '/sources')
  })

  test('Topics 페이지로 이동한다', async ({ page }) => {
    await page.goto('/')
    const nav = new SidebarNav(page)
    await nav.gotoTopics()
    await expect(page).toHaveURL('/topics')
  })

  test('Opportunities 페이지로 이동한다', async ({ page }) => {
    await page.goto('/')
    const nav = new SidebarNav(page)
    await nav.gotoOpportunities()
    await expect(page).toHaveURL('/opportunities')
  })

  test('Briefs 페이지로 이동한다', async ({ page }) => {
    await page.goto('/')
    const nav = new SidebarNav(page)
    await nav.gotoBriefs()
    await expect(page).toHaveURL('/briefs')
  })

  test('Drafts 페이지로 이동한다', async ({ page }) => {
    await page.goto('/')
    const nav = new SidebarNav(page)
    await nav.gotoDrafts()
    await expect(page).toHaveURL('/drafts')
  })

  test('Review 페이지로 이동한다', async ({ page }) => {
    await page.goto('/')
    const nav = new SidebarNav(page)
    await nav.gotoReview()
    await expect(page).toHaveURL('/review')
  })

  test('Audit Logs 페이지로 이동한다', async ({ page }) => {
    await page.goto('/')
    const nav = new SidebarNav(page)
    await nav.gotoAuditLogs()
    await expect(page).toHaveURL('/audit-logs')
  })
})
