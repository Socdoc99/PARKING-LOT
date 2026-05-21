import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, map } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { User, AuthTokens, LoginPayload, RegisterPayload } from '../models/user.model';

const TOKEN_KEY   = 'pl_access_token';
const REFRESH_KEY = 'pl_refresh_token';
const USER_KEY    = 'pl_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  // ── Estado reactivo del usuario autenticado ───────────────
  private userSubject = new BehaviorSubject<User | null>(this.loadStoredUser());
  public  user$       = this.userSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  // ── Getters ───────────────────────────────────────────────
  get currentUser(): User | null { return this.userSubject.value; }
  get isLoggedIn(): boolean      { return !!this.getAccessToken(); }
  get isConductor(): boolean     { return this.currentUser?.role === 'CONDUCTOR'; }
  get isParkingAdmin(): boolean  { return this.currentUser?.role === 'ADMIN'; }

  getAccessToken(): string | null  { return localStorage.getItem(TOKEN_KEY); }
  getRefreshToken(): string | null { return localStorage.getItem(REFRESH_KEY); }

  // ── Autenticación ─────────────────────────────────────────
  login(payload: LoginPayload): Observable<AuthTokens> {
    return this.http.post<AuthTokens>(`${this.apiUrl}/login/`, payload).pipe(
      tap((tokens) => this.storeSession(tokens))
    );
  }

  register(payload: RegisterPayload): Observable<any> {
    return this.http.post(`${this.apiUrl}/register/`, payload);
  }

  logout(): void {
    const refresh = this.getRefreshToken();
    if (refresh) {
      // Blacklist del token en el servidor (best-effort, no esperamos respuesta)
      this.http.post(`${this.apiUrl}/logout/`, { refresh }).subscribe({
        error: () => {} // Ignorar errores — igual limpiamos localmente
      });
    }
    this.clearSession();
    this.router.navigate(['/auth/login']);
  }

  refreshAccessToken(): Observable<{ access: string }> {
    return this.http.post<{ access: string }>(
      `${this.apiUrl}/token/refresh/`,
      { refresh: this.getRefreshToken() }
    ).pipe(
      tap(({ access }) => localStorage.setItem(TOKEN_KEY, access))
    );
  }

  getProfile(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/profile/`).pipe(
      tap((user) => {
        this.userSubject.next(user);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      })
    );
  }

  // ── Sesión ────────────────────────────────────────────────
  private storeSession(tokens: AuthTokens): void {
    localStorage.setItem(TOKEN_KEY,   tokens.access);
    localStorage.setItem(REFRESH_KEY, tokens.refresh);
    localStorage.setItem(USER_KEY,    JSON.stringify(tokens.user));
    this.userSubject.next(tokens.user);
  }

  private clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
    this.userSubject.next(null);
  }

  private loadStoredUser(): User | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  // ── Navegación post-login según rol ──────────────────────
  navigateByRole(): void {
    if (this.isParkingAdmin) {
      this.router.navigate(['/admin/dashboard']);
    } else {
      this.router.navigate(['/conductor/parking-list']);
    }
  }
}
