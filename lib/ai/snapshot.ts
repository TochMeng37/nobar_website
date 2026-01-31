export async function buildDailySnapshot() {
  const now = new Date()
  return {
    date: now.toISOString().slice(0, 10),
    mode: "bootstrap",
    time: {
      now_utc: now.toISOString(),
      timezone: "Asia/Phnom_Penh",
    },
    fixtures_next_24h: [],
    league_priority: {},
    articles_summary: {
      total: 0,
      by_type: {},
      coverage_by_fixture: {},
    },
  }
}
