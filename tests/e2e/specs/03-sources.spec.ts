import { test, expect } from '@playwright/test'
import { SourcesPage } from '../pages/SourcesPage'

test.describe('Sources 페이지', () => {
  let sourcesPage: SourcesPage

  test.beforeEach(async ({ page }) => {
    sourcesPage = new SourcesPage(page)
    await sourcesPage.goto()
  })

  test('Sources 페이지 헤딩이 표시된다', async () => {
    await expect(sourcesPage.heading()).toBeVisible()
  })

  test('소스 목록 테이블에 1개 행이 표시된다', async () => {
    const count = await sourcesPage.getRowCount()
    expect(count).toBe(1)
  })

  test('첫 번째 소스 이름이 AI Trends 2026이다', async () => {
    await expect(sourcesPage.firstRowName()).toContainText('AI Trends 2026')
  })

  test('첫 번째 소스 상태 배지가 표시된다', async () => {
    await expect(sourcesPage.firstRowStatus()).toBeVisible()
  })

  test('소스 추가 버튼이 표시된다', async () => {
    await expect(sourcesPage.addSourceButton()).toBeVisible()
  })

  test('테이블 헤더 컬럼이 4개 표시된다', async ({ page }) => {
    await expect(page.locator('thead th')).toHaveCount(4)
  })
})
