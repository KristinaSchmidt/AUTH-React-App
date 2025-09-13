import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { jwtDecode } from "jwt-decode";

const API_URL = "http://localhost:5000/api/auth";


export const register = createAsyncThunk(
  "auth/register",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axios.post(`${API_URL}/register`, payload);
      return data;
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "Register failed";
      return rejectWithValue(msg);
    }
  }
);


export const loginLocal = createAsyncThunk(
  "auth/loginLocal",
  async ({ email }, { rejectWithValue }) => {
    try {
      const exp = Math.floor(Date.now() / 1000) + 60 * 60; // +1h
      const fakeToken =
        btoa(JSON.stringify({ alg: "none", typ: "JWT" })) + "." +
        btoa(JSON.stringify({ email, exp })) + "." +
        "signature";
      return { token: fakeToken, user: { email } };
    } catch {
      return rejectWithValue("Login failed");
    }
  }
);


const saveToken = (t) => t && localStorage.setItem("token", t);
const removeToken = () => localStorage.removeItem("token");
const getToken = () => localStorage.getItem("token");

const isTokenExpired = (token) => {
  try {
    const { exp } = jwtDecode(token);
    const now = Math.floor(Date.now() / 1000);
    return !exp || exp <= now;
  } catch {
    return true;
  }
};


const initialState = {
  user: null,
  token: getToken(),
  status: "idle",
  error: null,
  registerStatus: "idle",
  registerError: null,
};

const slice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.status = "idle";
      state.error = null;
      removeToken();
    },
    resetStateStatus(state) {
      state.status = "idle";
      state.error = null;
      state.registerStatus = "idle";
      state.registerError = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(register.pending, (s) => {
      s.registerStatus = "loading";
      s.registerError = null;
    });
    b.addCase(register.fulfilled, (s) => {
      s.registerStatus = "succeeded";
    });
    b.addCase(register.rejected, (s, a) => {
      s.registerStatus = "failed";
      s.registerError = a.payload || "Register failed";
    });


    b.addCase(loginLocal.pending, (s) => {
      s.status = "loading";
      s.error = null;
    });
    b.addCase(loginLocal.fulfilled, (s, a) => {
      s.status = "succeeded";
      s.token = a.payload.token;
      s.user = a.payload.user || null;
      saveToken(a.payload.token);
    });
    b.addCase(loginLocal.rejected, (s, a) => {
      s.status = "failed";
      s.error = a.payload || "Login failed";
    });
  },
});

export const { logout, resetStateStatus } = slice.actions;
export default slice.reducer;


export const checkTokenExpirationMiddleware = (store) => (next) => (action) => {
  const result = next(action);
  const token = store.getState().auth.token;
  if (token && isTokenExpired(token)) {
    store.dispatch(logout());
  }
  return result;
};