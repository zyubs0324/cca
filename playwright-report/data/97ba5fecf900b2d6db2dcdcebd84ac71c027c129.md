# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 04-review.spec.ts >> Review 큐 >> 반려 모달 >> 사유 미선택 시 Reject 버튼이 비활성화된다
- Location: tests\e2e\specs\04-review.spec.ts:88:9

# Error details

```
TimeoutError: locator.click: Timeout 10000ms exceeded.
Call log:
  - waiting for locator('button:has-text("Reject")').first()

```

# Test source

```ts
  1  | import { Page, Locator } from '@playwright/test'
  2  | 
  3  | export class ReviewPage {
  4  |   readonly queueItems: Locator
  5  |   readonly approveButton: Locator
  6  |   readonly rejectButton: Locator
  7  |   readonly editButton: Locator
  8  | 
  9  |   constructor(private page: Page) {
  10 |     this.queueItems = page.locator('.w-1\\/3 button')
  11 |     this.approveButton = page.locator('button:has-text("Approve")').first()
  12 |     this.rejectButton = page.locator('button:has-text("Reject")').first()
  13 |     this.editButton = page.locator('button:has-text("Edit")').first()
  14 |   }
  15 | 
  16 |   async goto() {
  17 |     await this.page.goto('/review')
  18 |     await this.page.waitForLoadState('networkidle')
  19 |   }
  20 | 
  21 |   heading() {
  22 |     return this.page.locator('h2').first()
  23 |   }
  24 | 
  25 |   async getQueueCount(): Promise<number> {
  26 |     return this.queueItems.count()
  27 |   }
  28 | 
  29 |   selectedItemTitle(): Locator {
  30 |     return this.page.locator('.flex-1.bg-white h2')
  31 |   }
  32 | 
  33 |   approveModal(): Locator {
  34 |     return this.page.locator('text=Approve Checklist').or(
  35 |       this.page.locator('text=승인 체크리스트')
  36 |     )
  37 |   }
  38 | 
  39 |   rejectModal(): Locator {
  40 |     return this.page.locator('text=Rejection Reason').or(
  41 |       this.page.locator('text=반려 사유')
  42 |     )
  43 |   }
  44 | 
  45 |   editModal(): Locator {
  46 |     return this.page.locator('text=-20% Confidence Penalty Applied on Edit')
  47 |   }
  48 | 
  49 |   checklistItems(): Locator {
  50 |     return this.page.locator('input[type="checkbox"]')
  51 |   }
  52 | 
  53 |   async openApproveModal() {
  54 |     await this.approveButton.click()
  55 |   }
  56 | 
  57 |   async openRejectModal() {
> 58 |     await this.rejectButton.click()
     |                             ^ TimeoutError: locator.click: Timeout 10000ms exceeded.
  59 |   }
  60 | 
  61 |   async openEditModal() {
  62 |     await this.editButton.click()
  63 |   }
  64 | 
  65 |   async closeModalWithCancel() {
  66 |     await this.page.locator('button:has-text("Cancel")').or(
  67 |       this.page.locator('button:has-text("취소")')
  68 |     ).last().click()
  69 |   }
  70 | }
  71 | 
```