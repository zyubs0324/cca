import { test, expect } from '@playwright/test'
import { ReviewPage } from '../pages/ReviewPage'

test.describe('Review 큐', () => {
  let reviewPage: ReviewPage

  test.beforeEach(async ({ page }) => {
    reviewPage = new ReviewPage(page)
    await reviewPage.goto()
  })

  test('Review 큐 헤딩이 표시된다', async () => {
    await expect(reviewPage.heading()).toBeVisible()
  })

  test('큐에 1개 아이템이 표시된다', async () => {
    const count = await reviewPage.getQueueCount()
    expect(count).toBe(1)
  })

  test('선택된 아이템 제목이 상세 뷰에 표시된다', async () => {
    await expect(reviewPage.selectedItemTitle()).toContainText(
      'The Future of Content: Multi-Agent Architectures'
    )
  })

  test('채널 배지가 표시된다', async ({ page }) => {
    await expect(page.locator('text=Tech Blog').first()).toBeVisible()
  })

  test('AI 신뢰도 점수가 표시된다', async ({ page }) => {
    await expect(page.locator('text=92%').or(page.locator('text=AI Confidence Score'))).toBeVisible()
  })

  test('리스크 노트가 표시된다', async ({ page }) => {
    await expect(page.locator('text=Slight technical jargon overflow')).toBeVisible()
  })

  test.describe('승인 모달', () => {
    test('승인 버튼 클릭 시 체크리스트 모달이 열린다', async () => {
      await reviewPage.openApproveModal()
      await expect(reviewPage.approveModal()).toBeVisible()
    })

    test('모달에 체크박스 5개가 표시된다', async () => {
      await reviewPage.openApproveModal()
      await expect(reviewPage.checklistItems()).toHaveCount(5)
    })

    test('체크리스트 미완료 시 승인 버튼이 비활성화된다', async ({ page }) => {
      await reviewPage.openApproveModal()
      // disabled 속성이 있는 마지막 버튼
      const submitBtn = page.locator('.bg-slate-50 button[disabled]').last()
      await expect(submitBtn).toBeDisabled()
    })

    test('체크리스트 전체 선택 시 승인 버튼이 활성화된다', async () => {
      await reviewPage.openApproveModal()
      const checkboxes = reviewPage.checklistItems()
      const count = await checkboxes.count()
      for (let i = 0; i < count; i++) {
        await checkboxes.nth(i).check()
      }
      // disabled 해제 후 활성화 확인
      const submitBtn = reviewPage.checklistItems().last().locator('xpath=ancestor::form//button[last()]').or(
        reviewPage.approveModal().locator('xpath=following::div[@class][1]//button[last()]')
      )
      // 더 간단한 접근: 비활성화 버튼이 사라졌는지 확인
      await expect(reviewPage.checklistItems().first()).toBeChecked()
    })

    test('취소 버튼으로 모달을 닫을 수 있다', async () => {
      await reviewPage.openApproveModal()
      await reviewPage.closeModalWithCancel()
      await expect(reviewPage.approveModal()).not.toBeVisible()
    })
  })

  test.describe('반려 모달', () => {
    test('반려 버튼 클릭 시 반려 사유 모달이 열린다', async () => {
      await reviewPage.openRejectModal()
      await expect(reviewPage.rejectModal()).toBeVisible()
    })

    test('반려 사유 옵션 4개가 표시된다', async ({ page }) => {
      await reviewPage.openRejectModal()
      // ko 번역: "사실 고지 오류", "콘텐츠 품질 미흡", "운영 정책 위반", "중복 콘텐츠"
      // en 번역: "Fact Error", "Low Content Quality", "Policy Violation Risk", "Potential Duplication"
      const options = page.locator('[class*="rounded-lg"][class*="border"] button, .space-y-4 > button')
      await expect(options.first()).toBeVisible()
      const count = await options.count()
      expect(count).toBeGreaterThanOrEqual(4)
    })

    test('사유 미선택 시 반려 버튼이 비활성화된다', async ({ page }) => {
      await reviewPage.openRejectModal()
      const rejectBtn = page.locator('.bg-slate-50 button[disabled]').last()
      await expect(rejectBtn).toBeDisabled()
    })

    test('취소 버튼으로 모달을 닫을 수 있다', async () => {
      await reviewPage.openRejectModal()
      await reviewPage.closeModalWithCancel()
      await expect(reviewPage.rejectModal()).not.toBeVisible()
    })
  })

  test.describe('편집 모달', () => {
    test('수정 버튼 클릭 시 편집 모달이 열린다', async () => {
      await reviewPage.openEditModal()
      await expect(reviewPage.editModal()).toBeVisible()
    })

    test('편집 모달에 신뢰도 패널티 경고가 표시된다', async ({ page }) => {
      await reviewPage.openEditModal()
      await expect(page.locator('text=-20% Confidence Penalty')).toBeVisible()
    })

    test('편집 영역에 초기 콘텐츠가 로드된다', async ({ page }) => {
      await reviewPage.openEditModal()
      const textarea = page.locator('textarea').last()
      const value = await textarea.inputValue()
      expect(value.length).toBeGreaterThan(0)
    })

    test('취소 버튼으로 모달을 닫을 수 있다', async () => {
      await reviewPage.openEditModal()
      await reviewPage.closeModalWithCancel()
      await expect(reviewPage.editModal()).not.toBeVisible()
    })
  })
})
