<template>
  <ion-modal
    :is-open="isOpen"
    :backdrop-dismiss="true"
    :keep-contents-mounted="true"
    css-class="ranking-search-modal"
    @didDismiss="emit('dismiss')"
  >
    <div class="drawer-shell">
      <ion-header>
        <ion-toolbar>
          <ion-title>絞り込み</ion-title>
          <ion-buttons slot="end">
            <ion-button @click="emit('dismiss')">
              閉じる
            </ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>

      <ion-content class="drawer-content">
        <form class="search-form" @submit.prevent="apply">
          <section class="search-block">
            <ion-label class="search-label">
              並び順
            </ion-label>
            <ion-select
              v-model="sortDraft"
              interface="popover"
              placeholder="並び順を選択"
            >
              <ion-select-option
                v-for="option in RANKING_SORT_OPTIONS"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </ion-select-option>
            </ion-select>
          </section>

          <section class="search-block">
            <ion-label class="search-label">
              カテゴリ
            </ion-label>
            <ion-select
              v-model="categoryDraft"
              interface="popover"
              placeholder="カテゴリを選択"
            >
              <ion-select-option
                v-for="option in RANKING_CATEGORY_OPTIONS"
                :key="option.value || 'all-category'"
                :value="option.value"
              >
                {{ option.label }}
              </ion-select-option>
            </ion-select>
          </section>

          <section class="search-block">
            <ion-label class="search-label">
              価格
            </ion-label>
            <div class="price-fields">
              <div class="price-field">
                <ion-label class="sub-label">
                  下限
                </ion-label>
                <ion-input
                  v-model="priceFromDraft"
                  type="number"
                  inputmode="numeric"
                  placeholder="例: 1000"
                  clear-input
                />
              </div>

              <div class="price-field">
                <ion-label class="sub-label">
                  上限
                </ion-label>
                <ion-input
                  v-model="priceToDraft"
                  type="number"
                  inputmode="numeric"
                  placeholder="例: 5000"
                  clear-input
                />
              </div>
            </div>
          </section>

          <section class="search-block">
            <ion-label class="search-label">
              キーワード
            </ion-label>
            <ion-input
              v-model="keywordDraft"
              type="text"
              placeholder="商品名や用途で検索"
              clear-input
            />
          </section>
        </form>
      </ion-content>

      <ion-footer>
        <ion-toolbar>
          <div class="footer-actions">
            <ion-button
              type="button"
              fill="outline"
              :disabled="isLoading"
              @click="reset"
            >
              リセット
            </ion-button>
            <ion-button type="button" :disabled="isLoading" @click="apply">
              適用
            </ion-button>
          </div>
        </ion-toolbar>
      </ion-footer>
    </div>
  </ion-modal>
</template>

<script setup lang="ts">
import {
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonInput,
  IonLabel,
  IonModal,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/vue'
import { ref, watch } from 'vue'
import { RANKING_CATEGORY_OPTIONS, RANKING_SORT_OPTIONS } from '@/constants/rankingSearchOptions'
import type { RankingSearchConditions, RankingSortKey } from '@/composables/useRanking'

const DEFAULT_CONDITIONS: RankingSearchConditions = {
  query: '',
  genreCategoryId: '',
  priceFrom: null,
  priceTo: null,
  sort: 'ranking',
}

const props = defineProps<{
  isOpen: boolean
  initialConditions: RankingSearchConditions
  isLoading?: boolean
}>()

const emit = defineEmits<{
  (event: 'dismiss'): void
  (event: 'apply', conditions: RankingSearchConditions): void
  (event: 'reset', conditions: RankingSearchConditions): void
}>()

const keywordDraft = ref('')
const categoryDraft = ref('')
const priceFromDraft = ref('')
const priceToDraft = ref('')
const sortDraft = ref<RankingSortKey>('ranking')

function syncDraft(conditions: RankingSearchConditions): void {
  keywordDraft.value = conditions.query
  categoryDraft.value = conditions.genreCategoryId
  priceFromDraft.value = conditions.priceFrom === null ? '' : String(conditions.priceFrom)
  priceToDraft.value = conditions.priceTo === null ? '' : String(conditions.priceTo)
  sortDraft.value = conditions.sort
}

function parsePriceDraft(value: string): number | null {
  const trimmed = value.trim()

  if (trimmed.length === 0) {
    return null
  }

  const parsed = Number(trimmed)

  return Number.isFinite(parsed) ? parsed : null
}

function toConditions(): RankingSearchConditions {
  return {
    query: keywordDraft.value.trim(),
    genreCategoryId: categoryDraft.value.trim(),
    priceFrom: parsePriceDraft(priceFromDraft.value),
    priceTo: parsePriceDraft(priceToDraft.value),
    sort: sortDraft.value,
  }
}

function apply(): void {
  emit('apply', toConditions())
}

function reset(): void {
  syncDraft(DEFAULT_CONDITIONS)
  emit('reset', { ...DEFAULT_CONDITIONS })
}

watch(
  () => props.isOpen,
  (isOpen) => {
    if (isOpen) {
      syncDraft(props.initialConditions)
    }
  },
  { immediate: true }
)

watch(
  () => props.initialConditions,
  (conditions) => {
    if (props.isOpen) {
      syncDraft(conditions)
    }
  },
  { deep: true }
)
</script>

<style scoped>
:global(ion-modal.ranking-search-modal) {
  --width: 100vw;
  --height: 100dvh;
  --backdrop-opacity: 0.34;
  --box-shadow: none;
}

:global(ion-modal.ranking-search-modal::part(content)) {
  background: transparent;
}

:global(ion-modal.ranking-search-modal .ion-page) {
  width: 100%;
  height: 100%;
}

.drawer-shell {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(70vw, 420px);
  height: 100dvh;
  overflow: hidden;
  background: #f8fafc;
  box-shadow: 20px 0 40px rgba(15, 23, 42, 0.22);
}

ion-header {
  flex: 0 0 auto;
  padding-top: env(safe-area-inset-top);
}

.drawer-content {
  flex: 1 1 auto;
  min-height: 0;
  --background: #f8fafc;
  --padding-top: 0;
  --padding-bottom: 0;
  --overflow: auto;
}

.search-form {
  display: grid;
  gap: 12px;
  padding: 16px 12px 20px;
}

.search-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 12px 12px;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06);
}

.search-label {
  font-size: 13px;
  font-weight: 700;
}

.sub-label {
  font-size: 12px;
  color: #52606d;
}

.price-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.price-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.search-block :deep(ion-input),
.search-block :deep(ion-select) {
  --background: #f8fafc;
  --padding-start: 12px;
  --padding-end: 12px;
  --placeholder-color: #94a3b8;
  border-radius: 12px;
}

.search-block :deep(ion-input) {
  min-height: 48px;
}

.search-block :deep(ion-select) {
  min-height: 48px;
}

ion-footer {
  flex: 0 0 auto;
  padding-bottom: env(safe-area-inset-bottom);
}

ion-footer ion-toolbar {
  --background: transparent;
  --border-width: 0;
  --min-height: 56px;
}

.footer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 8px 12px 16px;
}

@media (max-width: 480px) {
  .drawer-shell {
    width: 88vw;
  }
}

@media (min-width: 768px) {
  .drawer-shell {
    width: min(420px, 70vw);
  }

  ion-footer {
    padding-bottom: calc(env(safe-area-inset-bottom) + 8px);
  }
}

:global(ion-modal.ranking-search-modal.ios) .footer-actions {
  padding-bottom: 24px;
}

:global(ion-modal.ranking-search-modal.md) .footer-actions {
  padding-bottom: 16px;
}
</style>
