const RULES = [
  { points: 40, reason: "Asks for an OTP, PIN, password or CVV", pattern: /\b(share|send|enter|tell|confirm)\b.{0,30}\b(otp|pin|password|cvv)\b/gi },
  { points: 25, reason: "Pressures you to act quickly", pattern: /\b(urgent|immediately|tonight|within \d+ ?(hours?|hrs?|minutes?)|today only|last chance)\b/gi },
  { points: 25, reason: "Threatens to block or cut off something", pattern: /\b(blocked|suspended|deactivated|disconnected|legal action|arrest)\b/gi },
  { points: 25, reason: "Promises money or a prize", pattern: /\b(won|winner|lottery|prize|cashback|reward|work from home)\b/gi },
  { points: 20, reason: "Mentions KYC or account verification", pattern: /\b(kyc|verify your (account|identity)|update your pan)\b/gi },
  { points: 30, reason: "Uses a shortened or unusual link", pattern: /(bit\.ly|tinyurl\.com|t\.co\/|wa\.me\/|\.(xyz|top|click)\b|\.apk\b)/gi },
  { points: 50, reason: "Looks like a fake electricity bill warning", pattern: /\b(electricity|power)\b.{0,60}\b(disconnect(ed)?|cut)\b/gi },
  { points: 50, reason: "Looks like a fake parcel delivery message", pattern: /\b(parcel|courier|package)\b.{0,60}\b(held|failed|customs|fee|update your address)\b/gi },
];

export function checkMessage(text) {
  // Blank out "never share" warnings but keep the length, so highlights line up
  const cleaned = text.replace(/\b(do not|don't|never) share\b/gi, (m) => " ".repeat(m.length));
  const reasons = [];
  const ranges = [];
  let total = 0;

  for (const rule of RULES) {
    const matches = [...cleaned.matchAll(rule.pattern)];
    if (matches.length === 0) continue;
    total += rule.points;
    reasons.push(rule.reason);
    matches.forEach((m) => ranges.push([m.index, m.index + m[0].length]));
  }

  // Split the message into normal and highlighted parts
  const parts = [];
  let end = 0;
  for (const [from, to] of ranges.sort((a, b) => a[0] - b[0])) {
    if (to <= end) continue;
    const start = Math.max(from, end);
    parts.push({ text: text.slice(end, start), flag: false });
    parts.push({ text: text.slice(start, to), flag: true });
    end = to;
  }
  parts.push({ text: text.slice(end), flag: false });

  const score = Math.min(100, total);
  const level = score >= 50 ? "High" : score >= 20 ? "Medium" : "Low";
  return { score, level, reasons, parts };
}
