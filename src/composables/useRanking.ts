import { computed, ref } from 'vue'
import { fetchYahooRanking } from '@/services/yahooShoppingApi'
import type { RankingItem } from '@/types/ranking'

const PAGE_SIZE = 20

export type RankingSortKey =
  | 'ranking'
  | 'price-asc'
  | 'price-desc'
  | 'review-rate-desc'
  | 'review-count-desc'

export interface RankingSearchConditions {
  query: string
  genreCategoryId: string
  priceFrom: number | null
  priceTo: number | null
  sort: RankingSortKey
}

const DEFAULT_SEARCH_CONDITIONS: RankingSearchConditions = {
  query: '',
  genreCategoryId: '',
  priceFrom: null,
  priceTo: null,
  sort: 'ranking',
}

function toNullableNumber(value: number | null | undefined): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }

  return null
}

function normalizeSearchConditions(
  conditions: Partial<RankingSearchConditions> = {}
): RankingSearchConditions {
  return {
    query: conditions.query?.trim() ?? '',
    genreCategoryId: conditions.genreCategoryId?.trim() ?? '',
    priceFrom: toNullableNumber(conditions.priceFrom),
    priceTo: toNullableNumber(conditions.priceTo),
    sort: conditions.sort ?? DEFAULT_SEARCH_CONDITIONS.sort,
  }
}

function compareNullableNumberAsc(left: number | null, right: number | null): number {
  if (left === null && right === null) {
    return 0
  }

  if (left === null) {
    return 1
  }

  if (right === null) {
    return -1
  }

  return left - right
}

function compareNullableNumberDesc(left: number | null, right: number | null): number {
  if (left === null && right === null) {
    return 0
  }

  if (left === null) {
    return 1
  }

  if (right === null) {
    return -1
  }

  return right - left
}

function sortRankingItems(items: RankingItem[], sort: RankingSortKey): RankingItem[] {
  const nextItems = [...items]

  switch (sort) {
    case 'price-asc':
      return nextItems.sort((left, right) => compareNullableNumberAsc(left.price, right.price))
    case 'price-desc':
      return nextItems.sort((left, right) => compareNullableNumberDesc(left.price, right.price))
    case 'review-rate-desc':
      return nextItems.sort((left, right) => {
        const rateComparison = compareNullableNumberDesc(left.review.rate, right.review.rate)

        if (rateComparison !== 0) {
          return rateComparison
        }

        return compareNullableNumberDesc(left.review.count, right.review.count)
      })
    case 'review-count-desc':
      return nextItems.sort((left, right) => {
        const countComparison = compareNullableNumberDesc(left.review.count, right.review.count)

        if (countComparison !== 0) {
          return countComparison
        }

        return compareNullableNumberDesc(left.review.rate, right.review.rate)
      })
    case 'ranking':
    default:
      return nextItems
  }
}

export function useRanking() {
  const items = ref<RankingItem[]>([])
  const isLoading = ref(false)
  const errorMessage = ref('')
  const currentPage = ref(1)
  const totalResultsAvailable = ref(0)
  const searchConditions = ref<RankingSearchConditions>({ ...DEFAULT_SEARCH_CONDITIONS })

  const totalPages = computed(() => {
    if (totalResultsAvailable.value === 0) {
      return 0
    }

    return Math.max(1, Math.ceil(totalResultsAvailable.value / PAGE_SIZE))
  })

  const canGoPrevious = computed(() => currentPage.value > 1)
  const canGoNext = computed(() => {
    if (totalPages.value === 0) {
      return false
    }

    return currentPage.value < totalPages.value
  })

  const loadRanking = async (
    targetPage = currentPage.value,
    conditions?: Partial<RankingSearchConditions>
  ): Promise<void> => {
    if (isLoading.value) {
      return
    }

    const nextPage = Math.max(1, Math.trunc(targetPage) || 1)
    const nextConditions = normalizeSearchConditions({
      ...searchConditions.value,
      ...conditions,
    })

    searchConditions.value = nextConditions
    isLoading.value = true
    errorMessage.value = ''

    try {
      const offset = (nextPage - 1) * PAGE_SIZE + 1
      const result = await fetchYahooRanking({
        offset,
        limit: PAGE_SIZE,
        query: nextConditions.query || undefined,
        genreCategoryId: nextConditions.genreCategoryId || undefined,
        priceFrom: nextConditions.priceFrom,
        priceTo: nextConditions.priceTo,
      })

      items.value = sortRankingItems(result.items, nextConditions.sort)
      totalResultsAvailable.value = result.totalResultsAvailable
      currentPage.value = nextPage
      console.debug('[useRanking] ranking loaded', {
        count: items.value.length,
        page: currentPage.value,
        totalResultsAvailable: totalResultsAvailable.value,
        searchConditions: nextConditions,
      })
    } catch (error) {
      console.error('[useRanking] ranking load failed', error)

      if (error instanceof Error && error.name === 'YahooAppIdMissingError') {
        errorMessage.value = 'APIの設定が完了していません。'
      } else {
        errorMessage.value = 'ランキングを取得できませんでした。'
      }
    } finally {
      isLoading.value = false
    }
  }

  const goToPreviousPage = async (): Promise<void> => {
    if (!canGoPrevious.value) {
      return
    }

    await loadRanking(currentPage.value - 1)
  }

  const goToNextPage = async (): Promise<void> => {
    if (!canGoNext.value) {
      return
    }

    await loadRanking(currentPage.value + 1)
  }

  const goToFirstPage = async (): Promise<void> => {
    if (currentPage.value === 1) {
      return
    }

    await loadRanking(1)
  }

  const goToLastPage = async (): Promise<void> => {
    if (totalPages.value === 0 || currentPage.value === totalPages.value) {
      return
    }

    await loadRanking(totalPages.value)
  }

  return {
    items,
    isLoading,
    errorMessage,
    loadRanking,
    currentPage,
    totalPages,
    canGoPrevious,
    canGoNext,
    goToFirstPage,
    goToPreviousPage,
    goToNextPage,
    goToLastPage,
    searchConditions,
  }
}
