import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { TournamentCe } from './tournament-ce';
import { TournamentService } from '../../../core/services/tournament.service';
import { CategoryService } from '../../../core/services/category.service';

describe('TournamentCe', () => {
  let component: TournamentCe;
  let fixture: ComponentFixture<TournamentCe>;
  let router: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    router = { navigate: vi.fn(() => Promise.resolve(true)) };
    await TestBed.configureTestingModule({
      imports: [TournamentCe],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => null } } }
        },
        { provide: Router, useValue: router },
        { provide: TournamentService, useValue: { listTournaments: () => of([]), saveTournament: () => of({}) } },
        { provide: CategoryService, useValue: { listCategories: () => of([]) } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TournamentCe);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose backend save errors', () => {
    (component as any).tournamentSrv = {
      saveTournament: () => throwError(() => ({
        error: { msg: 'Tournament name already exists' }
      }))
    };
    component.tournament.tournamentName = 'Test Tournament';
    component.saveTournament();
    expect(component.errorMsg).toBe('Tournament name already exists');
  });

  it('should show a plain text 500 response body instead of Http failure text', () => {
    (component as any).tournamentSrv = {
      saveTournament: () => throwError(() => ({
        status: 500,
        message: 'Http failure response for http://localhost:8080/tournaments/save-tournament: 500 OK',
        error: 'The category league already has a tournament for the selected period.'
      }))
    };
    component.tournament.tournamentName = 'Test Tournament';
    component.saveTournament();
    expect(component.errorMsg).toBe(
      'The category league already has a tournament for the selected period.'
    );
  });

  it('should extract a JSON error message from the response body', () => {
    const message = component.getApiErrorMessage(
      { error: '{"message":"The category league already has a tournament for the selected period."}' },
      'Fallback'
    );
    expect(message).toBe('The category league already has a tournament for the selected period.');
  });

  it('should redirect to the tournament list after saving a new tournament', () => {
    (component as any).tournamentSrv = {
      saveTournament: () => of({ idTournament: 12, tournamentName: 'Test Tournament' })
    };
    component.tournament.tournamentName = 'Test Tournament';
    component.tournament.matchDays = '67';
    component.saveTournament();
    expect(router.navigate).toHaveBeenCalledWith(['/tournaments']);
  });

  it('should redirect to the tournament list after editing a tournament', () => {
    component.isEdit = true;
    (component as any).tournamentSrv = {
      saveTournament: () => of({ idTournament: 12, tournamentName: 'Test Tournament' })
    };
    component.tournament.tournamentName = 'Test Tournament';
    component.tournament.matchDays = '67';
    component.saveTournament();
    expect(router.navigate).toHaveBeenCalledWith(['/tournaments']);
  });
});
