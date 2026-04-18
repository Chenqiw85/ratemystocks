import type {
  ReviewResponse,
  SessionUser,
  StockDetail,
  StockSummary,
  UserProfileReview
} from "@ratemystocks/contracts";

type HomeResponse = {
  topRated: StockSummary[];
  recentlyActive: StockSummary[];
};

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export const apiFetch = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: {
      ...(init?.headers ?? {})
    },
    ...init
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
};

const currentUser = async (): Promise<SessionUser | null> => {
  const response = await fetch(`${API_URL}/api/auth/me`, {
    credentials: "include"
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json() as Promise<SessionUser>;
};

export const api = {
  home: () => apiFetch<HomeResponse>("/api/home"),
  searchStocks: (query: string) =>
    apiFetch<StockSummary[]>(`/api/stocks/search?q=${encodeURIComponent(query)}`),
  stockDetail: (ticker: string) => apiFetch<StockDetail>(`/api/stocks/${ticker}`),
  currentUser,
  login: (body: { email: string; password: string }) =>
    apiFetch<SessionUser>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
      headers: {
        "Content-Type": "application/json"
      }
    }),
  signup: (body: {
    email: string;
    displayName: string;
    password: string;
    preferredLanguage: "en" | "zh-CN";
  }) =>
    apiFetch<SessionUser>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(body),
      headers: {
        "Content-Type": "application/json"
      }
    }),
  saveReview: (ticker: string, body: { score: number; comment: string }) =>
    apiFetch<ReviewResponse>(`/api/stocks/${ticker}/review`, {
      method: "PUT",
      body: JSON.stringify(body),
      headers: {
        "Content-Type": "application/json"
      }
    }),
  myReviews: () => apiFetch<UserProfileReview[]>("/api/users/me/reviews")
};
