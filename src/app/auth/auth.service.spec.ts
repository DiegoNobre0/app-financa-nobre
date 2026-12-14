import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('persists token in localStorage when rememberMe=true and sessionStorage when false', () => {
    service.login('diego', 'pass123', true).subscribe();
    const req1 = httpMock.expectOne(`${environment.apiUrl}/login`);
    req1.flush({ token: 'tok-local' });
    expect(localStorage.getItem('financa_token')).toBe('tok-local');

    service.login('diego', 'pass123', false).subscribe();
    const req2 = httpMock.expectOne(`${environment.apiUrl}/login`);
    req2.flush({ token: 'tok-session' });
    expect(localStorage.getItem('financa_token')).toBeNull();
    expect(sessionStorage.getItem('financa_token')).toBe('tok-session');
  });
});
