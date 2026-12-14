import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

const PRIVACY_KEY = 'financa_hide_values';

@Injectable({
  providedIn: 'root',
})
export class PrivacyService {
  private hiddenSubject = new BehaviorSubject<boolean>(
    typeof localStorage !== 'undefined' && localStorage.getItem(PRIVACY_KEY) === 'true'
  );

  public readonly isHidden$ = this.hiddenSubject.asObservable();

  public get isHidden(): boolean {
    return this.hiddenSubject.value;
  }

  public toggle(): void {
    const next = !this.hiddenSubject.value;
    this.hiddenSubject.next(next);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PRIVACY_KEY, String(next));
    }
  }
}
