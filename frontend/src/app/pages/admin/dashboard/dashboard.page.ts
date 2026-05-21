import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { AuthService } from '../../../core/services/auth.service';
import { ParkingService } from '../../../core/services/parking.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { ParkingLot, ParkingSpace } from '../../../core/models/parking.model';
import { Reservation } from '../../../core/models/reservation.model';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
})
export class DashboardPage implements OnInit {
  lots: ParkingLot[] = [];
  selectedLot?: ParkingLot;
  currentUser: User | null = null;
  isLoading = true;
  isUpdating = false;

  // Segmentación para subpantallas en el Dashboard
  activeSegment: 'metrics' | 'spaces' | 'reservations' = 'metrics';
  adminReservations: Reservation[] = [];
  occupiedToday = 0;
  estimatedEarnings = 0;

  constructor(
    private authService: AuthService,
    private parkingService: ParkingService,
    private reservationService: ReservationService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser;
    this.loadMyLots();
    this.loadAdminHistory();
  }

  loadMyLots(): void {
    this.isLoading = true;
    this.parkingService.getAdminLots().subscribe({
      next: (res) => {
        this.lots = res.results;
        if (this.lots.length > 0 && !this.selectedLot) {
          this.selectedLot = this.lots[0];
        }
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; },
    });
  }

  loadAdminHistory(): void {
    this.reservationService.getAdminHistory().subscribe({
      next: (res) => {
        this.adminReservations = res.results;
        this.calculateMetrics();
      },
    });
  }

  calculateMetrics(): void {
    const today = new Date().toDateString();
    const todayReservations = this.adminReservations.filter(r => {
      return new Date(r.created_at).toDateString() === today;
    });

    this.occupiedToday = todayReservations.filter(r => r.status !== 'CANCELLED').length;

    // Tarifa simulada: $4,000 COP Auto, $2,000 COP Moto por reserva confirmada o completada
    this.estimatedEarnings = todayReservations
      .filter(r => r.status === 'COMPLETED' || r.status === 'CONFIRMED')
      .reduce((acc, r) => {
        const rate = r.space_detail.vehicle_type === 'MOTO' ? 2000 : 4000;
        return acc + rate;
      }, 0);
  }

  selectLot(lot: ParkingLot): void {
    this.selectedLot = lot;
  }

  reloadSelectedLot(): void {
    if (!this.selectedLot) return;
    this.parkingService.getAdminLotDetail(this.selectedLot.id).subscribe({
      next: (lot) => {
        this.selectedLot = lot;
        const idx = this.lots.findIndex(l => l.id === lot.id);
        if (idx !== -1) this.lots[idx] = lot;
      },
    });
    this.loadAdminHistory();
  }


  async changeStatus(space: ParkingSpace, newStatus: 0 | 1 | 2): Promise<void> {
    const labels = ['Disponible', 'Reservado', 'Ocupado'];
    const colors = ['success', 'warning', 'danger'];

    const alert = await this.alertCtrl.create({
      header: 'Cambiar Estado',
      message: `Cupo <strong>${space.space_number}</strong>: marcar como <strong>${labels[newStatus]}</strong>?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Confirmar',
          handler: () => this.doStatusUpdate(space.id, newStatus, labels[newStatus]),
        },
      ],
      cssClass: 'pl-alert',
    });
    await alert.present();
  }

  async toggleSpaceStatus(space: ParkingSpace, event: any): Promise<void> {
    const isChecked = event.detail.checked;
    const currentStatus = space.status;
    const newStatus = isChecked ? 2 : 0;

    if (currentStatus === 1) {
      const toast = await this.toastCtrl.create({
        message: '⚠️ Este cupo está RESERVADO. Libérelo o márquelo como Ocupado usando los botones.',
        color: 'warning',
        duration: 3000,
        position: 'top',
      });
      await toast.present();
      // Restaurar estado visual del toggle
      event.target.checked = false;
      return;
    }

    if (currentStatus === newStatus) return;

    this.doStatusUpdate(space.id, newStatus, newStatus === 2 ? 'Mantenimiento / Ocupado' : 'Disponible');
  }


  private doStatusUpdate(spaceId: number, status: 0 | 1 | 2, label: string): void {
    this.isUpdating = true;
    this.parkingService.updateSpaceStatus(spaceId, status).subscribe({
      next: async () => {
        this.isUpdating = false;
        this.reloadSelectedLot();
        const toast = await this.toastCtrl.create({
          message: `✅ Cupo marcado como ${label}`,
          color: 'success', duration: 2500, position: 'top',
        });
        await toast.present();
      },
      error: async (err) => {
        this.isUpdating = false;
        const msg = err.error?.status?.[0] || 'No se pudo actualizar el estado.';
        const toast = await this.toastCtrl.create({
          message: `⚠️ ${msg}`, color: 'danger', duration: 3000, position: 'top',
        });
        await toast.present();
      },
    });
  }

  get stats() {
    const spaces = this.selectedLot?.spaces || [];
    return {
      total:     spaces.length,
      available: spaces.filter(s => s.status === 0).length,
      reserved:  spaces.filter(s => s.status === 1).length,
      occupied:  spaces.filter(s => s.status === 2).length,
    };
  }

  logout(): void { this.authService.logout(); }

  getStatusClass(status: number): string { return ['available', 'reserved', 'occupied'][status] || ''; }
  getStatusLabel(status: number): string { return ['Disponible', 'Reservado', 'Ocupado'][status] || ''; }
  getStatusIcon(status: number):  string { return ['checkmark-circle', 'time', 'close-circle'][status] || ''; }

  getNextStatuses(current: number): { label: string; value: 0 | 1 | 2; icon: string }[] {
    const all = [
      { label: 'Disponible', value: 0 as const, icon: 'checkmark-circle-outline' },
      { label: 'Ocupado',    value: 2 as const, icon: 'close-circle-outline' },
      { label: 'Disponible', value: 0 as const, icon: 'checkmark-circle-outline' },
    ];
    // Retorna solo transiciones válidas
    const transitions: Record<number, { label: string; value: 0|1|2; icon: string }[]> = {
      0: [{ label: 'Marcar Ocupado', value: 2, icon: 'close-circle-outline' }],
      1: [
        { label: 'Marcar Ocupado',    value: 2, icon: 'close-circle-outline' },
        { label: 'Liberar Cupo',      value: 0, icon: 'checkmark-circle-outline' },
      ],
      2: [{ label: 'Liberar Cupo', value: 0, icon: 'checkmark-circle-outline' }],
    };
    return transitions[current] || [];
  }

  trackById(_: number, item: { id: number }): number { return item.id; }
}
