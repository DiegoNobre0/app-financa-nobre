import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogContaFormComponent } from './dialog-conta-form.component';

describe('DialogContaFormComponent', () => {
  let component: DialogContaFormComponent;
  let fixture: ComponentFixture<DialogContaFormComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DialogContaFormComponent]
    });
    fixture = TestBed.createComponent(DialogContaFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
