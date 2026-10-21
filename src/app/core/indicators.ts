import { Valuation } from './models';

export const VALUATION_LABELS: Record<Valuation, { text: string; cls: string; hint: string }> = {
  CHEAP: { text: 'Tania', cls: 'up', hint: 'C/Z niższe niż zwykle dla tego typu - rynek może ją jeszcze docenić.' },
  FAIR: { text: 'W normie', cls: '', hint: 'C/Z zbliżone do normy dla tego typu spółek.' },
  EXPENSIVE: { text: 'Droga', cls: 'down', hint: 'C/Z wyższe niż zwykle - rynek dużo już wycenił, łatwo o rozczarowanie.' },
  LOSS: { text: 'Na stracie', cls: 'gold', hint: 'Firma nie zarabia, więc C/Z nie da się policzyć. Kurs zależy od nadziei na poprawę.' },
};

export const valuationLabel = (v: Valuation) => VALUATION_LABELS[v] ?? VALUATION_LABELS.FAIR;

// Ocena newsa - widoczna dopiero, gdy rynek go "przetrawi"
export const eventStatus = (effect: string | null) => {
  switch (effect) {
    case 'POSITIVE':
      return { text: '📈 Dobry news', cls: 'up' };
    case 'NEGATIVE':
      return { text: '📉 Zły news', cls: 'down' };
    case 'NEUTRAL':
      return { text: '😐 Bez znaczenia', cls: '' };
    default:
      return { text: '⏳ Rynek jeszcze reaguje…', cls: 'gold' };
  }
};

// Czego dotyczył news - pokazujemy po rozstrzygnięciu, żeby gracz uczył się różnicy
export const KIND_LABELS: Record<string, string> = {
  EARNINGS: 'zmienia zyski',
  SENTIMENT: 'tylko emocje - kurs może wrócić',
  DIVIDEND: 'zmienia dywidendę',
  PAYOUT: '',
};
