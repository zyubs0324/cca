# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-dashboard.spec.ts >> 대시보드 >> Queue 처리 버튼이 표시된다
- Location: tests\e2e\specs\02-dashboard.spec.ts:46:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('button:has-text("Process")')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for locator('button:has-text("Process")')

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - navigation [ref=e2]:
    - generic [ref=e4]:
      - generic [ref=e5]:
        - link "NetWatch" [ref=e6] [cursor=pointer]:
          - /url: /
          - img [ref=e7]
          - generic [ref=e9]: NetWatch
        - generic [ref=e11]:
          - link "주요 기능" [ref=e12] [cursor=pointer]:
            - /url: /features
          - link "요금제" [ref=e13] [cursor=pointer]:
            - /url: /pricing
          - link "FAQ" [ref=e14] [cursor=pointer]:
            - /url: /faq
          - link "문의하기" [ref=e15] [cursor=pointer]:
            - /url: /contact
      - generic [ref=e16]:
        - link "Login" [ref=e17] [cursor=pointer]:
          - /url: /login
        - link "시작하기" [ref=e18] [cursor=pointer]:
          - /url: /register
  - main [ref=e19]:
    - generic [ref=e20]:
      - generic [ref=e21]:
        - generic [ref=e24]: "System Status: All systems operational"
        - heading "Precision Monitoring For Critical Infrastructure" [level=1] [ref=e25]:
          - text: Precision Monitoring
          - text: For Critical Infrastructure
        - paragraph [ref=e26]: Real-time diagnostics and uptime tracking for enterprise-grade applications. Get notified before your users do.
        - generic [ref=e27]:
          - link "Initialize Access" [ref=e28] [cursor=pointer]:
            - /url: /register
            - text: Initialize Access
            - img [ref=e29]
          - link "System Overview" [ref=e31] [cursor=pointer]:
            - /url: /features
      - generic [ref=e32]:
        - generic [ref=e33]:
          - img [ref=e34]
          - heading "Real-Time Diagnostics" [level=3] [ref=e36]
          - paragraph [ref=e37]: High-frequency checks from global nodes with 30-second granularity.
        - generic [ref=e38]:
          - img [ref=e39]
          - heading "Instant Alert System" [level=3] [ref=e41]
          - paragraph [ref=e42]: Multi-channel delivery via Slack, Email, and Webhooks within milliseconds.
        - generic [ref=e43]:
          - img [ref=e44]
          - heading "Advanced Reporting" [level=3] [ref=e47]
          - paragraph [ref=e48]: Industrial-grade analytics for response times and historical availability.
  - contentinfo [ref=e49]:
    - generic [ref=e50]:
      - generic [ref=e51]:
        - generic [ref=e52]:
          - heading "Product" [level=3] [ref=e53]
          - list [ref=e54]:
            - listitem [ref=e55] [cursor=pointer]: Features
            - listitem [ref=e56] [cursor=pointer]: Pricing
            - listitem [ref=e57] [cursor=pointer]: Changelog
        - generic [ref=e58]:
          - heading "Support" [level=3] [ref=e59]
          - list [ref=e60]:
            - listitem [ref=e61] [cursor=pointer]: Documentation
            - listitem [ref=e62] [cursor=pointer]: Contact
            - listitem [ref=e63] [cursor=pointer]: Status
        - generic [ref=e64]:
          - heading "Legal" [level=3] [ref=e65]
          - list [ref=e66]:
            - listitem [ref=e67] [cursor=pointer]: Privacy Policy
            - listitem [ref=e68] [cursor=pointer]: Terms of Service
        - generic [ref=e69]:
          - heading "Company" [level=3] [ref=e70]
          - list [ref=e71]:
            - listitem [ref=e72] [cursor=pointer]: About
            - listitem [ref=e73] [cursor=pointer]: Blog
      - generic [ref=e74]:
        - generic [ref=e75]: 짤 2026 NETWATCH // INDUSTRIAL MONITORING SOLUTIONS
        - generic [ref=e78]: SYSTEMS OPERATIONAL
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test'
  2  | import { DashboardPage } from '../pages/DashboardPage'
  3  | 
  4  | // Mock 데이터 기준: sources=1, topics=1, drafts=1, reviewQueue=1
  5  | test.describe('대시보드', () => {
  6  |   let dashboard: DashboardPage
  7  | 
  8  |   test.beforeEach(async ({ page }) => {
  9  |     dashboard = new DashboardPage(page)
  10 |     await dashboard.goto()
  11 |   })
  12 | 
  13 |   test('대시보드 헤딩이 표시된다', async () => {
  14 |     await expect(dashboard.heading()).toBeVisible()
  15 |   })
  16 | 
  17 |   test('통계 카드 4개가 표시된다', async () => {
  18 |     await expect(dashboard.statCards).toHaveCount(4)
  19 |   })
  20 | 
  21 |   test('Sources 통계 카드에 1이 표시된다', async () => {
  22 |     const count = await dashboard.getStatCount(0)
  23 |     expect(count).toBe('1')
  24 |   })
  25 | 
  26 |   test('Topics 통계 카드에 1이 표시된다', async () => {
  27 |     const count = await dashboard.getStatCount(1)
  28 |     expect(count).toBe('1')
  29 |   })
  30 | 
  31 |   test('Drafts 통계 카드에 1이 표시된다', async () => {
  32 |     const count = await dashboard.getStatCount(2)
  33 |     expect(count).toBe('1')
  34 |   })
  35 | 
  36 |   test('Review Queue 통계 카드에 1이 표시된다', async () => {
  37 |     const count = await dashboard.getStatCount(3)
  38 |     expect(count).toBe('1')
  39 |   })
  40 | 
  41 |   test('최근 활동 로그가 표시된다', async ({ page }) => {
  42 |     await expect(page.locator('text=Topic Discovered')).toBeVisible()
  43 |     await expect(page.locator('text=Draft Created')).toBeVisible()
  44 |   })
  45 | 
  46 |   test('Queue 처리 버튼이 표시된다', async () => {
> 47 |     await expect(dashboard.processQueueButton).toBeVisible()
     |                                                ^ Error: expect(locator).toBeVisible() failed
  48 |   })
  49 | })
  50 | 
```