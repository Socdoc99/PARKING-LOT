// ── Estados de cupo ────────────────────────────────────────
export type SpaceStatus = 0 | 1 | 2;  // 0=Disponible, 1=Reservado, 2=Ocupado
export type VehicleType = 'CAR' | 'MOTO';
export type LotVehicleType = 'CAR' | 'MOTO' | 'BOTH';

export interface ParkingSpace {
  id: number;
  space_number: string;
  vehicle_type: VehicleType;
  vehicle_type_label: string;
  status: SpaceStatus;
  status_label: string;
  updated_at: string;
}

export interface ParkingLot {
  id: number;
  name: string;
  address: string;
  neighborhood: string;
  city: string;
  phone: string;
  vehicle_type: LotVehicleType;
  vehicle_type_label: string;
  total_spaces: number;
  available_cars: number;
  available_motorcycles: number;
  owner_name: string;
  is_active: boolean;
  spaces?: ParkingSpace[];
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
