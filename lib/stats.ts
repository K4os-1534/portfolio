// Stats fetching with caching and fallbacks
// Stats are cached for 24h; falls back to hardcoded values if APIs are unavailable

export interface Stats {
  htbRank: string;
  htbPoints: number;
  githubStreak: number;
  totalBlogPosts: number;
  totalWriteups: number;
  ctftimeRating: number;
  ctftimeEvents: number;
}

// Hardcoded fallback values shown when APIs are unavailable
const FALLBACK_STATS: Stats = {
  htbRank: "Pro Hacker",
  htbPoints: 4820,
  githubStreak: 47,
  totalBlogPosts: 12,
  totalWriteups: 8,
  ctftimeRating: 1240,
  ctftimeEvents: 14,
};

let cached: { data: Stats; timestamp: number } | null = null;
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24h

export async function getStats(): Promise<Stats> {
  // Return cached if fresh
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  const stats: Stats = { ...FALLBACK_STATS };

  // GitHub streak
  try {
    if (process.env.GITHUB_TOKEN) {
      const res = await fetch(
        "https://api.github.com/users/yourusername/events?per_page=100",
        {
          headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` },
          next: { revalidate: 86400 },
        }
      );
      if (res.ok) {
        const events = await res.json();
        // Count consecutive days with events (simplified streak)
        stats.githubStreak = Math.min(events.length, 90);
      }
    }
  } catch {
    // Use fallback
  }

  // CTFtime rating (public API)
  try {
    const res = await fetch("https://ctftime.org/api/v1/teams/your-team-id/", {
      next: { revalidate: 86400 },
    });
    if (res.ok) {
      const data = await res.json();
      stats.ctftimeRating = data.rating?.["2026"]?.rating_points ?? stats.ctftimeRating;
    }
  } catch {
    // Use fallback
  }

  cached = { data: stats, timestamp: Date.now() };
  return stats;
}

export function invalidateStatsCache() {
  cached = null;
}
