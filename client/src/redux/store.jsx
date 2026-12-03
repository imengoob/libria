import { configureStore } from "@reduxjs/toolkit";
import userSlice from "./userSlice";
import productSlice from "./productSlice";
import cartSlice from "./cartSlice";
import uiSlice from "./uiSlice";

export const store = configureStore({
  reducer: { user: userSlice, product: productSlice, cart: cartSlice, ui: uiSlice },
});

// Sauvegarde du panier et du thème dans le navigateur
store.subscribe(() => {
  const { cart, ui } = store.getState();
  try { localStorage.setItem("cart", JSON.stringify(cart.items)); localStorage.setItem("theme", ui.theme); } catch { /* ignore */ }
});
