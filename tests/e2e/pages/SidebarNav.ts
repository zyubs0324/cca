import { Page } from '@playwright/test'

export class SidebarNav {
  constructor(private page: Page) {}

  private navLink(href: string) {
    return this.page.locator(`nav a[href="${href}"]`)
  }

  async gotoDashboard() {
    await this.navLink('/').click()
    await this.page.waitForLoadState('networkidle')
  }

  async gotoSources() {
    await this.navLink('/sources').click()
    await this.page.waitForLoadState('networkidle')
  }

  async gotoTopics() {
    await this.navLink('/topics').click()
    await this.page.waitForLoadState('networkidle')
  }

  async gotoOpportunities() {
    await this.navLink('/opportunities').click()
    await this.page.waitForLoadState('networkidle')
  }

  async gotoBriefs() {
    await this.navLink('/briefs').click()
    await this.page.waitForLoadState('networkidle')
  }

  async gotoDrafts() {
    await this.navLink('/drafts').click()
    await this.page.waitForLoadState('networkidle')
  }

  async gotoReview() {
    await this.navLink('/review').click()
    await this.page.waitForLoadState('networkidle')
  }

  async gotoAuditLogs() {
    await this.navLink('/audit-logs').click()
    await this.page.waitForLoadState('networkidle')
  }

  activeLink() {
    return this.page.locator('nav a.bg-indigo-600')
  }

  logo() {
    return this.page.locator('aside h1')
  }
}
