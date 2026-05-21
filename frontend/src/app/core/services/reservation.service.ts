import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Reservation,
  CreateReservationPayload,
  ReservationStatus,
} from '../models/reservation.model';
import { PaginatedResponse } from '../models/parking.model';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly apiUrl = `${environment.apiUrl}/reservations`;

  constructor(private http: HttpClient) {}

  create(payload: CreateReservationPayload): Observable<{ message: string; reservation: Reservation }> {
    return this.http.post<{ message: string; reservation: Reservation }>(
      `${this.apiUrl}/`, payload
    );
  }

  getHistory(status?: ReservationStatus): Observable<PaginatedResponse<Reservation>> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<PaginatedResponse<Reservation>>(
      `${this.apiUrl}/history/`, { params }
    );
  }

  getDetail(id: number): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.apiUrl}/${id}/`);
  }

  cancel(id: number): Observable<{ message: string; reservation: Reservation }> {
    return this.http.post<{ message: string; reservation: Reservation }>(
      `${this.apiUrl}/${id}/cancel/`, {}
    );
  }

  getAdminHistory(): Observable<PaginatedResponse<Reservation>> {
    return this.http.get<PaginatedResponse<Reservation>>(`${this.apiUrl}/admin/history/`);
  }
}

