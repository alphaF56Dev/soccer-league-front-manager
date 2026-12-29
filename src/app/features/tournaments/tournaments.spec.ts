import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { Tournaments } from './tournaments';
import { TournamentService } from '../../core/services/tournament.service';

describe('Tournaments', () => {
  let component: Tournaments;
  let fixture: ComponentFixture<Tournaments>;
  let router: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    router = { navigate: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [Tournaments],
      providers: [
        {
          provide: TournamentService,
          useValue: { listTournaments: () => of([]) }
        },
        { provide: Router, useValue: router }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Tournaments);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should format match day codes', () => {
    expect(component.formatMatchDays('67')).toBe('Sat-Sun');
  });

  it('should navigate to tournament edit route', () => {
    component.modifyTournament(12);
    expect(router.navigate).toHaveBeenCalledWith(['/edit-tournament', 12]);
  });

  it('should support the tournament id field returned by the API', () => {
    expect(component.getTournamentId({ id_tournament: 12 } as any)).toBe(12);
  });

  it('should expose backend list errors', async () => {
    (component as any).tournamentSrv = {
      listTournaments: () => throwError(() => ({ error: { msg: 'Unable to load tournaments' } }))
    };
    component.getTournaments();
    component.tournaments$.subscribe();
    expect(component.errorMsg).toBe('Unable to load tournaments');
  });
});
