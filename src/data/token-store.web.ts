/** A browser has no safe place for tokens, so they are only kept in memory, and reloading the page signs out. */
export const tokenStore = {
  load: async (): Promise<string | null> => null,
  save: async (_token: string) => {},
  clear: async () => {},
};
