import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api, { errMsg } from "../api";

// ----- Thunks -----
export const login = createAsyncThunk("user/login", async (data, { rejectWithValue }) => {
  try { return (await api.post("/user/login", data)).data; } catch (e) { return rejectWithValue(errMsg(e)); }
});
export const register = createAsyncThunk("user/register", async (data, { rejectWithValue }) => {
  try { return (await api.post("/user/register", data)).data; } catch (e) { return rejectWithValue(errMsg(e)); }
});
export const fetchMe = createAsyncThunk("user/me", async (_, { rejectWithValue }) => {
  try { return (await api.get("/user/me")).data; } catch (e) { return rejectWithValue(errMsg(e)); }
});
export const fetchLibrary = createAsyncThunk("user/library", async () => (await api.get("/order/library")).data);
export const toggleWishlist = createAsyncThunk("user/wishlist", async (id, { rejectWithValue }) => {
  try { return (await api.post(`/user/wishlist/${id}`)).data; } catch (e) { return rejectWithValue(errMsg(e)); }
});

const userSlice = createSlice({
  name: "user",
  initialState: { user: null, token: localStorage.getItem("token"), library: [], loading: false, ready: !localStorage.getItem("token") },
  reducers: {
    logout: (s) => { s.user = null; s.token = null; s.library = []; localStorage.removeItem("token"); },
  },
  extraReducers: (b) => {
    const authOk = (s, a) => { s.user = a.payload.user; s.token = a.payload.token; s.loading = false; s.ready = true; localStorage.setItem("token", a.payload.token); };
    b.addCase(login.pending, (s) => { s.loading = true; })
      .addCase(login.fulfilled, authOk)
      .addCase(login.rejected, (s) => { s.loading = false; })
      .addCase(register.pending, (s) => { s.loading = true; })
      .addCase(register.fulfilled, authOk)
      .addCase(register.rejected, (s) => { s.loading = false; })
      .addCase(fetchMe.fulfilled, (s, a) => { s.user = a.payload.user; s.ready = true; })
      .addCase(fetchMe.rejected, (s) => { s.user = null; s.token = null; s.ready = true; localStorage.removeItem("token"); })
      .addCase(fetchLibrary.fulfilled, (s, a) => { s.library = a.payload.library; })
      .addCase(toggleWishlist.fulfilled, (s, a) => { if (s.user) s.user.wishlist = a.payload.wishlist; });
  },
});
export const { logout } = userSlice.actions;
export default userSlice.reducer;
