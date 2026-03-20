export function isBusinessHours(utcOffsetMinutes: number): boolean {
  const nowUTC = Date.now();
  const localMs = nowUTC + utcOffsetMinutes * 60 * 1000;
  const local = new Date(localMs);
  const hour = local.getUTCHours();
  const day = local.getUTCDay(); // 0=Sun, 6=Sat
  // Mon–Sat, 9am–6pm local time
  return day >= 1 && day <= 6 && hour >= 9 && hour < 18;
}

export function nextBusinessHoursSendAt(utcOffsetMinutes: number): string {
  const nowUTC = Date.now();
  const localMs = nowUTC + utcOffsetMinutes * 60 * 1000;
  const local = new Date(localMs);

  let targetLocal = new Date(localMs);
  targetLocal.setUTCHours(9, 0, 0, 0);

  // If past 9am today, schedule for tomorrow
  if (local.getUTCHours() >= 18) {
    targetLocal.setUTCDate(targetLocal.getUTCDate() + 1);
  }

  // Skip Sunday
  if (targetLocal.getUTCDay() === 0) {
    targetLocal.setUTCDate(targetLocal.getUTCDate() + 1);
  }

  // Convert back to UTC ISO string
  const targetUTC = new Date(targetLocal.getTime() - utcOffsetMinutes * 60 * 1000);
  return targetUTC.toISOString();
}
