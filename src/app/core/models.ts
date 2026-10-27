export type TradeSide = 'BUY' | 'SELL';
export type EventEffect = 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
export type EventKind = 'EARNINGS' | 'SENTIMENT' | 'DIVIDEND' | 'PAYOUT';
export type SeasonStatus = 'UPCOMING' | 'OPEN' | 'BREAK' | 'FINISHED';
export type Valuation = 'CHEAP' | 'FAIR' | 'EXPENSIVE' | 'LOSS';

export interface Season {
  number: number;
  status: SeasonStatus;
  startIso: string;
  endIso: string;
  nextStartIso: string | null;
  breakHours: number;
  nowIso: string;
  repeats: boolean;
  nextDividendIso: string | null;
  dividendPayouts: number;
  startingCash: number;
  feePct: number;
  feeMin: number;
}

export interface CompanyTypeInfo {
  type: string;
  label: string;
  emoji: string;
  description: string;
  fairPe: number;
  risk: number;
}

export interface GameMeta {
  season: Season;
  types: CompanyTypeInfo[];
}

export interface PlayerSummary {
  id: string;
  nickname: string;
  xp: number;
  level: number;
  levelTitle: string;
  levelStartXp: number;
  nextLevelXp: number;
  streak: number;
  tradesCount: number;
  seasonNumber: number;
  joinedIso: string | null;
  cash: number;
  positionsValue: number;
  totalValue: number;
  startingCash: number;
  profit: number;
  returnPct: number;
  dividendsReceived: number;
  feesPaid: number;
}

export interface Indicators {
  profitMln: number;
  eps: number;
  profitGrowthPct: number;
  dividendPerShare: number;
  dividendYieldPct: number;
  pe: number | null;
  fairPe: number;
  valuation: Valuation;
  fairValue: number;
}

export interface Company {
  ticker: string;
  name: string;
  emoji: string;
  sector: string;
  description: string;
  type: string;
  typeLabel: string;
  typeEmoji: string;
  risk: number;
  price: number;
  changePct: number;
  sparkline: number[];
  indicators: Indicators;
}

export interface PricePoint {
  dateIso: string;
  price: number;
}

export interface MarketEvent {
  id: string;
  ticker: string | null;
  isGlobal: boolean;
  kind: EventKind;
  companyName: string;
  emoji: string;
  message: string;
  dateIso: string;
  endsAtIso: string | null;
  resolved: boolean;
  effect: EventEffect | null;
  changePct: number | null;
}

export interface Position {
  ticker: string;
  name: string;
  emoji: string;
  quantity: number;
  avgPrice: number;
  price: number;
  value: number;
  profit: number;
  profitPct: number;
  dividendPerPayout: number;
}

export interface CompanyDetail extends Company {
  history: PricePoint[];
  events: MarketEvent[];
  position: Position | null;
}

export interface Trade {
  id: string;
  ticker: string;
  name: string;
  emoji: string;
  side: TradeSide;
  quantity: number;
  price: number;
  total: number;
  fee: number;
  realizedProfit: number | null;
  xpGained: number;
  dateIso: string;
}

export interface Portfolio {
  me: PlayerSummary;
  positions: Position[];
  recentTrades: Trade[];
}

// Reakcja na news jest oceniana dopiero, gdy news zostanie oceniony (>= 30 min) - przy transakcji verdict = PENDING
export interface TradeReaction {
  eventId: string;
  message: string;
  effect: EventEffect | null;
  kind: EventKind;
  verdict: 'GOOD' | 'BAD' | 'NEUTRAL' | 'PENDING';
  resolvesAtIso: string | null;
}

export interface TradeResult {
  trade: Trade;
  xpGained: number;
  xpBreakdown: { label: string; xp: number }[];
  reaction: TradeReaction | null;
  levelUp: boolean;
  me: PlayerSummary;
}

export interface LeaderboardEntry {
  rank: number;
  nickname: string;
  totalValue: number;
  returnPct: number;
  level: number;
  isMe: boolean;
  isBot: boolean;
}

export interface Leaderboard {
  season: Season;
  entries: LeaderboardEntry[];
}
