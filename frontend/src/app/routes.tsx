import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ClientDashboard } from "./pages/client/ClientDashboard";
import { ClientProjects } from "./pages/client/ClientProjects";
import { ClientFindDevelopers } from "./pages/client/ClientFindDevelopers";
import { ClientSettings } from "./pages/client/ClientSettings";
import { DeveloperDashboard } from "./pages/developer/DeveloperDashboard";
import { DeveloperProjects } from "./pages/developer/DeveloperProjects";
import { DeveloperIntegrations } from "./pages/developer/DeveloperIntegrations";
import { DeveloperSettings } from "./pages/developer/DeveloperSettings";
import { StudentStartupDetails } from "./pages/student/StudentStartupDetails";
import { StudentLeaderProfile } from "./pages/student/StudentLeaderProfile";
import { CompanyOutsourceDetails } from "./pages/company/CompanyOutsourceDetails";
import { CompanyProfile } from "./pages/company/CompanyProfile";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { AdminUsers } from "./pages/admin/AdminUsers";
import { AdminProjects } from "./pages/admin/AdminProjects";
import { AdminAnalytics } from "./pages/admin/AdminAnalytics";
import { AdminSettings } from "./pages/admin/AdminSettings";
import { MessagesPage } from "./pages/MessagesPage";
import { DeveloperProfile } from "./pages/DeveloperProfile";
import { TeamWorkspace } from "./pages/TeamWorkspace";
import { NotFound } from "./pages/NotFound";
import { ProtectedRoute } from "./components/ProtectedRoute";

const studentRoutes = [
  { index: true, element: <DeveloperDashboard /> },
  { path: "projects", element: <ClientProjects /> },
  { path: "projects/:projectId", element: <StudentStartupDetails /> },
  { path: "work", element: <DeveloperProjects /> },
  { path: "team", element: <ClientFindDevelopers /> },
  { path: "leaders/:leaderId", element: <StudentLeaderProfile /> },
  { path: "integrations", element: <DeveloperIntegrations /> },
  { path: "messages", element: <MessagesPage /> },
  { path: "settings", element: <DeveloperSettings /> },
  { path: "profile", element: <DeveloperProfile /> },
  { path: "team/:projectId", element: <TeamWorkspace /> },
];

const companyRoutes = [
  { index: true, element: <ClientDashboard /> },
  { path: "projects", element: <ClientProjects /> },
  { path: "projects/:projectId", element: <CompanyOutsourceDetails /> },
  { path: "leaders", element: <ClientFindDevelopers /> },
  { path: "leaders/:leaderId", element: <StudentLeaderProfile /> },
  { path: "profile", element: <CompanyProfile /> },
  { path: "messages", element: <MessagesPage /> },
  { path: "settings", element: <ClientSettings /> },
  { path: "team/:projectId", element: <TeamWorkspace /> },
];

export const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    path: "/student",
    element: (
      <ProtectedRoute allowedRoles={["student", "mentor"]}>
        <Layout role="student" />
      </ProtectedRoute>
    ),
    children: studentRoutes,
  },
  {
    path: "/company",
    element: (
      <ProtectedRoute allowedRoles={["company"]}>
        <Layout role="company" />
      </ProtectedRoute>
    ),
    children: companyRoutes,
  },
  {
    path: "/developer",
    element: (
      <ProtectedRoute allowedRoles={["student", "mentor"]}>
        <Layout role="student" />
      </ProtectedRoute>
    ),
    children: studentRoutes,
  },
  {
    path: "/client",
    element: (
      <ProtectedRoute allowedRoles={["company"]}>
        <Layout role="company" />
      </ProtectedRoute>
    ),
    children: companyRoutes,
  },
  {
    path: "/admin",
    element: (
      <ProtectedRoute allowedRoles={["admin"]}>
        <Layout role="admin" />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: "users", element: <AdminUsers /> },
      { path: "projects", element: <AdminProjects /> },
      { path: "analytics", element: <AdminAnalytics /> },
      { path: "settings", element: <AdminSettings /> },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);