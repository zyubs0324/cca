import { Page, Locator } from '@playwright/test'

export class ReviewPage {
  readonly queueItems: Locator

  constructor(private page: Page) {
    this.queueItems = page.locator('.w-1\\/3 button')
  }

  async goto() {
    await this.page.goto('/review')
    await this.page.waitForLoadState('networkidle')
  }

  heading() {
    return this.page.locator('h2').first()
  }

  async getQueueCount(): Promise<number> {
    return this.queueItems.count()
  }

  selectedItemTitle(): Locator {
    // 상세 뷰 패널의 h2 (사이드바 h2와 구별)
    return this.page.locator('.flex-1 h2.text-xl')
  }

  approveModal(): Locator {
    // ko: "검수 체크리스트", en: "Review Checklist"
    return this.page.locator('h3:has-text("체크리스트"), h3:has-text("Checklist")')
  }

  rejectModal(): Locator {
    // ko: "반려 사유 선택", en: "Select Rejection Reason"
    return this.page.locator('h3:has-text("반려 사유"), h3:has-text("Rejection Reason")')
  }

  editModal(): Locator {
    return this.page.locator('text=-20% Confidence Penalty Applied on Edit')
  }

  checklistItems(): Locator {
    return this.page.locator('input[type="checkbox"]')
  }

  approveButton(): Locator {
    // ko: "승인", en: "Approve"
    return this.page.locator('button:has-text("승인"), button:has-text("Approve")').first()
  }

  rejectButton(): Locator {
    // ko: "반려", en: "Reject"
    return this.page.locator('button:has-text("반려"), button:has-text("Reject")').first()
  }

  editButton(): Locator {
    // ko: "수정", en: "Edit"
    return this.page.locator('button:has-text("수정"), button:has-text("Edit")').first()
  }

  async openApproveModal() {
    await this.approveButton().click()
  }

  async openRejectModal() {
    await this.rejectButton().click()
  }

  async openEditModal() {
    await this.editButton().click()
  }

  async closeModalWithCancel() {
    // ko: "취소", en: "Cancel"
    await this.page.locator('button:has-text("취소"), button:has-text("Cancel")').last().click()
  }
}
