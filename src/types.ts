export interface NewsItem {
  id: string;
  title: string;
  link: string;
  pubDate: string;
  creator: string;
  contentSnippet: string;
  categories: string[];
  imageUrl: string | null;
}

export interface UncleOnCommentary {
  wittyComment: string;
  gameMechanics: string;
  toxicityIndex: number; // 1 to 5
  toxicityReason: string;
  goldenQuote: string;
}

export interface FeedResponse {
  title: string;
  description: string;
  items: NewsItem[];
  fallback?: boolean;
}
