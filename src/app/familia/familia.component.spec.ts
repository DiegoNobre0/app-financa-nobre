import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { ServiceWorkerModule } from '@angular/service-worker';
import { IonicModule } from '@ionic/angular';
import { SharedModule } from '../shared/shared.module';
import { UserService } from '../user.service';
import { FamiliaComponent } from './familia.component';

describe('FamiliaComponent', () => {
  let component: FamiliaComponent;
  let fixture: ComponentFixture<FamiliaComponent>;
  let userService: UserService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FamiliaComponent],
      imports: [
        HttpClientTestingModule,
        ReactiveFormsModule,
        RouterTestingModule,
        IonicModule.forRoot(),
        ServiceWorkerModule.register('ngsw-worker.js', { enabled: false }),
        SharedModule,
      ],
    });
    userService = TestBed.inject(UserService);
    fixture = TestBed.createComponent(FamiliaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('hydrates family members and invite code from UserService', () => {
    userService.setUser({
      id: 'u1',
      name: 'diego',
      email: 'diego@nobre.app',
      displayName: 'Diego',
      avatarColor: '#0F172A',
      familyRole: 'OWNER',
      notifyPartnerActivity: true,
      familyId: 'f1',
      family: {
        id: 'f1',
        name: 'Família Nobre',
        inviteCode: 'FAM-ABCD12',
        members: [
          {
            id: 'u1',
            name: 'diego',
            displayName: 'Diego',
            avatarColor: '#0F172A',
            familyRole: 'OWNER',
          },
          {
            id: 'u2',
            name: 'maria',
            displayName: 'Maria',
            avatarColor: '#0EA5E9',
            familyRole: 'MEMBER',
          },
        ],
      },
    });
    fixture.detectChanges();

    expect(component.family?.inviteCode).toBe('FAM-ABCD12');
    expect(component.family?.members.length).toBe(2);
  });
});
