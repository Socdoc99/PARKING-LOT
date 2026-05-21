import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RefresherEventDetail } from '@ionic/angular';
import { AuthService } from '../../../core/services/auth.service';
import { ParkingService } from '../../../core/services/parking.service';
import { ParkingLot, VehicleType } from '../../../core/models/parking.model';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-parking-list',
  templateUrl: './parking-list.page.html',
  styleUrls: ['./parking-list.page.scss'],
})
export class ParkingListPage implements OnInit {
  lots: ParkingLot[] = [];
  allLots: ParkingLot[] = [];
  searchTerm = '';
  isLoading = true;
  selectedFilter: VehicleType | '' = '';
  currentUser: User | null = null;

  readonly filterOptions = [
    { value: '',     label: 'Todos',        icon: 'apps-outline' },
    { value: 'CAR',  label: 'Automóviles',  icon: 'car-outline'  },
    { value: 'MOTO', label: 'Motos',        icon: 'bicycle-outline' },
  ];

  constructor(
    private parkingService: ParkingService,
    private authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser;
    this.loadLots();
  }

  loadLots(vehicleType?: VehicleType): void {
    this.isLoading = true;
    this.parkingService.getLots(vehicleType).subscribe({
      next: (res) => {
        this.allLots = res.results;
        this.filterLotsLocal();
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; },
    });
  }

  filterLotsLocal(): void {
    if (!this.searchTerm.trim()) {
      this.lots = this.allLots;
    } else {
      const q = this.searchTerm.toLowerCase();
      this.lots = this.allLots.filter(lot => {
        return lot.name.toLowerCase().includes(q) ||
               lot.address.toLowerCase().includes(q) ||
               (lot.neighborhood && lot.neighborhood.toLowerCase().includes(q));
      });
    }
  }

  onSearchChange(event: any): void {
    this.searchTerm = event.detail.value || '';
    this.filterLotsLocal();
  }

  onFilterChange(value: string): void {
    this.selectedFilter = value as VehicleType | '';
    this.loadLots(value ? (value as VehicleType) : undefined);
  }


  doRefresh(event: CustomEvent<RefresherEventDetail>): void {
    this.parkingService.getLots(
      this.selectedFilter ? this.selectedFilter as VehicleType : undefined
    ).subscribe({
      next: (res) => {
        this.allLots = res.results;
        this.filterLotsLocal();
        event.detail.complete();
      },
      error: () => event.detail.complete(),
    });
  }

  goToDetail(lot: ParkingLot): void {
    this.router.navigate(['/conductor/parking-detail', lot.id]);
  }

  goToHistory(): void {
    this.router.navigate(['/conductor/history']);
  }

  logout(): void { this.authService.logout(); }

  getTotalAvailable(lot: ParkingLot): number {
    return lot.available_cars + lot.available_motorcycles;
  }

  getAvailabilityPercent(lot: ParkingLot): number {
    if (!lot.total_spaces) return 0;
    return Math.round((this.getTotalAvailable(lot) / lot.total_spaces) * 100);
  }

  getAvailabilityColor(lot: ParkingLot): string {
    const pct = this.getAvailabilityPercent(lot);
    if (pct > 50) return 'var(--pl-success)';
    if (pct > 20) return 'var(--pl-warning)';
    return 'var(--pl-danger)';
  }

  trackById(_: number, lot: ParkingLot): number { return lot.id; }
}
