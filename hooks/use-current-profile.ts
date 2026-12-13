import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../services/api-client';
import {
  BlockedProfilesPage,
  FollowsPage,
  MutedProfilesPage,
  PaginationParams,
  Profile,
  ProfileWithCounts,
  UpdateProfileRequest,
} from '../services/api-types';

// Queries
export const useGetCurrentProfile = () => {
  return useQuery({
    queryKey: ['profile', 'current'],
    queryFn: async () => {
      const response = await apiClient.get<ProfileWithCounts>('/me/profile/');
      return response.data;
    },
  });
};

export const useGetCurrentProfileFollowers = (params?: PaginationParams) => {
  return useQuery({
    queryKey: ['profile', 'current', 'followers', params],
    queryFn: async () => {
      const response = await apiClient.get<FollowsPage>('/me/profile/followers', { params });
      return response.data;
    },
  });
};

export const useGetCurrentProfileFollowing = (params?: PaginationParams) => {
  return useQuery({
    queryKey: ['profile', 'current', 'following', params],
    queryFn: async () => {
      const response = await apiClient.get<FollowsPage>('/me/profile/following', { params });
      return response.data;
    },
  });
};

export const useGetCurrentProfileBlocks = (params?: PaginationParams) => {
  return useQuery({
    queryKey: ['profile', 'current', 'blocks', params],
    queryFn: async () => {
      const response = await apiClient.get<BlockedProfilesPage>('/me/profile/blocks', { params });
      return response.data;
    },
  });
};

export const useGetCurrentProfileMutes = (params?: PaginationParams) => {
  return useQuery({
    queryKey: ['profile', 'current', 'mutes', params],
    queryFn: async () => {
      const response = await apiClient.get<MutedProfilesPage>('/me/profile/mutes', { params });
      return response.data;
    },
  });
};

// Mutations
export const useUpdateCurrentProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateProfileRequest) => {
      const response = await apiClient.patch<Profile>('/me/profile/', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', 'current'] });
    },
  });
};

export const useUploadCurrentProfileAvatar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: Blob | File | { uri: string; name?: string; type?: string }) => {
      const formData = new FormData();
      formData.append('avatar', file as unknown as Blob);
      const response = await apiClient.post<Profile>('/me/profile/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', 'current'] });
    },
  });
};

export const useDeleteCurrentProfileAvatar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await apiClient.delete('/me/profile/avatar');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', 'current'] });
    },
  });
};

export const useUploadCurrentProfileHeader = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: Blob | File | { uri: string; name?: string; type?: string }) => {
      const formData = new FormData();
      formData.append('header', file as unknown as Blob);
      const response = await apiClient.post<Profile>('/me/profile/header', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', 'current'] });
    },
  });
};

export const useDeleteCurrentProfileHeader = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await apiClient.delete('/me/profile/header');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', 'current'] });
    },
  });
};
