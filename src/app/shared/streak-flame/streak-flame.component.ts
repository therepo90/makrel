import { Component, input } from '@angular/core';

let nextId = 0;

// Płomień passy (dni z transakcją z rzędu) - pomarańczowy, gdy passa trwa, szary przy zerze.
@Component({
  selector: 'app-streak-flame',
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient [attr.id]="gradientId" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" [attr.stop-color]="active() ? '#FFB020' : '#CFCFCF'" />
          <stop offset="1" [attr.stop-color]="active() ? '#FF5A1F' : '#A8A8A8'" />
        </linearGradient>
      </defs>
      <path d="M12.6 1.8c.4 3 2.2 4.8 3.9 6.6 1.7 1.8 3.3 3.8 3.3 6.7A7.8 7.8 0 0 1 4.2 15c0-2.6 1.2-4.6 2.8-6.1.2 1.7 1 2.8 2.1 3.4-.4-4.1 1-7.9 3.5-10.5z"
            [attr.fill]="'url(#' + gradientId + ')'" />
      <path d="M12.3 11.2c1.2 1.6 3.1 2.8 3.1 5a3.4 3.4 0 0 1-6.8 0c0-1.5.8-2.5 1.7-3.2.2.9.7 1.5 1.2 1.8-.2-1.3.1-2.6.8-3.6z"
            [attr.fill]="active() ? '#FFE14D' : '#EDEDED'" />
    </svg>
  `,
  styles: [`
    :host { display: inline-flex; vertical-align: -0.15em; }
    svg { display: block; }
  `],
})
export class StreakFlameComponent {
  readonly active = input(true);
  readonly size = input(18);
  readonly gradientId = `streak-flame-${nextId++}`;
}
