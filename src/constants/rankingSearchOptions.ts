import type { RankingSortKey } from '@/composables/useRanking'

export interface RankingCategoryOption {
  label: string
  value: string
}

export interface RankingSortOption {
  label: string
  value: RankingSortKey
}

export const RANKING_CATEGORY_OPTIONS: RankingCategoryOption[] = [
  { label: 'すべてのカテゴリ', value: '' },
  { label: 'ファッション', value: '13457' },
  { label: '食品', value: '2498' },
  { label: 'ダイエット、健康', value: '2500' },
  { label: 'コスメ、香水', value: '2501' },
  { label: 'パソコン、周辺機器', value: '2502' },
  { label: 'DIY、工具、文具', value: '2503' },
  { label: 'AV機器、カメラ', value: '2504' },
  { label: '家電', value: '2505' },
  { label: '家具、インテリア', value: '2506' },
  { label: '花、ガーデニング', value: '2507' },
  { label: 'キッチン、生活雑貨、日用品', value: '2508' },
  { label: 'ペット用品、生き物', value: '2509' },
  { label: '楽器、趣味、学習', value: '2510' },
  { label: 'ゲーム、おもちゃ', value: '2511' },
  { label: 'ベビー、キッズ、マタニティ', value: '2497' },
]

export const RANKING_SORT_OPTIONS: RankingSortOption[] = [
  { label: 'ランキング順', value: 'ranking' },
  { label: '価格が安い順', value: 'price-asc' },
  { label: '価格が高い順', value: 'price-desc' },
  { label: 'レビュー評価が高い順', value: 'review-rate-desc' },
  { label: 'レビュー件数が多い順', value: 'review-count-desc' },
]
