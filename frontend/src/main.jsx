import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "./app/store";
import App from "./App";
import "./index.css";
import { api } from "./services/api";
import { forceSignedOut } from "./features/auth/authSlice";
import { resetTodos } from "./features/todos/todoSlice";
document.documentElement.classList.add("dark");
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      !["/auth/login", "/auth/me"].includes(error.config?.url)
    ) {
      store.dispatch(forceSignedOut());
      store.dispatch(resetTodos());
    }
    return Promise.reject(error);
  },
);
createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <App />
  </Provider>,
);
