import db from './db';
import type { AnalyticsStats } from '@/types';

export function getAnalytics(): AnalyticsStats {
  const totalContacted = (db.prepare('SELECT COUNT(*) as c FROM contacts').get() as { c: number }).c;
  const totalReplied = (db.prepare("SELECT COUNT(*) as c FROM contacts WHERE status = 'replied'").get() as { c: number }).c;
  const totalWon = (db.prepare("SELECT COUNT(*) as c FROM contacts WHERE crm_stage = 'won'").get() as { c: number }).c;

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const sentThisWeek = (db.prepare("SELECT COUNT(*) as c FROM contacts WHERE created_at >= ?").get(sevenDaysAgo) as { c: number }).c;
  const repliesThisWeek = (db.prepare("SELECT COUNT(*) as c FROM replies WHERE received_at >= ?").get(sevenDaysAgo) as { c: number }).c;

  const replyRate = totalContacted > 0 ? Math.round((totalReplied / totalContacted) * 100) : 0;
  const conversionRate = totalContacted > 0 ? Math.round((totalWon / totalContacted) * 100) : 0;

  // Best cities from address field (extract city-like part)
  const bestCities = db.prepare(`
    SELECT TRIM(SUBSTR(address, INSTR(address, ',') + 1)) as city, COUNT(*) as count
    FROM contacts WHERE address IS NOT NULL
    GROUP BY city ORDER BY count DESC LIMIT 5
  `).all() as { city: string; count: number }[];

  // Daily sent last 7 days
  const dailySent = db.prepare(`
    SELECT DATE(created_at) as date, COUNT(*) as count
    FROM contacts WHERE created_at >= ?
    GROUP BY date ORDER BY date ASC
  `).all(sevenDaysAgo) as { date: string; count: number }[];

  return {
    totalContacted,
    totalReplied,
    replyRate,
    totalWon,
    conversionRate,
    sentThisWeek,
    repliesThisWeek,
    bestKeywords: [],
    bestCities,
    dailySent,
  };
}
