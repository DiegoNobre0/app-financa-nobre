import { NgModule } from '@angular/core';
import { AppComponent } from './app.component';
import { HomeComponent } from './home/home.component';
import { DialogContaFormComponent } from './home/dialog-conta-form/dialog-conta-form.component';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { MatCommonModule, MatNativeDateModule } from '@angular/material/core';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card'; // Já importado
import { MAT_DIALOG_DEFAULT_OPTIONS, MatDialogModule } from '@angular/material/dialog';
import { ReactiveFormsModule } from '@angular/forms'; // Já importado
import { MatFormFieldModule } from '@angular/material/form-field'; // Já importado
import { MatInputModule } from '@angular/material/input'; // Já importado
import { AuthInterceptor } from './auth/auth.interceptor';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table'; 
import { MatListModule } from '@angular/material/list'; 
import { MatTabsModule } from '@angular/material/tabs';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { NgChartsModule } from 'ng2-charts';

// --- 1. IMPORTE O PROFILECOMPONENT ---
import { ProfileComponent } from './profile/profile.component'; 
// --- 2. IMPORTE O SPINNER MODULE ---
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'; 

@NgModule({
 declarations: [
   AppComponent,
   HomeComponent,
   DialogContaFormComponent,
   ProfileComponent // --- 3. DECLARE O PROFILECOMPONENT ---
 ],
 imports: [
   BrowserModule,
   AppRoutingModule,
   MatCommonModule,
   BrowserAnimationsModule,
   HttpClientModule, 
   ReactiveFormsModule, // Verificado
   MatToolbarModule,
   MatIconModule,
   MatSidenavModule,
   MatButtonModule,
   MatCardModule, // Verificado
   MatDialogModule,
   MatFormFieldModule, // Verificado
   MatInputModule, // Verificado
   MatSelectModule,
   MatDatepickerModule,
   MatNativeDateModule,
   MatTableModule,
   MatListModule,
   MatCheckboxModule,
   MatTabsModule,
   MatPaginatorModule,
   MatSortModule,
   NgChartsModule,
   MatProgressSpinnerModule // --- 4. ADICIONE O SPINNER MODULE ---
 ],
 providers: [
   {
     provide: MAT_DIALOG_DEFAULT_OPTIONS,
     useValue: { hasBackdrop: true }
   },
   {
     provide: HTTP_INTERCEPTORS,
     useClass: AuthInterceptor,
     multi: true
   }
 ],
 bootstrap: [AppComponent]
})
export class AppModule { }