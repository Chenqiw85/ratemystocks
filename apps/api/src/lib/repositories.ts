export type UserRecord = {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string;
  preferredLanguage: "en" | "zh-CN";
};

export type StockRecord = {
  id: string;
  ticker: string;
  exchange: "SSE" | "SZSE";
  nameZh: string;
  nameEn?: string;
  averageScore: number;
  ratingCount: number;
  isActive: boolean;
};

export type ReviewRecord = {
  id: string;
  stockId: string;
  userId: string;
  score: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
};

export type UserProfileReview = {
  id: string;
  ticker: string;
  stockNameZh: string;
  score: number;
  comment: string;
  updatedAt: string;
};

export type AppRepositories = {
  users: {
    findByEmail(email: string): Promise<UserRecord | null>;
    findById(id: string): Promise<UserRecord | null>;
    create(input: Omit<UserRecord, "id">): Promise<UserRecord>;
    listReviews(userId: string): Promise<UserProfileReview[]>;
  };
  stocks: {
    upsertMany(
      rows: Array<Omit<StockRecord, "id" | "averageScore" | "ratingCount" | "isActive">>
    ): Promise<void>;
    search(query: string): Promise<StockRecord[]>;
    findByTicker(ticker: string): Promise<StockRecord | null>;
    listTopRated(): Promise<StockRecord[]>;
    updateAggregate(stockId: string, averageScore: number, ratingCount: number): Promise<void>;
  };
  reviews: {
    listByStock(stockId: string): Promise<ReviewRecord[]>;
    listRecentByStock(stockId: string, limit: number): Promise<ReviewRecord[]>;
    listScoresByStock(stockId: string): Promise<number[]>;
    upsert(input: {
      stockId: string;
      userId: string;
      score: number;
      comment: string;
    }): Promise<ReviewRecord>;
    findByStockAndUser(stockId: string, userId: string): Promise<ReviewRecord | null>;
  };
};
