import { ParkingSpace } from './parking.model';

export type ReservationStatus = 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'PENDING';

export interface Reservation {
  id: number;
  reservation_code: string;
  status: ReservationStatus;
  status_label: string;
  space_detail: ParkingSpace;
  parking_lot_name: string;
  parking_lot_address: string;
  vehicle_plate: string;
  notes: string;
  user_name: string;
  created_at: string;
  updated_at: string;
}

export interface CreateReservationPayload {
  space_id: number;
  vehicle_plate?: string;
  notes?: string;
}
