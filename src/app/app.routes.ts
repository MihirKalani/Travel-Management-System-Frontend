import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { LayoutComponent } from './shared/layout/layout.component';
import { LoginComponent } from './features/auth/login/login.component';
import { DashboardComponent } from './features/employee/dashboard/dashboard.component';
import { RequestFormComponent } from './features/employee/request-form/request-form.component';
import { MyRequestsComponent } from './features/employee/my-requests/my-requests.component';
import { ApprovalQueueComponent } from './features/manager/approval-queue/approval-queue.component';
import { ExpensePortalComponent } from './features/finance/expense-portal/expense-portal.component';
import { ReportDashboardComponent } from './features/finance/report-dashboard/report-dashboard.component';
import { EmployeeManagementComponent } from './features/admin/employee-management/employee-management.component';
import { PolicyManagementComponent } from './features/admin/policy-management/policy-management.component';
import { ProfileComponent } from './features/profile/profile.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        component: DashboardComponent
      },
      {
        path: 'request/new',
        component: RequestFormComponent,
        canActivate: [roleGuard],
        data: { roles: ['employee', 'manager'] }
      },
      {
        path: 'my-requests',
        component: MyRequestsComponent,
        canActivate: [roleGuard],
        data: { roles: ['employee', 'manager'] }
      },
      {
        path: 'approvals',
        component: ApprovalQueueComponent,
        canActivate: [roleGuard],
        data: { roles: ['manager', 'finance'] }
      },
      {
        path: 'expenses',
        component: ExpensePortalComponent,
        canActivate: [roleGuard],
        data: { roles: ['employee', 'manager', 'finance'] }
      },
      {
        path: 'reports',
        component: ReportDashboardComponent,
        canActivate: [roleGuard],
        data: { roles: ['finance', 'admin'] }
      },
      {
        path: 'admin/employees',
        component: EmployeeManagementComponent,
        canActivate: [roleGuard],
        data: { roles: ['admin'] }
      },
      {
        path: 'admin/policies',
        component: PolicyManagementComponent,
        canActivate: [roleGuard],
        data: { roles: ['admin'] }
      },
      {
        path: 'profile',
        component: ProfileComponent,
        canActivate: [roleGuard],
        data: { roles: ['employee', 'manager', 'finance', 'admin'] }
      }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
