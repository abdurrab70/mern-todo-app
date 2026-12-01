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
import OverviewPage from "./pages/OverviewPage";
import AdminPage from "./pages/AdminPage";
import DeveloperInfoPage from "./pages/DeveloperInfoPage";

import Footer from "./components/layout/Footer";
import ErrorBoundary from "./components/common/ErrorBoundary";
import { Spinner } from "./components/common/Controls";

function Protected({ children }) {
  const user = useSelector((s) => s.auth.user);
  const location = useLocation();

  return user ? (
    children
  ) : (
    <Navigate to="/login" state={{ from: location.pathname }} replace />
  );
}

function AppRoutes() {
  const dispatch = useDispatch();
  const initialized = useSelector((s) => s.auth.initialized);

  useEffect(() => {
    dispatch(bootstrap());
  }, [dispatch]);

  if (!initialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#22262e] text-[#B9C9CD]">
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
        path="/overview"
        element={
          <Protected>
            <OverviewPage />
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
        path="/admin"
        element={
          <Protected>
            <AdminPage />
          </Protected>
        }
      />

      <Route
        path="/about-developer"
        element={
          <Protected>
            <DeveloperInfoPage />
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

function AppLayout() {
  const user = useSelector((s) => s.auth.user);
  const initialized = useSelector((s) => s.auth.initialized);

  return (
    <div className="min-h-screen bg-[#22262e] text-[#d8dee9] antialiased">
      {/* Main page content */}
      <main className={user && initialized ? "pb-16" : ""}>
        <AppRoutes />
      </main>

      {/* Fixed footer - authenticated users only */}
      {initialized && user && (
        <footer className="fixed bottom-0 left-0 z-40 w-full border-t border-white/[0.06] bg-[#1F232B] px-4 py-4">
          <Footer />
        </footer>
      )}

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: "#323845",
            color: "#d8dee9",
            border: "1px solid rgba(216,222,233,.12)",
            borderRadius: "12px",
            padding: "12px 16px",
            fontSize: "13px",
            boxShadow: "0 12px 32px rgba(0,0,0,.18)",
          },
          success: {
            iconTheme: {
              primary: "#7ccba2",
              secondary: "#323845",
            },
          },
          error: {
            iconTheme: {
              primary: "#f08b91",
              secondary: "#323845",
            },
          },
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <AppLayout />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
