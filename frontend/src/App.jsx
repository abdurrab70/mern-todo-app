import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { bootstrap } from "./features/auth/authSlice";

import AuthPage from "./pages/AuthPage";
import ForgotPage from "./pages/ForgotPage";
import GuidePage from "./pages/GuidePage";
import DashboardPage from "./pages/DashboardPage";
import AccountPage from "./pages/AccountPage";

import ErrorBoundary from "./components/common/ErrorBoundary";
import { Spinner } from "./components/common/Controls";

// Protected Route
function Protected({ children }) {
  const user = useSelector((s) => s.auth.user);
  const location = useLocation();

  return user ? (
    children
  ) : (
    <Navigate to="/login" state={{ from: location.pathname }} replace />
  );
}

// Application Routes
function AppRoutes() {
  const dispatch = useDispatch();
  const initialized = useSelector((s) => s.auth.initialized);

  useEffect(() => {
    dispatch(bootstrap());
  }, [dispatch]);

  if (!initialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#494949] text-violet-400">
        <Spinner />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/forgot-password" element={<ForgotPage />} />

      <Route
        path="/guide"
        element={
          <Protected>
            <GuidePage />
          </Protected>
        }
      />

      <Route
        path="/"
        element={
          <Protected>
            <DashboardPage />
          </Protected>
        }
      />

      <Route
        path="/account"
        element={
          <Protected>
            <AccountPage />
          </Protected>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// Application Root
export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <div className="min-h-screen bg-[#4b4b4b] text-[#e6edf3] antialiased">
          <AppRoutes />

          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: "#161b22",
                color: "#e6edf3",
                border: "1px solid #30363d",
                borderRadius: "10px",
                padding: "12px 16px",
                fontSize: "13px",
                boxShadow: "0 8px 24px rgba(0, 0, 0, 0.2)",
              },
              success: {
                iconTheme: {
                  primary: "#3fb950",
                  secondary: "#161b22",
                },
              },
              error: {
                iconTheme: {
                  primary: "#f85149",
                  secondary: "#161b22",
                },
              },
            }}
          />
        </div>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
