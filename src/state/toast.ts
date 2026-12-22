import { create } from 'zustand';

interface ToastState {
  message: string | null;
  /** Goes up with every toast, so showing the same message twice restarts its timer. */
  id: number;
}

export const useToast = create<ToastState>()(() => ({ message: null, id: 0 }));

/** Show a short confirmation at the bottom of the screen. Don't use it for errors people must act on. */
export function showToast(message: string) {
  useToast.setState((s) => ({ message, id: s.id + 1 }));
}

export function hideToast() {
  useToast.setState({ message: null });
}
