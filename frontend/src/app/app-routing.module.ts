import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard, ConductorGuard, AdminGuard, PublicGuard } from './core/guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'auth/login', pathMatch: 'full' },

  // ── Autenticación (pública) ──────────────────────────────
  {
    path: 'auth',
    canActivate: [PublicGuard],
    children: [
      {
        path: 'login',
        loadChildren: () => import('./pages/auth/login/login.module').then(m => m.LoginPageModule),
      },
      {
        path: 'register',
        loadChildren: () => import('./pages/auth/register/register.module').then(m => m.RegisterPageModule),
      },
    ],
  },

  // ── Conductor ────────────────────────────────────────────
  {
    path: 'conductor',
    canActivate: [AuthGuard, ConductorGuard],
    children: [
      {
        path: 'parking-list',
        loadChildren: () => import('./pages/conductor/parking-list/parking-list.module').then(m => m.ParkingListPageModule),
      },
      {
        path: 'parking-detail/:id',
        loadChildren: () => import('./pages/conductor/parking-detail/parking-detail.module').then(m => m.ParkingDetailPageModule),
      },
      {
        path: 'history',
        loadChildren: () => import('./pages/conductor/history/history.module').then(m => m.HistoryPageModule),
      },
      { path: '', redirectTo: 'parking-list', pathMatch: 'full' },
    ],
  },

  // ── Administrador ────────────────────────────────────────
  {
    path: 'admin',
    canActivate: [AuthGuard, AdminGuard],
    children: [
      {
        path: 'dashboard',
        loadChildren: () => import('./pages/admin/dashboard/dashboard.module').then(m => m.DashboardPageModule),
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },

  // ── Fallback ─────────────────────────────────────────────
  { path: '**', redirectTo: 'auth/login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
