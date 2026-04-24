import { Page, Locator } from '@playwright/test'

export class SourcesPage {
  readonly tableRows: Locator

  constructor(private page: Page) {
    this.tableRows = page.locator('tbody tr')
  }

  async goto() {
    await this.page.goto('/sources')
    await this.page.waitForLoadState('networkidle')
  }

  heading() {
    return this.page.locator('h2')
  }

  // ko: "출처 추가", en: "Add Source"
  addSourceButton(): Locator {
    return this.page.locator('button:has-text("출처 추가"), button:has-text("Add Source")')
  }

  async getRowCount(): Promise<number> {
    return this.tableRows.count()
  }

  firstRowName(): Locator {
    return this.tableRows.first().locator('td').first()
  }

  // 상태 배지: rounded-full + text-xs 클래스 조합
  firstRowStatus(): Locator {
    return this.tableRows.first().locator('td span.rounded-full')
  }
}
