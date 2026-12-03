import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../api";

export const getproducts = createAsyncThunk("product/list", async (params = {}) => (await api.get("/product", { params })).data);
export const getcategories = createAsyncThunk("product/categories", async () => (await api.get("/product/categories")).data);

const productSlice = createSlice({
  name: "product",
  initialState: { products: [], total: 0, pages: 1, categories: [], loading: true, error: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(getproducts.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(getproducts.fulfilled, (s, a) => { s.products = a.payload.products; s.total = a.payload.total; s.pages = a.payload.pages; s.loading = false; })
      .addCase(getproducts.rejected, (s) => { s.loading = false; s.error = "Impossible de charger le catalogue. Le serveur est-il lancé ?"; })
      .addCase(getcategories.fulfilled, (s, a) => { s.categories = a.payload.categories; });
  },
});
export default productSlice.reducer;
