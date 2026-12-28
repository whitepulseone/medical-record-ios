import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/state/session';

import { repository } from './repository';

const accountKey = ['account'];

/** The signed-in person's account. It is only loaded again after something in it changed. */
export function useAccount() {
  const signedIn = useSession((s) => s.signedIn);
  return useQuery({ queryKey: accountKey, queryFn: repository.getAccount, staleTime: Infinity, enabled: signedIn });
}

/** Runs one step of setting up the account. `useAccount` has the new state by the time it succeeds. */
export function useAccountStep<T>(step: (input: T) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: step,
    // Also after an error: the step may already have been done, for example on the website.
    onSettled: () => queryClient.invalidateQueries({ queryKey: accountKey }),
  });
}
