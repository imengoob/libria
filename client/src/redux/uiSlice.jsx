import { createSlice, nanoid } from "@reduxjs/toolkit";

const saved = (() => { try { return localStorage.getItem("theme"); } catch { return null; } })();

const uiSlice = createSlice({
  name: "ui",
  initialState: { toasts: [], theme: saved || "dark" },
  reducers: {
    notify: {
      reducer: (s, a) => { s.toasts.push(a.payload); },
      prepare: (text, type = "success") => ({ payload: { id: nanoid(), text, type } }),
    },
    removeToast: (s, a) => { s.toasts = s.toasts.filter((t) => t.id !== a.payload); },
    toggleTheme: (s) => { s.theme = s.theme === "dark" ? "light" : "dark"; },
  },
});
export const { notify, removeToast, toggleTheme } = uiSlice.actions;
export default uiSlice.reducer;
