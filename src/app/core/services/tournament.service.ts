import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Tournament } from '../../shared/models/tournament.model';

@Injectable({ providedIn: 'root' })
export class TournamentService {
  private apiUrl = environment.apiUrl + 'tournaments/';

  constructor(private http: HttpClient) {}

  listTournaments(): Observable<Tournament[]> {
    return this.http.get<Tournament[]>(`${this.apiUrl}list-tournaments`);
  }

  saveTournament(tournament: Tournament): Observable<Tournament> {
    return this.http.post<Tournament>(`${this.apiUrl}save-tournament`, tournament);
  }
}
