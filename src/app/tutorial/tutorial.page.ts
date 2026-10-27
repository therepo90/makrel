import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonFooter, IonHeader, IonToolbar } from '@ionic/angular/standalone';
import { GameStore } from '../core/game.store';
import { CompactPipe, DateTimePipe, formatDuration } from '../core/format';
import { StreakFlameComponent } from '../shared/streak-flame/streak-flame.component';

interface QuizQuestion {
  question: string;
  options: { text: string; correct: boolean; explain: string }[];
}

const STEP_IDS = ['welcome', 'season', 'types', 'indicators', 'news', 'trading', 'dividends', 'xp', 'quiz', 'done'] as const;
type StepId = typeof STEP_IDS[number];

// Samouczek w stylu lekcji Duolingo: krok po kroku + mini quiz na koniec
@Component({
  selector: 'app-tutorial',
  templateUrl: 'tutorial.page.html',
  styleUrls: ['tutorial.page.scss'],
  imports: [IonHeader, IonToolbar, IonContent, IonFooter, CompactPipe, DateTimePipe, StreakFlameComponent],
})
export class TutorialPage {
  readonly store = inject(GameStore);
  private router = inject(Router);

  readonly steps = STEP_IDS;
  readonly index = signal(0);
  readonly step = computed<StepId>(() => STEP_IDS[this.index()]);
  readonly progressPct = computed(() => ((this.index() + 1) / STEP_IDS.length) * 100);

  readonly quiz: QuizQuestion[] = [
    {
      question: 'Spółka typu Slow Grower (norma C/Z ~11) ma teraz C/Z = 30. Co to znaczy?',
      options: [
        { text: 'Jest droga', correct: true, explain: 'C/Z prawie 3× wyższe niż zwykle dla tego typu - kurs raczej będzie ciągnął w dół.' },
        { text: 'Jest tania', correct: false, explain: 'Odwrotnie! Tania byłaby, gdyby C/Z było niższe niż norma.' },
      ],
    },
    {
      question: 'News: „Influencer-rozdymka poleca AlgCompany”. Co się pewnie stanie?',
      options: [
        { text: 'Kurs skoczy, ale może potem wrócić', correct: true, explain: 'To tylko emocje - zysk firmy się nie zmienił, więc kurs z czasem wraca do wartości.' },
        { text: 'Zysk firmy na stałe wzrośnie', correct: false, explain: 'Polecenie influencera nie zmienia zysków. Na stałe kurs przesuwają newsy o wynikach.' },
      ],
    },
  ];
  readonly answers = signal<(number | null)[]>(this.quiz.map(() => null));
  readonly quizDone = computed(() => this.answers().every(a => a !== null));

  readonly seasonText = computed(() => {
    const v = this.store.seasonView();
    if (!v) return '';
    if (v.status === 'UPCOMING') return `Najbliższy sezon startuje za ${formatDuration(v.remainingMs)}.`;
    if (v.status === 'OPEN') return `Teraz trwa sezon ${v.season.number} - dzień ${v.day} z ${v.totalDays}. Możesz dołączyć od razu!`;
    if (v.status === 'BREAK') return `Teraz jest przerwa. Następny sezon startuje za ${formatDuration(v.remainingMs)}.`;
    return 'Ostatni sezon się zakończył - sprawdź ranking.';
  });

  ionViewWillEnter() {
    // ponowne wejście po ukończeniu - zacznij od początku
    if (this.step() === 'done') {
      this.restart();
    }
  }

  next() {
    if (this.index() < STEP_IDS.length - 1) {
      this.index.update(i => i + 1);
      if (this.step() === 'done') {
        this.store.completeTutorial();
      }
    }
  }

  back() {
    this.index.update(i => Math.max(0, i - 1));
  }

  restart() {
    this.index.set(0);
    this.answers.set(this.quiz.map(() => null));
  }

  answer(question: number, option: number) {
    if (this.answers()[question] !== null) return;
    this.answers.update(list => list.map((a, i) => (i === question ? option : a)));
  }

  finish() {
    this.store.completeTutorial();
    void this.router.navigate(['/tabs/tab2']);
  }
}
