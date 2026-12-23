import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../services/api-client';
import {
  FindProfilesParams,
  FollowsPage,
  PaginationParams,
  ProfileDetails,
  ProfilesPage,
} from '../services/api-types';

// Queries
export const useFindProfiles = (params?: FindProfilesParams) => {
  return useQuery({
    queryKey: ['profiles', 'search', params],
    queryFn: async () => {
      const response = await apiClient.get<ProfilesPage>('/profiles', { params });
      return response.data;
    },
    enabled: !!(params?.search?.trim() || params?.query?.trim()),
  });
};

export const useGetProfileById = (id: string) => {
  return useQuery({
    queryKey: ['profile', id],
    queryFn: async () => {
      const response = await apiClient.get<ProfileDetails>(`/profiles/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useGetProfileByUsername = (username: string) => {
  return useQuery({
    queryKey: ['profile', 'username', username],
    queryFn: async () => {
      const response = await apiClient.get<ProfileDetails>(
        `/profiles/username/${encodeURIComponent(username)}`
      );
      return response.data;
    },
    enabled: !!username,
  });
};

export const useGetProfileFollowers = (
  id: string,
  params?: Omit<PaginationParams, 'cursor'>
) => {
  return useInfiniteQuery({
    queryKey: ['profile', id, 'followers', params],
    queryFn: async ({ pageParam }) => {
      const response = await apiClient.get<FollowsPage>(`/profiles/${id}/followers`, {
        params: { ...params, cursor: pageParam },
      });
      return response.data;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.nextCursor : undefined),
    enabled: !!id,
  });
};

export const useGetProfileFollowing = (
  id: string,
  params?: Omit<PaginationParams, 'cursor'>
) => {
  return useInfiniteQuery({
    queryKey: ['profile', id, 'following', params],
    queryFn: async ({ pageParam }) => {
      const response = await apiClient.get<FollowsPage>(`/profiles/${id}/following`, {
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
export const useFollowProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profileId: string) => {
      await apiClient.post(`/profiles/${profileId}/follow`, {});
    },
    onSuccess: (_, profileId) => {
      queryClient.invalidateQueries({ queryKey: ['profile', profileId] });
      queryClient.invalidateQueries({ queryKey: ['profile', 'current'] });
      queryClient.invalidateQueries({ queryKey: ['profile', 'current', 'following'] });
    },
  });
};

export const useUnfollowProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profileId: string) => {
      await apiClient.delete(`/profiles/${profileId}/follow`);
    },
    onSuccess: (_, profileId) => {
      queryClient.invalidateQueries({ queryKey: ['profile', profileId] });
      queryClient.invalidateQueries({ queryKey: ['profile', 'current'] });
      queryClient.invalidateQueries({ queryKey: ['profile', 'current', 'following'] });
    },
  });
};

export const useBlockProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profileId: string) => {
      await apiClient.post(`/profiles/${profileId}/block`, {});
    },
    onSuccess: (_, profileId) => {
      queryClient.invalidateQueries({ queryKey: ['profile', profileId] });
      queryClient.invalidateQueries({ queryKey: ['profile', 'current', 'blocks'] });
    },
  });
};

export const useUnblockProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profileId: string) => {
      await apiClient.delete(`/profiles/${profileId}/block`);
    },
    onSuccess: (_, profileId) => {
      queryClient.invalidateQueries({ queryKey: ['profile', profileId] });
      queryClient.invalidateQueries({ queryKey: ['profile', 'current', 'blocks'] });
    },
  });
};

export const useMuteProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profileId: string) => {
      await apiClient.post(`/profiles/${profileId}/mute`, {});
    },
    onSuccess: (_, profileId) => {
      queryClient.invalidateQueries({ queryKey: ['profile', profileId] });
      queryClient.invalidateQueries({ queryKey: ['profile', 'current', 'mutes'] });
    },
  });
};

export const useUnmuteProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profileId: string) => {
      await apiClient.delete(`/profiles/${profileId}/mute`);
    },
    onSuccess: (_, profileId) => {
      queryClient.invalidateQueries({ queryKey: ['profile', profileId] });
      queryClient.invalidateQueries({ queryKey: ['profile', 'current', 'mutes'] });
    },
  });
};
