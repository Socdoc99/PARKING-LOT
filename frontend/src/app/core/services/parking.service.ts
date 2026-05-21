import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ParkingLot, ParkingSpace, PaginatedResponse, VehicleType } from '../models/parking.model';

@Injectable({ providedIn: 'root' })
export class ParkingService {
  private readonly apiUrl = `${environment.apiUrl}/parking`;

  constructor(private http: HttpClient) {}

  // ── Conductor ──────────────────────────────────────────────

  getLots(vehicleType?: VehicleType): Observable<PaginatedResponse<ParkingLot>> {
    let params = new HttpParams();
    if (vehicleType) {
      params = params.set('vehicle_type', vehicleType);
    }
    return this.http.get<PaginatedResponse<ParkingLot>>(
      `${this.apiUrl}/lots/`, { params }
    );
  }

  getLotDetail(id: number): Observable<ParkingLot> {
    return this.http.get<ParkingLot>(`${this.apiUrl}/lots/${id}/`);
  }

  // ── Administrador ──────────────────────────────────────────

  getAdminLots(): Observable<PaginatedResponse<ParkingLot>> {
    return this.http.get<PaginatedResponse<ParkingLot>>(`${this.apiUrl}/admin/lots/`);
  }

  getAdminLotDetail(id: number): Observable<ParkingLot> {
    return this.http.get<ParkingLot>(`${this.apiUrl}/admin/lots/${id}/`);
  }

  createLot(data: Partial<ParkingLot>): Observable<ParkingLot> {
    return this.http.post<ParkingLot>(`${this.apiUrl}/admin/lots/`, data);
  }

  createSpace(lotId: number, data: Partial<ParkingSpace>): Observable<ParkingSpace> {
    return this.http.post<ParkingSpace>(
      `${this.apiUrl}/admin/lots/${lotId}/spaces/`, data
    );
  }

  updateSpaceStatus(spaceId: number, status: 0 | 1 | 2): Observable<any> {
    return this.http.patch(
      `${this.apiUrl}/admin/spaces/${spaceId}/status/`, { status }
    );
  }
}
