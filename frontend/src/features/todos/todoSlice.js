import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api, errorMessage } from "../../services/api";
export const fetchTodos = createAsyncThunk(
  "todos/fetch",
  async (_, { getState, rejectWithValue }) => {
    try {
      const { search, priority, status, sort, page } = getState().todos.filters;
      return (
        await api.get("/todos", {
          params: { search, priority, status, sort, page, limit: 10 },
        })
      ).data;
    } catch (e) {
      return rejectWithValue(errorMessage(e));
    }
  },
);
export const fetchStats = createAsyncThunk(
  "todos/stats",
  async (_, { rejectWithValue }) => {
    try {
      return (await api.get("/dashboard/stats")).data;
    } catch (e) {
      return rejectWithValue(errorMessage(e));
    }
  },
);
const write = (name, fn) =>
  createAsyncThunk(`todos/${name}`, async (arg, { rejectWithValue }) => {
    try {
      return (await fn(arg)).data;
    } catch (e) {
      return rejectWithValue(errorMessage(e));
    }
  });
export const createTodo = write("create", (data) => api.post("/todos", data));
export const updateTodo = write("update", ({ id, data }) =>
  api.patch(`/todos/${id}`, data),
);
export const updateStatus = write("status", ({ id, value }) =>
  api.patch(`/todos/${id}/status`, { status: value }),
);
export const updatePriority = write("priority", ({ id, value }) =>
  api.patch(`/todos/${id}/priority`, { priority: value }),
);
export const deleteTodo = write("delete", (id) => api.delete(`/todos/${id}`));
const initial = () => ({
  items: [],
  total: 0,
  pages: 1,
  stats: null,
  statsError: null,
  statsRequest: null,
  loading: false,
  error: null,
  activeRequest: null,
  filters: { search: "", priority: "", status: "", sort: "newest", page: 1 },
});
const slice = createSlice({
  name: "todos",
  initialState: initial(),
  reducers: {
    setFilters: (s, a) => {
      const update = a.payload;
      Object.assign(s.filters, update);
      if (!Object.hasOwn(update, "page")) s.filters.page = 1;
    },
    todoFilters: (s) => {
      s.filters = {
        search: "",
        priority: "",
        status: "",
        sort: "newest",
        page: 1,
      };
    },
    resetTodos: () => initial(),
  },
  extraReducers: (b) => {
    b.addCase(fetchTodos.pending, (s, a) => {
      s.loading = true;
      s.error = null;
      s.activeRequest = a.meta.requestId;
    });
    b.addCase(fetchTodos.fulfilled, (s, a) => {
      if (s.activeRequest !== a.meta.requestId) return;
      s.loading = false;
      s.items = a.payload.items;
      s.total = a.payload.total;
      s.pages = a.payload.pages;
    });
    b.addCase(fetchTodos.rejected, (s, a) => {
      if (s.activeRequest !== a.meta.requestId) return;
      s.loading = false;
      s.error = a.payload || "Unable to load todos.";
    });
    b.addCase(fetchStats.pending, (s, a) => {
      s.statsRequest = a.meta.requestId;
    });
    b.addCase(fetchStats.fulfilled, (s, a) => {
      if (s.statsRequest !== a.meta.requestId) return;
      s.stats = a.payload;
      s.statsError = null;
    });
    b.addCase(fetchStats.rejected, (s, a) => {
      if (s.statsRequest !== a.meta.requestId) return;
      s.statsError = a.payload || "Unable to load statistics.";
    });
    for (const thunk of [updateTodo, updateStatus, updatePriority])
      b.addCase(thunk.fulfilled, (s, a) => {
        const todo = a.payload.todo;
        const i = s.items.findIndex((x) => x._id === todo._id);
        if (i !== -1) s.items[i] = todo;
      });
    b.addCase(deleteTodo.fulfilled, (s, a) => {
      s.items = s.items.filter((x) => x._id !== a.meta.arg);
    });
  },
});
export const { setFilters, todoFilters, resetTodos } = slice.actions;
export default slice.reducer;
