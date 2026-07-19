<template>
  <ion-modal :is-open="isOpen" @didDismiss="emit('dismiss')">
    <ion-header>
      <ion-toolbar>
        <ion-title>商品詳細</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="emit('dismiss')">
            閉じる
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <div v-if="item" class="modal-shell">
        <ion-card class="detail-card">
          <div class="detail-media">
            <img
              v-if="item.imageUrl"
              class="detail-image"
              :src="item.imageUrl"
              :alt="item.title"
            >
            <div
              v-else
              class="detail-placeholder"
            >
              画像なし
            </div>
          </div>

          <ion-card-content>
            <div class="detail-rank">
              {{ item.rank }}位
            </div>

            <ion-text class="detail-title">
              {{ item.title }}
            </ion-text>

            <ion-text color="medium" class="detail-price">
              {{ formatPrice(item.price) }}
            </ion-text>

            <div class="detail-section">
              <ion-text class="detail-label">
                seller
              </ion-text>
              <ion-text class="detail-value">
                {{ item.seller.name }}
              </ion-text>
            </div>

            <div class="detail-section">
              <ion-text class="detail-label">
                review
              </ion-text>
              <ion-text class="detail-value">
                {{ formatReview(item.review.rate, item.review.count) }}
              </ion-text>
            </div>

            <ion-button
              expand="block"
              class="product-button"
              :href="item.productUrl || undefined"
              target="_blank"
              rel="noopener noreferrer"
              :disabled="!item.productUrl"
            >
              商品ページを開く
            </ion-button>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonModal,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/vue'
import type { RankingItem } from '@/types/ranking'

defineProps<{
  isOpen: boolean
  item: RankingItem | null
}>()

const emit = defineEmits<{
  (event: 'dismiss'): void
}>()

const priceFormatter = new Intl.NumberFormat('ja-JP')

function formatPrice(price: number | null): string {
  if (price === null) {
    return '価格情報なし'
  }

  return `${priceFormatter.format(price)}円`
}

function formatReview(rate: number | null, count: number | null): string {
  const formattedRate = rate === null ? '評価なし' : rate.toFixed(2)
  const formattedCount = count === null ? '0件' : `${priceFormatter.format(count)}件`

  return `${formattedRate} / ${formattedCount}`
}
</script>

<style scoped>
.modal-shell {
  padding: 16px 12px 24px;
}

.detail-card {
  margin: 0;
  border-radius: 20px;
  overflow: hidden;
}

.detail-media {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1 / 1;
  background: #edf2f7;
}

.detail-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.detail-placeholder {
  color: #52606d;
  font-size: 12px;
}

.detail-rank {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  margin-bottom: 12px;
  border-radius: 999px;
  background: #1f2933;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
}

.detail-title {
  display: -webkit-box;
  margin-bottom: 8px;
  font-size: 16px;
  line-height: 1.5;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.detail-price {
  display: block;
  margin-bottom: 16px;
  font-size: 16px;
  font-weight: 700;
}

.detail-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 12px;
}

.detail-label {
  font-size: 12px;
  color: #52606d;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.detail-value {
  font-size: 14px;
  line-height: 1.5;
}

.product-button {
  margin-top: 16px;
}
</style>
