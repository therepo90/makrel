import { Component, computed, input } from '@angular/core';

// Mini wykres kursu na liście spółek
@Component({
  selector: 'app-sparkline',
  template: `
    <svg [attr.viewBox]="'0 0 ' + width + ' ' + height" [attr.width]="width" [attr.height]="height" aria-hidden="true">
      <polyline [attr.points]="points()" fill="none" [attr.stroke]="color()" stroke-width="2.2"
                stroke-linejoin="round" stroke-linecap="round" />
    </svg>
  `,
  styles: [`:host { display: block; line-height: 0; }`],
})
export class SparklineComponent {
  readonly values = input.required<number[]>();
  readonly width = 56;
  readonly height = 28;

  readonly color = computed(() => {
    const v = this.values();
    if (v.length < 2) return '#94a3b8';
    return v[v.length - 1] >= v[0] ? '#15803d' : '#b91c1c';
  });

  readonly points = computed(() => {
    const v = this.values();
    if (v.length < 2) return '';
    const min = Math.min(...v);
    const max = Math.max(...v);
    const range = max - min || 1;
    const pad = 2;
    return v
      .map((value, i) => {
        const x = (i / (v.length - 1)) * this.width;
        const y = pad + (1 - (value - min) / range) * (this.height - pad * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  });
}
