import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../services/api-client';
import {
  CreatePostRequest,
  DeletedResponse,
  FindPostsParams,
  LikesPage,
  PaginationParams,
  Post,
  PostDetailed,
  PostsPage,
  RepostsPage,
} from '../services/api-types';

// Queries
export const useFindPosts = (params?: FindPostsParams) => {
  return useInfiniteQuery({
    queryKey: ['posts', 'list', params],
    queryFn: async ({ pageParam }) => {
      const response = await apiClient.get<PostsPage>('/posts/', {
        params: { ...params, cursor: pageParam },
      });
      return response.data;
    },
    initialPageParam: params?.cursor,
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.nextCursor : undefined),
  });
};

export const useGetProfilePosts = (username: string) => {
  return useInfiniteQuery({
    queryKey: ['posts', 'profile', username],
    queryFn: async ({ pageParam }) => {
      const response = await apiClient.get<PostsPage>('/posts/', {
        params: { from: username, cursor: pageParam },
      });
      return response.data;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.nextCursor : undefined),
    enabled: !!username,
  });
};

export const useGetPostById = (id: string) => {
  return useQuery({
    queryKey: ['post', id],
    queryFn: async () => {
      const response = await apiClient.get<PostDetailed>(`/posts/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useGetPostLikes = (id: string, params?: PaginationParams) => {
  return useQuery({
    queryKey: ['post', id, 'likes', params],
    queryFn: async () => {
      const response = await apiClient.get<LikesPage>(`/posts/${id}/likes`, { params });
      return response.data;
    },
    enabled: !!id,
  });
};

export const useGetPostReposts = (id: string, params?: PaginationParams) => {
  return useQuery({
    queryKey: ['post', id, 'reposts', params],
    queryFn: async () => {
      const response = await apiClient.get<RepostsPage>(`/posts/${id}/reposts`, { params });
      return response.data;
    },
    enabled: !!id,
  });
};

export const useGetPostReplies = (
  id: string,
  params?: Omit<FindPostsParams, 'cursor' | 'repliedPostId'>
) => {
  return useInfiniteQuery({
    queryKey: ['post', id, 'replies', params],
    queryFn: async ({ pageParam }) => {
      const response = await apiClient.get<PostsPage>('/posts/', {
        params: { ...params, repliedPostId: id, cursor: pageParam },
      });
      return response.data;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.nextCursor : undefined),
    enabled: !!id,
  });
};

export const useGetPostQuotes = (id: string, params?: Omit<PaginationParams, 'cursor'>) => {
  return useInfiniteQuery({
    queryKey: ['post', id, 'quotes', params],
    queryFn: async ({ pageParam }) => {
      const response = await apiClient.get<PostsPage>(`/posts/${id}/quotes`, {
        params: { ...params, cursor: pageParam },
      });
      return response.data;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.nextCursor : undefined),
    enabled: !!id,
  });
};

// Mutations
export const useCreatePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreatePostRequest) => {
      const response = await apiClient.post<Post>('/posts/', data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['feeds'] });
      if (variables.repliedPostId) {
        queryClient.invalidateQueries({
          queryKey: ['post', variables.repliedPostId, 'replies'],
        });
      }
    },
  });
};

export const useDeletePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      const response = await apiClient.delete<DeletedResponse>(`/posts/${postId}/`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['feeds'] });
      queryClient.invalidateQueries({ queryKey: ['post'] });
    },
  });
};

export const useLikePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      await apiClient.post(`/posts/${postId}/likes`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['feeds'] });
    },
  });
};

export const useUnlikePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      await apiClient.delete(`/posts/${postId}/likes`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['feeds'] });
    },
  });
};

export const useRepostPost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      await apiClient.post(`/posts/${postId}/reposts`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['feeds'] });
    },
  });
};

export const useUnrepostPost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      await apiClient.delete(`/posts/${postId}/reposts`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['feeds'] });
    },
  });
};
