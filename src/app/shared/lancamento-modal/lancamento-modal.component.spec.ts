import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { LancamentoModalComponent } from './lancamento-modal.component';

describe('LancamentoModalComponent', () => {
  let component: LancamentoModalComponent;
  let fixture: ComponentFixture<LancamentoModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LancamentoModalComponent],
      imports: [HttpClientTestingModule, ReactiveFormsModule, IonicModule.forRoot()],
    });
    fixture = TestBed.createComponent(LancamentoModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should parse Brazilian currency inputs accurately', () => {
    component.form.patchValue({ valorInput: '1.250,75' });
    expect(component.parseValor()).toBe(1250.75);

    component.form.patchValue({ valorInput: '89,90' });
    expect(component.parseValor()).toBe(89.9);
  });
});
