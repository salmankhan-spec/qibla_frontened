import { Routes } from '@angular/router';

import { DashboardComponent } from './features/dashboard/dashboard.component';
import { MasjidDetailsComponent } from './features/masjid-details/masjid-details.component';
import { LoginComponent } from './features/login/login.component';
import { AdminLoginComponent } from './features/admin-login/admin-login.component';
import { AdminSubmissionsComponent } from './features/admin-submissions/admin-submissions.component';
import { AdminShellComponent } from './features/admin-shell/admin-shell.component';
import { AdminDashboardComponent } from './features/admin-dashboard/admin-dashboard.component';
import { AdminImamsComponent } from './features/admin-imams/admin-imams.component';
import { StaffPanelComponent } from './features/staff-panel/staff-panel.component';
import { SubmitMasjidComponent } from './features/submit-masjid/submit-masjid.component';
import { requireRoles } from './core/guards/role.guard';

export const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'masjid/:id', component: MasjidDetailsComponent },
  { path: 'submit', component: SubmitMasjidComponent },
  { path: 'login', component: LoginComponent },
  {
    path: 'admin',
    children: [
      { path: 'login', component: AdminLoginComponent },
      {
        path: '',
        component: AdminShellComponent,
        canActivate: [requireRoles(['super_admin', 'local_admin'], '/admin/login')],
        children: [
          { path: '', component: AdminDashboardComponent },
          { path: 'submissions', component: AdminSubmissionsComponent },
          { path: 'imams', component: AdminImamsComponent },
        ],
      },
    ],
  },
  { path: 'staff', component: StaffPanelComponent, canActivate: [requireRoles(['imam', 'moazzin'])] },
  { path: '**', redirectTo: '' },
];
