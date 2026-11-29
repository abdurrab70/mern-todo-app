import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api, errorMessage } from "../../services/api";
const call = (name, fn) =>
  createAsyncThunk(`auth/${name}`, async (arg, { rejectWithValue }) => {
    try {
      return (await fn(arg)).data;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  });
export const bootstrap = call("bootstrap", () => api.get("/auth/me"));
export const login = call("login", (data) => api.post("/auth/login", data));
export const register = call("register", (data) =>
  api.post("/auth/register", data),
);
export const logout = call("logout", () => api.post("/auth/logout"));
export const changePassword = call("changePassword", (data) =>
  api.patch("/auth/change-password", data),
);
export const forgotPassword = call("forgotPassword", (username) =>
  api.post("/auth/forgot-password", { username }),
);
export const resetPassword = call("resetPassword", (data) =>
  api.post("/auth/reset-password", data),
);
export const generateRecoveryCode = call(
  "generateRecoveryCode",
  (currentPassword) => api.post("/auth/recovery-code", { currentPassword }),
);
const slice = createSlice({
  name: "auth",
  initialState: { user: null, initialized: false, loading: false, error: null },
  reducers: {
    todoAuthError: (state) => {
      state.error = null;
    },
    forceSignedOut: (state) => {
      state.user = null;
    },
    finishRegistration: (state, action) => {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(bootstrap.fulfilled, (s, a) => {
      s.user = a.payload.user;
      s.initialized = true;
    });
    builder.addCase(bootstrap.rejected, (s) => {
      s.user = null;
      s.initialized = true;
    });
    builder.addCase(login.pending, (s) => {
      s.loading = true;
      s.error = null;
    });
    builder.addCase(login.fulfilled, (s, a) => {
      s.loading = false;
      s.user = a.payload.user;
    });
    builder.addCase(login.rejected, (s, a) => {
      s.loading = false;
      s.error = a.payload || "Something went wrong.";
    });
    // Registration response includes a one-time recovery code; do not retain it in Redux state.
    builder.addCase(register.pending, (s) => {
      s.loading = true;
      s.error = null;
    });
    builder.addCase(register.fulfilled, (s) => {
      s.loading = false;
    });
    builder.addCase(register.rejected, (s, a) => {
      s.loading = false;
      s.error = a.payload || "Something went wrong.";
    });
    builder.addCase(logout.fulfilled, (s) => {
      s.user = null;
    });
  },
});
export const { todoAuthError, forceSignedOut, finishRegistration } =
  slice.actions;
export default slice.reducer;
