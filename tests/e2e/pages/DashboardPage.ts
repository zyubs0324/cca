import { Page, Locator } from '@playwright/test'

export class DashboardPage {
  readonly statCards: Locator
  readonly recentActivityItems: Locator

  constructor(private page: Page) {
    this.statCards = page.locator('.grid .bg-white.p-6.rounded-xl')
    this.recentActivityItems = page.locator('.space-y-4 .flex.items-start')
  }

  async goto() {
    await this.page.goto('/')
    await this.page.waitForLoadState('networkidle')
  }

  heading() {
    return this.page.locator('h2').first()
  }

  // ko: "대기열 처리하기", en: "Process Queue Now"
  processQueueButton() {
    return this.page.locator('button:has-text("대기열 처리하기"), button:has-text("Process Queue")')
  }

  // ko: "감사 로그 보기", en: "View Audit Logs"
  viewAuditLogsButton() {
    return this.page.locator('button:has-text("감사 로그 보기"), button:has-text("View Audit Logs")')
  }

  statCardByIndex(index: number): Locator {
    return this.statCards.nth(index)
  }

  async getStatCount(index: number): Promise<string> {
    return this.statCards.nth(index).locator('p.text-2xl').innerText()
  }
}
