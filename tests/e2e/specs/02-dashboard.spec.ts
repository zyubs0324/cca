import { test, expect } from '@playwright/test'
import { DashboardPage } from '../pages/DashboardPage'

// Mock 데이터 기준: sources=1, topics=1, drafts=1, reviewQueue=1
test.describe('대시보드', () => {
  let dashboard: DashboardPage

  test.beforeEach(async ({ page }) => {
    dashboard = new DashboardPage(page)
    await dashboard.goto()
  })

  test('대시보드 헤딩이 표시된다', async () => {
    await expect(dashboard.heading()).toBeVisible()
  })

  test('통계 카드 4개가 표시된다', async () => {
    await expect(dashboard.statCards).toHaveCount(4)
  })

  test('Sources 통계 카드에 1이 표시된다', async () => {
    const count = await dashboard.getStatCount(0)
    expect(count).toBe('1')
  })

  test('Topics 통계 카드에 1이 표시된다', async () => {
    const count = await dashboard.getStatCount(1)
    expect(count).toBe('1')
  })

  test('Drafts 통계 카드에 1이 표시된다', async () => {
    const count = await dashboard.getStatCount(2)
    expect(count).toBe('1')
  })

  test('Review Queue 통계 카드에 1이 표시된다', async () => {
    const count = await dashboard.getStatCount(3)
    expect(count).toBe('1')
  })

  test('최근 활동 로그가 표시된다', async ({ page }) => {
    await expect(page.locator('text=Topic Discovered')).toBeVisible()
    await expect(page.locator('text=Draft Created')).toBeVisible()
  })

  test('Queue 처리 버튼이 표시된다', async () => {
    await expect(dashboard.processQueueButton()).toBeVisible()
  })
})
