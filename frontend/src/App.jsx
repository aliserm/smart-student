import React from "react";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

import Home from "./pages/Home/Home";
import Auth from "./pages/Auth/Auth";
import Account from "./pages/Auth/Account";

import Dashboard from "./pages/Dashboard/Dashboard";
import Profile from "./pages/Profile/Profile";
import Diary from "./pages/Diary/Diary";
import AssignmentPage from "./pages/Diary/AssignmentPage";

import TeacherDashboard from "./pages/Teacher/TeacherDashboard";
import TeacherReview from "./pages/Teacher/TeacherReview";

import StudentLayout from "./layouts/StudentLayout";
import TeacherLayout from "./layouts/TeacherLayout";

import Tutor from "./pages/Tutor/Tutor";
import TutorStart from "./pages/Tutor/TutorStart";
import TutorChat from "./pages/Tutor/TutorChat";
import Questionnaire from "./pages/Questionnaire/Questionnaire";
import Career from "./pages/Career/Career";
import StudyPlan from "./pages/StudyPlan/StudyPlan";
import AdminPanel from "./pages/Admin/AdminPanel";

function RequireAuth({ children }) {
  const { user } = useAuth();

  return user
    ? children
    : <Navigate to="/login" replace />;
}

function RoleOnly({ role, children }) {
  const { user } = useAuth();

  return user.role === role
    ? children
    : <Navigate to="/account" replace />;
}

function AccountLayout() {
  const { user } = useAuth();

  if (user.role === "student") return <StudentLayout />;
  if (user.role === "teacher") return <TeacherLayout />;
  if (user.role === "admin") return <Outlet />;

  return <Account />;
}

function AccountOverview() {
  const { user } = useAuth();

  if (user.role === "admin") return <AdminPanel />;
  if (user.role === "teacher") return <TeacherDashboard />;

  return <Dashboard />;
}

function AppRoutes() {
  const { status, error, retry } = useAuth();

  if (status === "loading") {
    return (
      <main className="auth-status-page">
        <div className="auth-status-card" role="status">
          Аккаунт тексерілуде…
        </div>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="auth-status-page">
        <div className="auth-status-card">
          <p role="alert">{error}</p>
          <button className="auth-submit" onClick={retry}>
            Қайта тексеру
          </button>
        </div>
      </main>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route
        path="/login"
        element={<Auth key="login" mode="login" />}
      />

      <Route
        path="/register"
        element={<Auth key="register" mode="register" />}
      />

      <Route
        path="/account"
        element={
          <RequireAuth>
            <AccountLayout />
          </RequireAuth>
        }
      >
        <Route index element={<AccountOverview />} />

        <Route
          path="questionnaire"
          element={
            <RoleOnly role="student">
              <Questionnaire />
            </RoleOnly>
          }
        />

        <Route
          path="career"
          element={
            <RoleOnly role="student">
              <Career />
            </RoleOnly>
          }
        />

        <Route
          path="study-plan"
          element={
            <RoleOnly role="student">
              <StudyPlan />
            </RoleOnly>
          }
        />

        <Route
          path="profile"
          element={
            <RoleOnly role="student">
              <Profile />
            </RoleOnly>
          }
        />

        <Route
          path="diary"
          element={
            <RoleOnly role="student">
              <Diary />
            </RoleOnly>
          }
        />

        <Route
          path="assignments/:assignmentId"
          element={
            <RoleOnly role="student">
              <AssignmentPage />
            </RoleOnly>
          }
        />

        <Route
          path="tutor"
          element={
            <RoleOnly role="student">
              <Tutor />
            </RoleOnly>
          }
        >
          <Route index element={<TutorStart />} />
          <Route path=":chatId" element={<TutorChat />} />
        </Route>

        <Route
          path="review/:assignmentId"
          element={
            <RoleOnly role="teacher">
              <TeacherReview />
            </RoleOnly>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}