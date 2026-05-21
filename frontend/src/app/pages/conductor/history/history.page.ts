import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { ReservationService } from '../../../core/services/reservation.service';
import { Reservation, ReservationStatus } from '../../../core/models/reservation.model';

@Component({
  selector: 'app-history',
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
})
export class HistoryPage implements OnInit {
  reservations: Reservation[] = [];
  isLoading = true;
  selectedStatus: ReservationStatus | '' = '';

  readonly statusOptions: { value: ReservationStatus | ''; label: string }[] = [
    { value: '',          label: 'Todas' },
    { value: 'CONFIRMED', label: 'Confirmadas' },
    { value: 'COMPLETED', label: 'Completadas' },
    { value: 'CANCELLED', label: 'Canceladas' },
  ];

  constructor(
    private reservationService: ReservationService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
  ) {}

  ngOnInit(): void { this.loadHistory(); }

  loadHistory(): void {
    this.isLoading = true;
    this.reservationService.getHistory(
      this.selectedStatus || undefined
    ).subscribe({
      next: (res) => { this.reservations = res.results; this.isLoading = false; },
      error: () => { this.isLoading = false; },
    });
  }

  onStatusChange(val: string): void {
    this.selectedStatus = val as ReservationStatus | '';
    this.loadHistory();
  }

  async cancelReservation(res: Reservation): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: '¿Cancelar Reserva?',
      message: `Reserva <strong>${res.reservation_code}</strong>. El cupo quedará libre.`,
      buttons: [
        { text: 'No', role: 'cancel' },
        { text: 'Sí, cancelar', handler: () => this.doCancel(res.id) },
      ],
      cssClass: 'pl-alert',
    });
    await alert.present();
  }

  private doCancel(id: number): void {
    this.reservationService.cancel(id).subscribe({
      next: async (response) => {
        this.loadHistory();
        const toast = await this.toastCtrl.create({
          message: `Reserva ${response.reservation.reservation_code} cancelada.`,
          color: 'warning', duration: 3000, position: 'top',
        });
        await toast.present();
      },
      error: async () => {
        const toast = await this.toastCtrl.create({
          message: 'No se pudo cancelar la reserva.', color: 'danger',
          duration: 3000, position: 'top',
        });
        await toast.present();
      },
    });
  }

  getBadgeClass(status: ReservationStatus): string {
    const map: Record<ReservationStatus, string> = {
      CONFIRMED: 'pl-badge--confirmed',
      COMPLETED: 'pl-badge--completed',
      CANCELLED: 'pl-badge--cancelled',
      PENDING:   'pl-badge--reserved',
    };
    return map[status] || '';
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('es-CO', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }

  trackById(_: number, r: Reservation): number { return r.id; }
}
