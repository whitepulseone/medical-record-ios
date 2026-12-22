import { router } from 'expo-router';

/** Opens a record on top of the current tab, Overview or Timeline. */
export function openRecord({ id }: { id: string }) {
  router.push({ pathname: '/record/[id]', params: { id } });
}
