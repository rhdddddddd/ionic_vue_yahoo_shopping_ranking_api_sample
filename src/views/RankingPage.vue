<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-title>ショッピングランキング</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <div class="page-shell">
        <section class="search-summary-panel">
          <div class="search-summary-copy">
            <ion-text class="search-summary-title">
              絞り込み
            </ion-text>
            <ion-text color="medium" class="search-summary-text">
              {{ searchSummary }}
            </ion-text>
          </div>

          <ion-button
            class="search-button"
            fill="outline"
            :disabled="isLoading"
            @click="openSearchModal"
          >
            条件を変更
          </ion-button>
        </section>

        <section v-if="isLoading" class="state-panel">
          <ion-spinner name="crescent" />
          <ion-text color="medium">
            ランキングを読み込んでいます。
          </ion-text>
        </section>

        <section v-else-if="errorMessage" class="state-panel">
          <ion-text color="danger">
            {{ errorMessage }}
          </ion-text>
          <ion-button @click="reloadFirstPage">
            再読み込み
          </ion-button>
        </section>

        <section v-else-if="items.length === 0" class="state-panel">
          <ion-text color="medium">
            表示できる商品がありません。
          </ion-text>
        </section>

        <section v-else class="list-panel">
          <ion-grid class="item-grid">
            <ion-row>
              <ion-col
                v-for="item in items"
                :key="item.id"
                size="6"
              >
                <ion-card
                  button
                  class="item-card"
                  @click="openItem(item)"
                >
                  <div class="item-media">
                    <img
                      v-if="item.imageUrl"
                      class="item-image"
                      :src="item.imageUrl"
                      :alt="item.title"
                    >
                    <div
                      v-else
                      class="item-placeholder"
                    >
                      画像なし
                    </div>
                  </div>
                  <ion-card-content>
                    <div class="rank-badge">
                      {{ item.rank }}位
                    </div>
                    <ion-text class="item-title">
                      {{ item.title }}
                    </ion-text>
                    <ion-text color="medium" class="item-price">
                      {{ formatPrice(item.price) }}
                    </ion-text>
                  </ion-card-content>
                </ion-card>
              </ion-col>
            </ion-row>
          </ion-grid>

          <div class="pagination-panel">
            <ion-button
              fill="outline"
              :disabled="!canGoPrevious || isLoading"
              @click="goToFirstPage"
            >
              &lt;&lt;
            </ion-button>

            <ion-button
              fill="outline"
              :disabled="!canGoPrevious || isLoading"
              @click="goToPreviousPage"
            >
              &lt;
            </ion-button>

            <ion-text color="medium" class="pagination-label">
              {{ currentPage }} / {{ totalPages === 0 ? 0 : totalPages }}
            </ion-text>

            <ion-button
              fill="outline"
              :disabled="!canGoNext || isLoading"
              @click="goToNextPage"
            >
              &gt;
            </ion-button>

            <ion-button
              fill="outline"
              :disabled="!canGoNext || isLoading"
              @click="goToLastPage"
            >
              &gt;&gt;
            </ion-button>
          </div>

          <footer class="credit">
            <a
              href="https://developer.yahoo.co.jp/sitemap/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Webサービス by Yahoo! JAPAN
            </a>
          </footer>
        </section>

        <RankingItemModal
          :is-open="selectedItem !== null"
          :item="selectedItem"
          @dismiss="closeItemModal"
        />

        <RankingSearchModal
          :is-open="isSearchModalOpen"
          :initial-conditions="searchConditions"
          :is-loading="isLoading"
          @dismiss="closeSearchModal"
          @apply="handleApplySearch"
          @reset="handleResetSearch"
        />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonPage,
  IonRow,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/vue'
import RankingItemModal from '@/components/RankingItemModal.vue'
import RankingSearchModal from '@/components/RankingSearchModal.vue'
import { useRanking, type RankingSearchConditions } from '@/composables/useRanking'
import type { RankingItem } from '@/types/ranking'
import { computed, onMounted, ref } from 'vue'
import { RANKING_CATEGORY_OPTIONS, RANKING_SORT_OPTIONS } from '@/constants/rankingSearchOptions'

const {
  items,
  isLoading,
  errorMessage,
  loadRanking: reload,
  currentPage,
  totalPages,
  canGoPrevious,
  canGoNext,
  goToFirstPage,
  goToPreviousPage,
  goToNextPage,
  goToLastPage,
  searchConditions,
} = useRanking()

const selectedItem = ref<RankingItem | null>(null)
const isSearchModalOpen = ref(false)

onMounted(() => {
  void reload(1)
})

function openItem(item: RankingItem): void {
  selectedItem.value = item
}

function closeItemModal(): void {
  selectedItem.value = null
}

function openSearchModal(): void {
  isSearchModalOpen.value = true
}

function closeSearchModal(): void {
  isSearchModalOpen.value = false
}

function reloadFirstPage(): void {
  void reload(1)
}

function handleApplySearch(conditions: RankingSearchConditions): void {
  isSearchModalOpen.value = false
  void reload(1, conditions)
}

function handleResetSearch(conditions: RankingSearchConditions): void {
  isSearchModalOpen.value = false
  void reload(1, conditions)
}

const categoryLabelMap = new Map(
  RANKING_CATEGORY_OPTIONS.map((option) => [option.value, option.label])
)

const sortLabelMap = new Map(
  RANKING_SORT_OPTIONS.map((option) => [option.value, option.label])
)

const priceFormatter = new Intl.NumberFormat('ja-JP')

function formatMoney(value: number | null): string {
  if (value === null) {
    return ''
  }

  return `${priceFormatter.format(value)}円`
}

function formatSearchSummary(conditions: RankingSearchConditions): string {
  const parts: string[] = []

  if (conditions.query.trim().length > 0) {
    parts.push(`キーワード: ${conditions.query.trim()}`)
  }

  const categoryLabel = categoryLabelMap.get(conditions.genreCategoryId)
  if (conditions.genreCategoryId.trim().length > 0 && categoryLabel) {
    parts.push(`カテゴリ: ${categoryLabel}`)
  }

  if (conditions.priceFrom !== null || conditions.priceTo !== null) {
    if (conditions.priceFrom !== null && conditions.priceTo !== null) {
      parts.push(`価格: ${formatMoney(conditions.priceFrom)} 〜 ${formatMoney(conditions.priceTo)}`)
    } else if (conditions.priceFrom !== null) {
      parts.push(`価格下限: ${formatMoney(conditions.priceFrom)}`)
    } else if (conditions.priceTo !== null) {
      parts.push(`価格上限: ${formatMoney(conditions.priceTo)}`)
    }
  }

  const sortLabel = sortLabelMap.get(conditions.sort)
  if (conditions.sort !== 'ranking' && sortLabel) {
    parts.push(`並び順: ${sortLabel}`)
  }

  return parts.length > 0 ? parts.join(' / ') : '条件は未設定です'
}

const searchSummary = computed(() => formatSearchSummary(searchConditions.value))

function formatPrice(price: number | null): string {
  if (price === null) {
    return '価格情報なし'
  }

  return `${priceFormatter.format(price)}円`
}
</script>

<style scoped>
:deep(ion-content::part(scroll)) {
  display: flex;
  flex-direction: column;
}

.page-shell {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 100%;
  padding: 16px 12px 24px;
  gap: 16px;
}

.search-summary-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 20px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(242, 247, 252, 0.98));
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
}

.search-summary-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
}

.search-summary-title {
  font-size: 13px;
  font-weight: 700;
}

.search-summary-text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
}

.search-button {
  min-width: 130px;
}

.search-form {
  display: grid;
  gap: 12px;
}

.state-panel {
  min-height: 60vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-align: center;
}

.list-panel {
  flex: 1 1 auto;
  min-height: 0;
}

.item-grid {
  padding: 0;
  min-height: 0;
}

.pagination-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 4px 0 0;
}

.pagination-label {
  min-width: 88px;
  text-align: center;
  font-size: 14px;
}

.item-card {
  margin: 0;
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
}

.item-media {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1 / 1;
  background: #edf2f7;
}

.item-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.item-placeholder {
  color: #52606d;
  font-size: 12px;
}

.rank-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  margin-bottom: 8px;
  border-radius: 999px;
  background: #1f2933;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
}

.item-title {
  display: -webkit-box;
  margin-bottom: 8px;
  font-size: 14px;
  line-height: 1.4;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.item-price {
  display: block;
  font-size: 15px;
  font-weight: 700;
}

.credit {
  padding-top: 8px;
  text-align: center;
  font-size: 12px;
}

.credit a {
  color: inherit;
  text-decoration: none;
}

@media (min-width: 768px) {
  .search-summary-text {
    white-space: normal;
  }
}
</style>
