import { create } from 'zustand'
import type { ArticleMeta, CachedArticle } from '../../shared/contract'

export type { ArticleMeta, CachedArticle }

interface ArticlesState {
  articles: ArticleMeta[]
  currentArticle: CachedArticle | null
  isLoading: boolean
  total: number
  fetchArticles: (page?: number, limit?: number) => Promise<void>
  fetchArticle: (cid: string) => Promise<void>
  searchArticles: (query?: string, tag?: string) => Promise<void>
}

export const useArticlesStore = create<ArticlesState>((set) => ({
  articles: [],
  currentArticle: null,
  isLoading: false,
  total: 0,

  fetchArticles: async (page = 1, limit = 20) => {
    set({ isLoading: true })
    try {
      const res = await fetch(`/api/articles?page=${page}&limit=${limit}`)
      const data = await res.json()
      set({
        articles: data.articles || [],
        total: data.total || 0,
        isLoading: false,
      })
    } catch {
      set({ isLoading: false })
    }
  },

  fetchArticle: async (cid: string) => {
    set({ isLoading: true, currentArticle: null })
    try {
      const res = await fetch(`/api/articles/${cid}`)
      if (!res.ok) throw new Error('Article not found')
      const data = await res.json()
      set({ currentArticle: data, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  searchArticles: async (query?: string, tag?: string) => {
    set({ isLoading: true })
    try {
      const params = new URLSearchParams()
      if (query) params.set('q', query)
      if (tag) params.set('tag', tag)
      const res = await fetch(`/api/articles/search?${params.toString()}`)
      const data = await res.json()
      set({
        articles: data.articles || [],
        isLoading: false,
      })
    } catch {
      set({ isLoading: false })
    }
  },
}))
