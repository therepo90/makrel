import { HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { getDeviceId } from './device-id';
import {
  Company,
  CompanyDetail,
  GameMeta,
  Leaderboard,
  MarketEvent,
  PlayerSummary,
  Portfolio,
  TradeResult,
  TradeSide,
} from './models';

// Dokleja id urządzenia do zapytań do naszego API
export const deviceIdInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }
  return next(req.clone({ setHeaders: { 'X-Device-Id': getDeviceId() } }));
};

export function apiErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'Brak połączenia z giełdą. Czy backend działa?';
    }
    const message = (error.error as { error?: string } | null)?.error;
    if (message) {
      return message;
    }
  }
  return 'Coś poszło nie tak na dnie oceanu 🫧';
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  meta(): Observable<GameMeta> {
    return this.http.get<GameMeta>(`${this.base}/meta`);
  }

  me(): Observable<PlayerSummary> {
    return this.http.get<PlayerSummary>(`${this.base}/me`);
  }

  updateNickname(nickname: string): Observable<PlayerSummary> {
    return this.http.patch<PlayerSummary>(`${this.base}/me`, { nickname });
  }

  companies(): Observable<Company[]> {
    return this.http.get<Company[]>(`${this.base}/companies`);
  }

  company(ticker: string, points: number): Observable<CompanyDetail> {
    return this.http.get<CompanyDetail>(`${this.base}/companies/${encodeURIComponent(ticker)}`, {
      params: { points },
    });
  }

  events(limit = 30): Observable<MarketEvent[]> {
    return this.http.get<MarketEvent[]>(`${this.base}/events`, { params: { limit } });
  }

  portfolio(): Observable<Portfolio> {
    return this.http.get<Portfolio>(`${this.base}/portfolio`);
  }

  trade(ticker: string, side: TradeSide, quantity: number): Observable<TradeResult> {
    return this.http.post<TradeResult>(`${this.base}/trades`, { ticker, side, quantity });
  }

  leaderboard(): Observable<Leaderboard> {
    return this.http.get<Leaderboard>(`${this.base}/leaderboard`);
  }
}
