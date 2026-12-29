import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { catchError, Observable, of } from 'rxjs';
import { Router } from '@angular/router';
import { MenuButton } from '../common-components/menu-button/menu-button';
import { Tournament } from '../../shared/models/tournament.model';
import { TournamentService } from '../../core/services/tournament.service';

@Component({
  selector: 'app-tournaments',
  imports: [CommonModule, MenuButton],
  templateUrl: './tournaments.html',
  styleUrl: './tournaments.css',
})
export class Tournaments implements OnInit {
  private router = inject(Router);
  tournaments$!: Observable<Tournament[]>;
  errorMsg = '';

  constructor(private tournamentSrv: TournamentService) {}

  ngOnInit(): void {
    this.getTournaments();
  }

  getTournaments(): void {
    this.errorMsg = '';
    this.tournaments$ = this.tournamentSrv.listTournaments().pipe(
      catchError((response) => {
        this.errorMsg = this.getApiErrorMessage(
          response,
          'Something was wrong trying to get the Tournament list.'
        );
        return of([]);
      })
    );
  }

  formatMatchDays(matchDays: String): string {
    const dayNames: Record<string, string> = {
      '1': 'Mon',
      '2': 'Tue',
      '3': 'Wed',
      '4': 'Thu',
      '5': 'Fri',
      '6': 'Sat',
      '7': 'Sun'
    };

    return String(matchDays)
      .split('')
      .filter(day => dayNames[day])
      .sort()
      .map(day => dayNames[day])
      .join('-');
  }

  addTournament(): void {
    this.router.navigate(['/tournament-form']);
  }

  modifyTournament(idTournament?: number): void {
    if (idTournament !== undefined && idTournament !== null) {
      this.router.navigate(['/edit-tournament', idTournament]);
    }
  }

  getTournamentId(tournament: Tournament): number | undefined {
    return tournament.idTournament ?? tournament.id_tournament;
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
}
