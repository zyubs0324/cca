# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 01-navigation.spec.ts >> 사이드바 네비게이션 >> Topics 페이지로 이동한다
- Location: tests\e2e\specs\01-navigation.spec.ts:25:7

# Error details

```
TimeoutError: locator.click: Timeout 10000ms exceeded.
Call log:
  - waiting for locator('nav a[href="/topics"]')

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
  1  | import { Page } from '@playwright/test'
  2  | 
  3  | export class SidebarNav {
  4  |   constructor(private page: Page) {}
  5  | 
  6  |   private navLink(href: string) {
  7  |     return this.page.locator(`nav a[href="${href}"]`)
  8  |   }
  9  | 
  10 |   async gotoDashboard() {
  11 |     await this.navLink('/').click()
  12 |     await this.page.waitForLoadState('networkidle')
  13 |   }
  14 | 
  15 |   async gotoSources() {
  16 |     await this.navLink('/sources').click()
  17 |     await this.page.waitForLoadState('networkidle')
  18 |   }
  19 | 
  20 |   async gotoTopics() {
> 21 |     await this.navLink('/topics').click()
     |                                   ^ TimeoutError: locator.click: Timeout 10000ms exceeded.
  22 |     await this.page.waitForLoadState('networkidle')
  23 |   }
  24 | 
  25 |   async gotoOpportunities() {
  26 |     await this.navLink('/opportunities').click()
  27 |     await this.page.waitForLoadState('networkidle')
  28 |   }
  29 | 
  30 |   async gotoBriefs() {
  31 |     await this.navLink('/briefs').click()
  32 |     await this.page.waitForLoadState('networkidle')
  33 |   }
  34 | 
  35 |   async gotoDrafts() {
  36 |     await this.navLink('/drafts').click()
  37 |     await this.page.waitForLoadState('networkidle')
  38 |   }
  39 | 
  40 |   async gotoReview() {
  41 |     await this.navLink('/review').click()
  42 |     await this.page.waitForLoadState('networkidle')
  43 |   }
  44 | 
  45 |   async gotoAuditLogs() {
  46 |     await this.navLink('/audit-logs').click()
  47 |     await this.page.waitForLoadState('networkidle')
  48 |   }
  49 | 
  50 |   activeLink() {
  51 |     return this.page.locator('nav a.bg-indigo-600')
  52 |   }
  53 | 
  54 |   logo() {
  55 |     return this.page.locator('aside h1')
  56 |   }
  57 | }
  58 | 
```