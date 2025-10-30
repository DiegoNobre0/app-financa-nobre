import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TarefasPageComponent } from './tarefas-page.component';

describe('TarefasPageComponent', () => {
  let component: TarefasPageComponent;
  let fixture: ComponentFixture<TarefasPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TarefasPageComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TarefasPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
