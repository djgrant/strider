import { useQuery } from '@tanstack/react-query'
import { getBlogPost, listPostSummaries } from './db'
import type { BlogPost, BlogPostSummary } from './types'

export function usePostSummariesQuery() {
  return useQuery<BlogPostSummary[]>({
    queryKey: ['posts', 'summaries'],
    queryFn: listPostSummaries,
  })
}

export function usePostQuery(postId: string) {
  return useQuery<BlogPost>({
    queryKey: ['posts', 'detail', postId],
    queryFn: () => getBlogPost(postId),
  })
}

export type { BlogPostSummary }

