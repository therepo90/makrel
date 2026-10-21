import { Component, computed, input } from '@angular/core';
import { MarketEvent, PricePoint } from '../../core/models';
import { ShellsPipe } from '../../core/format';

interface Marker {
  id: string;
  leftPct: number;
  emoji: string;
  message: string;
}

const W = 320;
const H = 160;
const PAD_TOP = 14;
const PAD_BOTTOM = 10;

// Wykres kursu spółki z zaznaczonymi momentami newsów
@Component({
  selector: 'app-price-chart',
  imports: [ShellsPipe],
  template: `
    @if (geometry(); as g) {
      <div class="chart">
        <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient [attr.id]="gradientId" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" [attr.stop-color]="g.color" stop-opacity="0.28" />
              <stop offset="100%" [attr.stop-color]="g.color" stop-opacity="0" />
            </linearGradient>
          </defs>
          @for (m of markers(); track m.id) {
            <line [attr.x1]="m.leftPct * W / 100" [attr.x2]="m.leftPct * W / 100" y1="0" [attr.y2]="H"
                  stroke="#94a3b8" stroke-dasharray="3 4" stroke-width="1" vector-effect="non-scaling-stroke" />
          }
          <path [attr.d]="g.area" [attr.fill]="'url(#' + gradientId + ')'" />
          <path [attr.d]="g.line" fill="none" [attr.stroke]="g.color" stroke-width="2.5"
                stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />
        </svg>

        @for (m of markers(); track m.id) {
          <span class="marker" [style.left.%]="m.leftPct" [title]="m.message">{{ m.emoji }}</span>
        }
        <span class="dot" [style.left.%]="100" [style.top.%]="g.lastTopPct" [style.background]="g.color"></span>
        <span class="label max">{{ g.max | shells }}</span>
        <span class="label min">{{ g.min | shells }}</span>
      </div>
    } @else {
      <div class="chart empty">Zbieramy notowania… 🫧</div>
    }
  `,
  styles: [`
    .chart {
      position: relative;
      height: 180px;
      margin: 4px 6px 0 0;
    }

    svg {
      width: 100%;
      height: 100%;
      overflow: visible;
    }

    .empty {
      display: grid;
      place-items: center;
      color: var(--mk-muted);
      font-weight: 700;
    }

    .dot {
      position: absolute;
      width: 10px;
      height: 10px;
      margin: -5px 0 0 -5px;
      border-radius: 50%;
      box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.9);
    }

    .label {
      position: absolute;
      left: 0;
      padding: 1px 6px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.85);
      font-size: 11px;
      font-weight: 800;
      color: var(--mk-muted);
    }

    .max { top: 0; }
    .min { bottom: 0; }

    .marker {
      position: absolute;
      top: -6px;
      transform: translateX(-50%);
      font-size: 14px;
      line-height: 1;
      filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.25));
    }
  `],
})
export class PriceChartComponent {
  readonly points = input.required<PricePoint[]>();
  readonly events = input<MarketEvent[]>([]);

  readonly W = W;
  readonly H = H;
  readonly gradientId = `mk-grad-${Math.random().toString(36).slice(2, 8)}`;

  readonly geometry = computed(() => {
    const pts = this.points();
    if (pts.length < 2) return null;
    const prices = pts.map(p => p.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min || 1;
    const y = (price: number) => PAD_TOP + (1 - (price - min) / range) * (H - PAD_TOP - PAD_BOTTOM);
    // oś X wg czasu (a nie indeksu), żeby znaczniki newsów trafiały w dobre miejsce
    const times = pts.map(p => Date.parse(p.dateIso));
    const span = times[times.length - 1] - times[0];
    const x = (i: number) => (span > 0 ? ((times[i] - times[0]) / span) * W : (i / (pts.length - 1)) * W);

    const line = prices.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p).toFixed(1)}`).join(' ');
    const area = `${line} L${W},${H} L0,${H} Z`;
    const last = prices[prices.length - 1];
    return {
      line,
      area,
      min,
      max,
      color: last >= prices[0] ? '#16a34a' : '#dc2626',
      lastTopPct: (y(last) / H) * 100,
    };
  });

  readonly markers = computed<Marker[]>(() => {
    const pts = this.points();
    if (pts.length < 2) return [];
    const start = Date.parse(pts[0].dateIso);
    const end = Date.parse(pts[pts.length - 1].dateIso);
    if (end <= start) return [];
    return this.events()
      .map(e => ({ e, t: Date.parse(e.dateIso) }))
      .filter(({ t }) => t >= start && t <= end)
      .map(({ e, t }) => ({
        id: e.id,
        leftPct: ((t - start) / (end - start)) * 100,
        emoji: e.isGlobal ? '🌊' : '📰',
        message: e.message,
      }));
  });
}
