import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { CategoryService } from '../../../core/services/category.service';
import { TournamentService } from '../../../core/services/tournament.service';
import { Category } from '../../../shared/models/category.model';
import { Tournament } from '../../../shared/models/tournament.model';
import { NavButton } from '../../common-components/nav-button/nav-button';

@Component({
  selector: 'app-tournament-ce',
  imports: [CommonModule, FormsModule, NavButton],
  templateUrl: './tournament-ce.html',
  styleUrl: './tournament-ce.css',
})
export class TournamentCe implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  tournament: Tournament = {
    idCategoryLeague: {} as Category,
    tournamentName: '',
    startDate: '',
    endDate: '',
    matchDays: ''
  };

  categories$!: Observable<Category[]>;
  categories: Category[] = [];
  selectedMatchDays = new Set<number>();
  isEdit = false;
  successMsg = '';
  errorMsg = '';

  matchDayOptions = [
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' },
    { value: 7, label: 'Sunday' }
  ];

  constructor(
    private tournamentSrv: TournamentService,
    private categorySrv: CategoryService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.errorMsg = '';
    this.categorySrv.listCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
        this.categories$ = of(categories);
      },
      error: (response) => {
        this.errorMsg = this.getApiErrorMessage(
          response,
          'Something was wrong trying to load Category League options.'
        );
        this.cd.detectChanges();
      }
    });

    const id = this.route.snapshot.paramMap.get('idTournament');
    if (id) {
      this.isEdit = true;
      this.loadTournament(+id);
    }
  }

  loadTournament(idTournament: number): void {
    this.tournamentSrv.listTournaments().subscribe({
      next: (tournaments) => {
        const tournament = tournaments.find(item =>
          (item.idTournament ?? item.id_tournament) === idTournament
        );
        if (tournament) {
          this.tournament = { ...tournament };
          this.selectedMatchDays = new Set(
            String(tournament.matchDays).split('').map(Number).filter(day => day >= 1 && day <= 7)
          );
          this.updateMatchDays();
          this.cd.detectChanges();
        } else {
          this.errorMsg = 'Tournament not found.';
        }
      },
      error: (response) => {
        this.errorMsg = this.getApiErrorMessage(
          response,
          'Something was wrong trying to get Tournament information.'
        );
        this.cd.detectChanges();
      }
    });
  }

  saveTournament(): void {
    this.errorMsg = '';
    this.successMsg = '';
    this.updateMatchDays();

    if (this.tournament.startDate && this.tournament.endDate &&
      this.tournament.endDate < this.tournament.startDate) {
      this.errorMsg = 'End Date must be greater than or equal to Start Date.';
      return;
    }

    this.tournamentSrv.saveTournament(this.tournament).subscribe({
      next: (savedTournament) => {
        this.tournament = { ...savedTournament };
        this.successMsg = 'Tournament saved successfully!';
        this.router.navigate(['/tournaments']);
      },
      error: (response) => {
        this.successMsg = '';
        this.errorMsg = this.getApiErrorMessage(
          response,
          'Something was wrong trying to save the Tournament. Please contact your support.'
        );
        this.cd.detectChanges();
      }
    });
  }

  toggleMatchDay(day: number, checked: boolean): void {
    if (checked) {
      this.selectedMatchDays.add(day);
    } else {
      this.selectedMatchDays.delete(day);
    }
    this.updateMatchDays();
  }

  isMatchDaySelected(day: number): boolean {
    return this.selectedMatchDays.has(day);
  }

  compareCategory(category1: Category, category2: Category): boolean {
    return category1 && category2
      ? category1.idCategoryLeague === category2.idCategoryLeague
      : category1 === category2;
  }

  onCategoryChange(categoryId: number | string): void {
    const category = this.categories.find(item =>
      item.idCategoryLeague === Number(categoryId)
    );
    if (category) {
      this.tournament.idCategoryLeague = category;
    }
  }

  getApiErrorMessage(response: any, fallback: string): string {
    const candidates = [
      response?.error?.msg,
      response?.error?.message,
      response?.error?.detail,
      response?.error?.error,
      typeof response?.error === 'string' ? response.error : null,
      response?.body?.msg,
      response?.body?.message,
      response?.body?.detail,
      typeof response?.body === 'string' ? response.body : null
    ];

    for (const candidate of candidates) {
      const message = this.extractApiErrorMessage(candidate);
      if (message) {
        return message;
      }
    }

    return fallback;
  }

  private extractApiErrorMessage(candidate: unknown): string | null {
    if (typeof candidate !== 'string') {
      return null;
    }

    const message = candidate.trim();
    if (!message) {
      return null;
    }

    if (message.startsWith('{') || message.startsWith('[')) {
      try {
        const parsed = JSON.parse(message);
        return this.extractApiErrorMessage(parsed?.msg)
          ?? this.extractApiErrorMessage(parsed?.message)
          ?? this.extractApiErrorMessage(parsed?.detail)
          ?? this.extractApiErrorMessage(parsed?.error);
      } catch {
        return message;
      }
    }

    return message;
  }

  private updateMatchDays(): void {
    this.tournament.matchDays = Array.from(this.selectedMatchDays)
      .sort((a, b) => a - b)
      .join('');
  }
}
