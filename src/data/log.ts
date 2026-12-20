/*
 * My work as a git log. Dates come from commit history (research/github and the
 * Umbrella repos' feature branches). Text is a plain summary, not real commit messages.
 * Month 0 is March 2024. Days give fractional months so two entries in one month
 * still get their own place on the line.
 */
export type Branch = 'py' | 'dj' | 'lv' | 'tf';

export interface Entry {
  date: string; // YYYY-MM-DD
  b: Branch;
  title: string;
  text: string;
  tag?: string;
}

export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const toMonth = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return (y - 2024) * 12 + (m - 3) + (d - 1) / 31;
};
export const monthName = (m: number) => {
  const t = 2 + Math.floor(m);
  return `${MONTH_NAMES[t % 12]} ${2024 + Math.floor(t / 12)}`;
};

export const PERIODS = [
  { from: 0, to: 21, phrase: 'freelancing, building Python apps for clients' },
  { from: 21, to: 24, phrase: 'a Django intern at Quanum Tech Solutions' },
  { from: 24, to: 27, phrase: 'a Laravel intern at Quanum Tech Solutions' },
  { from: 27, to: 99, phrase: 'a junior Laravel developer at Quanum Tech Solutions' },
];

/* newest first */
export const ENTRIES: Entry[] = [
  { date: '2026-12-20', b: 'tf', tag: 'HEAD', title: 'ToolsFusion is back', text: 'Rebuilt ToolsFusion as a static site. Every tool runs in the browser, every page is tested, and hosting costs nothing.' },
  { date: '2026-12-15', b: 'lv', title: 'Match records and officials', text: 'Match records for Umbrella Motion: squads, sets, substitutions, timeouts and league and tournament fixtures, plus an officials module. Coaches can now run more than one team.' },
  { date: '2026-12-09', b: 'lv', title: 'Community on Motion Resell', text: 'Groups, a board and posts with photos and video. Videos upload in resumable parts and are compressed with ffmpeg on their own queue. Also age rules at sign-up, one account for buying and selling, and account deletion.' },
  { date: '2026-11-24', b: 'lv', title: 'Motion Recruit', text: 'A recruitment portal with multi-club memberships, outside athletes and coaches, and video uploads compressed on the server. Plus a Ctrl+K search for every role.' },
  { date: '2026-10-27', b: 'lv', title: 'Motion Resell checkout', text: 'OTP verification, order emails and a tax setting for sellers on Motion Resell.' },
  { date: '2026-10-08', b: 'lv', title: 'Events and the communication hub', text: 'Event listings with categories and priority, then the first phases of a communication hub for clubs.' },
  { date: '2026-09-11', b: 'lv', title: 'Evaluations and the court builder', text: 'Evaluation templates with import, and offers sent to guardians from the court builder.' },
  { date: '2026-08-15', b: 'tf', title: 'Built ToolsFusion', text: 'Built ToolsFusion on my own: a site of free tools for freelancers, each one a single PHP class.' },
  { date: '2026-07-10', b: 'lv', title: 'Consent forms', text: 'Consent forms for kiosk and online registration, with signed copies to download.' },
  { date: '2026-06-07', b: 'lv', tag: 'promoted', title: 'Promoted to junior', text: 'Promoted to junior developer. Playoff scheduling shipped the same month.' },
  { date: '2026-05-08', b: 'lv', title: 'Tournaments and leagues', text: 'Started on Umbrella Motion with tournament and league management.' },
  { date: '2026-03-02', b: 'lv', title: 'Moved to Laravel', text: 'Switched to Laravel as an intern.' },
  { date: '2026-01-15', b: 'dj', title: 'AI listings and Sixbit export', text: 'OpenAI writes titles, descriptions and item details from product photos, and the listings export as Sixbit XML.' },
  { date: '2025-12-16', b: 'dj', title: 'Joined Quanum as a Django intern', text: 'Joined Quanum Tech Solutions and started an AI listing tool for eBay sellers.' },
  { date: '2025-07-16', b: 'py', title: 'Eye exercise app', text: 'An eye exercise app with points, levels and several languages.' },
  { date: '2025-05-03', b: 'py', title: 'Video file manager', text: 'A drag and drop video file manager with a built-in player.' },
  { date: '2025-03-07', b: 'py', title: 'Amazon and Walmart automation', text: 'Tools that list and buy products automatically for an Amazon and Walmart seller.' },
  { date: '2024-03-01', b: 'py', title: 'Started freelancing', text: 'Started taking freelance work: Python desktop apps and automation for clients.' },
];

/* Branch routes as [op, month, lane]. M = move, L = straight, C = curve to another lane. */
const head = toMonth(ENTRIES[0].date);
export const ROUTES: Record<Branch, [string, number, Branch][]> = {
  py: [['M', 0, 'py'], ['L', 20, 'py']],
  dj: [['M', 20, 'py'], ['C', 21.5, 'dj'], ['L', 23, 'dj']],
  lv: [['M', 23, 'dj'], ['C', 24, 'lv'], ['L', head, 'lv']],
  tf: [['M', 28.7, 'lv'], ['C', 29.2, 'tf'], ['L', 29.7, 'tf'], ['C', 30.1, 'lv'],
    // the static rebuild branches off again from the newest Umbrella entry
    ['M', toMonth('2026-12-15'), 'lv'], ['C', head, 'tf']],
};
