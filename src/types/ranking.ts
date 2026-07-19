export interface RankingItemSeller {
  id: string
  name: string
  url: string
}

export interface RankingItemReview {
  rate: number | null
  count: number | null
  url: string
}

export interface RankingItem {
  id: string
  rank: number
  title: string
  price: number | null
  imageUrl: string
  productUrl: string
  seller: RankingItemSeller
  review: RankingItemReview
}
