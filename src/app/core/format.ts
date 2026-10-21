import { Pipe, PipeTransform } from '@angular/core';

const shellsFormat = new Intl.NumberFormat('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const compactFormat = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 0 });

export const formatShells = (value: number | null | undefined) => shellsFormat.format(value ?? 0);

export const formatPct = (value: number | null | undefined) => {
  const n = value ?? 0;
  const sign = n > 0 ? '+' : n < 0 ? '−' : '';
  return `${sign}${shellsFormat.format(Math.abs(n))}%`;
};

export const timeAgo = (iso: string, now = Date.now()) => {
  const seconds = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (seconds < 10) return 'przed chwilą';
  if (seconds < 60) return `${seconds} s temu`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min temu`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h temu`;
  return `${Math.round(hours / 24)} d temu`;
};

// 273000 -> "4 min 33 s", 90000000 -> "1 d 1 h"
export const formatDuration = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (days > 0) return `${days} d ${hours} h`;
  if (hours > 0) return `${hours} h ${minutes} min`;
  if (minutes > 0) return `${minutes} min ${seconds} s`;
  return `${seconds} s`;
};

const dateTimeFormat = new Intl.DateTimeFormat('pl-PL', {
  weekday: 'short', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
});
export const formatDateTime = (iso: string) => dateTimeFormat.format(new Date(iso));

// 1234.5 -> "1 234,50"
@Pipe({ name: 'shells' })
export class ShellsPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return formatShells(value);
  }
}

// 1234.5 -> "1 235"
@Pipe({ name: 'compact' })
export class CompactPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return compactFormat.format(value ?? 0);
  }
}

// 3.456 -> "+3,46%"
@Pipe({ name: 'pct' })
export class PctPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return formatPct(value);
  }
}

@Pipe({ name: 'timeAgo', pure: false })
export class TimeAgoPipe implements PipeTransform {
  transform(iso: string | null | undefined): string {
    return iso ? timeAgo(iso) : '';
  }
}

// "2026-11-10T08:00:00Z" -> "wt., 10 listopada, 09:00"
@Pipe({ name: 'dateTime' })
export class DateTimePipe implements PipeTransform {
  transform(iso: string | null | undefined): string {
    return iso ? formatDateTime(iso) : '';
  }
}
