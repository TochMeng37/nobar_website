// admin/theme-preview-store.ts
import { create } from "zustand"

export const useThemePreview = create<{
  theme: any | null
  setTheme: (t: any) => void
  clear: () => void
}>((set) => ({
  theme: null,
  setTheme: (theme) => set({ theme }),
  clear: () => set({ theme: null }),
}))
