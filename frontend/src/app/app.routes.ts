import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { UserDashboardComponent } from './dashboard/user/user.component';
import { AdminDashboardComponent } from './dashboard/admin/admin.component';

export const routes: Routes = [
    { path: 'login', component: LoginComponent },
    { path: 'register', component: RegisterComponent },
    { path: 'dashboard', component: UserDashboardComponent },
    { path: 'admin', component: AdminDashboardComponent },
    { path: '', redirectTo: 'login', pathMatch: 'full' }
];
