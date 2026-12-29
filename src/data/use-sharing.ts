import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { repository } from './repository';

const sharesKey = ['shares'];

export function useShares() {
  return useQuery({ queryKey: sharesKey, queryFn: repository.getShares });
}

/** Clinics the patient is not sharing with right now. */
export function useAvailableClinics() {
  const shares = useShares();
  const clinics = useQuery({ queryKey: ['clinics'], queryFn: repository.getClinics });
  // A pre-visit package is not ongoing sharing, so it doesn't stop a new share with that clinic.
  const sharedWith = new Set(shares.data?.filter((s) => s.status === 'active' && !s.isPackage).map((s) => s.clinic.id));
  return {
    data: shares.data && clinics.data?.filter((clinic) => !sharedWith.has(clinic.id)),
    isError: shares.isError || clinics.isError,
    error: shares.error ?? clinics.error,
    refetch: () => Promise.all([shares.refetch(), clinics.refetch()]),
  };
}

export function useCreateShare() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: repository.createShare,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sharesKey }),
  });
}

export function useCreatePackage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: repository.createPackage,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sharesKey }),
  });
}

export function useRevokeShare() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: repository.revokeShare,
    // Also after an error: the list then shows whether the clinic still has access.
    onSettled: () => queryClient.invalidateQueries({ queryKey: sharesKey }),
  });
}
