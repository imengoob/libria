import { createSlice } from "@reduxjs/toolkit";

const load = () => { try { return JSON.parse(localStorage.getItem("cart")) || []; } catch { return []; } };

// Livres numériques : une seule licence par livre (pas de quantité)
const cartSlice = createSlice({
  name: "cart",
  initialState: { items: load() },
  reducers: {
    addToCart: (s, a) => { if (!s.items.find((i) => i._id === a.payload._id)) s.items.push(a.payload); },
    removeFromCart: (s, a) => { s.items = s.items.filter((i) => i._id !== a.payload); },
    clearCart: (s) => { s.items = []; },
  },
});
export const { addToCart, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
