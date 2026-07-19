import { CapacitorHttp } from '@capacitor/core'
import type { RankingItem } from '@/types/ranking'

const YAHOO_RANKING_URL = 'https://shopping.yahooapis.jp/ShoppingWebService/V1/highRatingTrendRanking'
const APP_ID_MISSING_ERROR_NAME = 'YahooAppIdMissingError'
const YAHOO_RANKING_ERROR_NAME = 'YahooRankingApiError'
const YAHOO_RANKING_WEB_FETCH_ERROR_NAME = 'YahooRankingApiWebFetchError'

interface YahooRankingResponse {
  high_rating_trend_ranking?: {
    meta?: YahooRankingMeta
    ranking_data?: YahooRankingData[]
  }
}

interface YahooRankingMeta {
  total_results_available?: number
  total_results_returned?: number
  last_modified?: string
}

interface YahooRankingData {
  rank?: number | string
  item_information?: YahooItemInformation
  image?: YahooRankingImage
  seller?: YahooSeller
  review?: YahooReview
}

interface YahooItemInformation {
  code?: string
  name?: string
  bargain_price?: number | string | null
  regular_price?: number | string | null
  image?: {
    medium?: string
    small?: string
  }
  url?: string
}

interface YahooRankingImage {
  medium?: string
  small?: string
}

interface YahooSeller {
  id?: string
  name?: string
  url?: string
}

interface YahooReview {
  rate?: number | string | null
  count?: number | string | null
  url?: string
}

export interface YahooRankingRequestOptions {
  offset?: number
  limit?: number
  query?: string
  genreCategoryId?: string
  priceFrom?: number | null
  priceTo?: number | null
}

export interface YahooRankingResult {
  items: RankingItem[]
  totalResultsAvailable: number
  totalResultsReturned: number
}

function parsePrice(value: number | string | null | undefined): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value)

    if (Number.isFinite(parsed)) {
      return parsed
    }
  }

  return null
}

function parseText(value: string | undefined): string {
  return value?.trim() ?? ''
}

function getPrice(
  bargainPrice: number | string | null | undefined,
  regularPrice: number | string | null | undefined
): number | null {
  const parsedBargainPrice = parsePrice(bargainPrice)

  if (parsedBargainPrice !== null) {
    return parsedBargainPrice
  }

  return parsePrice(regularPrice)
}

function toRank(value: number | string | undefined, fallbackRank: number): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value)

    if (Number.isFinite(parsed)) {
      return parsed
    }
  }

  return fallbackRank
}

function normalizeRankingData(item: YahooRankingData, index: number): RankingItem {
  const information = item.item_information
  const rank = toRank(item.rank, index + 1)
  const imageUrl =
    item.image?.medium?.trim() ||
    item.image?.small?.trim() ||
    information?.image?.medium?.trim() ||
    information?.image?.small?.trim() ||
    ''

  return {
    id: parseText(information?.code) || `ranking-${rank}`,
    rank,
    title: parseText(information?.name) || '商品名なし',
    price: getPrice(information?.bargain_price, information?.regular_price),
    imageUrl,
    productUrl: parseText(information?.url),
    seller: {
      id: parseText(item.seller?.id),
      name: parseText(item.seller?.name) || '店舗情報なし',
      url: parseText(item.seller?.url),
    },
    review: {
      rate: parsePrice(item.review?.rate),
      count: parsePrice(item.review?.count),
      url: parseText(item.review?.url),
    },
  }
}

function createAppIdMissingError(): Error {
  const error = new Error('VITE_YAHOO_APP_ID is not configured')
  error.name = APP_ID_MISSING_ERROR_NAME
  return error
}

function createRankingApiError(message: string, status?: number, responseData?: unknown): Error {
  const error = new Error(message)
  error.name = YAHOO_RANKING_ERROR_NAME

  if (typeof status === 'number') {
    ;(error as Error & { status?: number }).status = status
  }

  if (responseData !== undefined) {
    ;(error as Error & { responseData?: unknown }).responseData = responseData
  }

  return error
}

function createWebFetchError(cause: unknown): Error {
  const error = new Error('Yahoo! Shopping API request failed in web runtime')
  error.name = YAHOO_RANKING_WEB_FETCH_ERROR_NAME
  ;(error as Error & { cause?: unknown }).cause = cause
  return error
}

function parseResponseData(data: unknown): YahooRankingResponse {
  if (typeof data === 'string') {
    return JSON.parse(data) as YahooRankingResponse
  }

  if (typeof data === 'object' && data !== null) {
    return data as YahooRankingResponse
  }

  return {}
}

function buildRequestParams(appId: string, options: YahooRankingRequestOptions): Record<string, string> {
  const params: Record<string, string> = {
    appid: appId,
    offset: String(options.offset ?? 1),
    limit: String(options.limit ?? 20),
  }

  const query = options.query?.trim() ?? ''
  if (query.length > 0) {
    params.query = query
  }

  const genreCategoryId = options.genreCategoryId?.trim() ?? ''
  if (genreCategoryId.length > 0) {
    params.genre_category_id = genreCategoryId
  }

  if (typeof options.priceFrom === 'number' && Number.isFinite(options.priceFrom)) {
    params.price_from = String(options.priceFrom)
  }

  if (typeof options.priceTo === 'number' && Number.isFinite(options.priceTo)) {
    params.price_to = String(options.priceTo)
  }

  return params
}

export async function fetchYahooRanking(
  options: YahooRankingRequestOptions = {}
): Promise<YahooRankingResult> {
  const appId = import.meta.env.VITE_YAHOO_APP_ID?.trim() ?? ''

  if (appId.length === 0) {
    throw createAppIdMissingError()
  }

  const offset = options.offset ?? 1
  const limit = options.limit ?? 20
  const params = buildRequestParams(appId, {
    ...options,
    offset,
    limit,
  })

  const requestConfig = {
    url: YAHOO_RANKING_URL,
    params,
  }

  let response

  try {
    response = await CapacitorHttp.get(requestConfig)
  } catch (cause) {
    console.error('[yahooShoppingApi] request failed', {
      url: YAHOO_RANKING_URL,
      params,
      platform: 'web',
      hint: 'CapacitorHttp on web uses browser fetch. A Failed to fetch error usually means CORS or network blocking.',
      cause,
    })
    throw createWebFetchError(cause)
  }

  if (response.status < 200 || response.status >= 300) {
    console.error('[yahooShoppingApi] non-2xx response', {
      url: YAHOO_RANKING_URL,
      status: response.status,
      data: response.data,
    })
    throw new Error(`Yahoo! Shopping API returned ${response.status}`)
  }

  let body: YahooRankingResponse

  try {
    body = parseResponseData(response.data)
  } catch (cause) {
    console.error('[yahooShoppingApi] response parse failed', {
      url: YAHOO_RANKING_URL,
      status: response.status,
      data: response.data,
      cause,
    })
    throw createRankingApiError('Yahoo! Shopping API response parse failed', response.status, response.data)
  }

  const rankingData = body.high_rating_trend_ranking?.ranking_data
  const meta = body.high_rating_trend_ranking?.meta

  if (!Array.isArray(rankingData)) {
    console.warn('[yahooShoppingApi] ranking_data missing or not an array', {
      url: YAHOO_RANKING_URL,
      status: response.status,
      body,
    })
    return {
      items: [],
      totalResultsAvailable: meta?.total_results_available ?? 0,
      totalResultsReturned: meta?.total_results_returned ?? 0,
    }
  }

  return {
    items: rankingData.map((item, index) => normalizeRankingData(item, index)),
    totalResultsAvailable: meta?.total_results_available ?? rankingData.length,
    totalResultsReturned: meta?.total_results_returned ?? rankingData.length,
  }
}
