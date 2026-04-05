import { create } from 'zustand';

export const useAppStore = create((set) => ({
  user: null, // Lưu thông tin user từ Firebase
  isDarkMode: false, // Trạng thái giao diện
    
  // Các action cập nhật state
  setUser: (userData) => set({ user: userData }),
  logout: () => set({ user: null }),
  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
}));