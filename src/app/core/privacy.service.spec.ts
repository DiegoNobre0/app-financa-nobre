import { TestBed } from '@angular/core/testing';
import { PrivacyService } from './privacy.service';

describe('PrivacyService', () => {
  let service: PrivacyService;

  beforeEach(() => {
    localStorage.removeItem('financa_hide_values');
    TestBed.configureTestingModule({});
    service = TestBed.inject(PrivacyService);
  });

  it('should toggle and persist privacy flag', () => {
    expect(service.isHidden).toBeFalse();
    service.toggle();
    expect(service.isHidden).toBeTrue();
    expect(localStorage.getItem('financa_hide_values')).toBe('true');
  });
});
