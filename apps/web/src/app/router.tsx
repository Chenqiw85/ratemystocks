import { createBrowserRouter, type RouteObject } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { LoginPage } from "../features/auth/LoginPage";
import { SignupPage } from "../features/auth/SignupPage";
import { HomePage } from "../features/home/HomePage";
import { ProfilePage } from "../features/profile/ProfilePage";
import { StockDetailPage } from "../features/stocks/StockDetailPage";
import { StockSearchPage } from "../features/stocks/StockSearchPage";

export const appRoutes: RouteObject[] = [
  {
    path: "/",
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "search", element: <StockSearchPage /> },
      { path: "stocks/:ticker", element: <StockDetailPage /> },
      { path: "login", element: <LoginPage /> },
      { path: "signup", element: <SignupPage /> },
      { path: "profile", element: <ProfilePage /> }
    ]
  }
];

export const router = createBrowserRouter(appRoutes);
