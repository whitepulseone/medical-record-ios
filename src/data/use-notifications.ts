import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { repository } from './repository';

const notificationsKey = ['notifications'];

export function useNotifications() {
  return useQuery({ queryKey: notificationsKey, queryFn: repository.getNotifications });
}

export function useMarkNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: repository.markNotificationsRead,
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationsKey }),
  });
}
