import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertController, LoadingController, ModalController, ToastController } from '@ionic/angular';
import { ParkingService } from '../../../core/services/parking.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { ParkingLot, ParkingSpace, VehicleType } from '../../../core/models/parking.model';

@Component({
  selector: 'app-parking-detail',
  templateUrl: './parking-detail.page.html',
  styleUrls: ['./parking-detail.page.scss'],
})
export class ParkingDetailPage implements OnInit {
  lot?: ParkingLot;
  isLoading = true;
  isReserving = false;

  // Formulario de reserva (inline modal)
  reserveForm!: FormGroup;
  selectedSpace?: ParkingSpace;
  showReserveForm = false;

  // Filtro de cupos
  spaceFilter: VehicleType | '' = '';

  constructor(
    private route: ActivatedRoute,
    private parkingService: ParkingService,
    private reservationService: ReservationService,
    private fb: FormBuilder,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
  ) {}

  ngOnInit(): void {
    this.reserveForm = this.fb.group({
      vehicle_plate: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9]{3,7}$/)]],
      notes: [''],
    });

    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadDetail(id);
  }

  loadDetail(id: number): void {
    this.parkingService.getLotDetail(id).subscribe({
      next: (lot) => { this.lot = lot; this.isLoading = false; },
      error: () => { this.isLoading = false; },
    });
  }

  get filteredSpaces(): ParkingSpace[] {
    if (!this.lot?.spaces) return [];
    return this.spaceFilter
      ? this.lot.spaces.filter(s => s.vehicle_type === this.spaceFilter)
      : this.lot.spaces;
  }

  selectSpace(space: ParkingSpace): void {
    if (space.status !== 0) return;
    this.selectedSpace = space;
    this.showReserveForm = true;
    this.reserveForm.reset();
  }

  closeForm(): void {
    this.showReserveForm = false;
    this.selectedSpace = undefined;
  }

  async confirmReservation(): Promise<void> {
    if (this.reserveForm.invalid) {
      this.reserveForm.markAllAsTouched();
      return;
    }

    const alert = await this.alertCtrl.create({
      header: '¿Confirmar Reserva?',
      message: `Cupo <strong>${this.selectedSpace?.space_number}</strong> en <strong>${this.lot?.name}</strong>`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Reservar', handler: () => this.doReserve() },
      ],
      cssClass: 'pl-alert',
    });
    await alert.present();
  }

  private async doReserve(): Promise<void> {
    if (!this.selectedSpace) return;

    const loading = await this.loadingCtrl.create({ message: 'Procesando reserva...', spinner: 'crescent' });
    await loading.present();
    this.isReserving = true;

    this.reservationService.create({
      space_id: this.selectedSpace.id,
      vehicle_plate: this.reserveForm.value.vehicle_plate,
      notes: this.reserveForm.value.notes,
    }).subscribe({
      next: async (res) => {
        await loading.dismiss();
        this.isReserving = false;
        this.closeForm();
        // Recargar el detalle para reflejar el nuevo estado del cupo
        this.loadDetail(this.lot!.id);
        const toast = await this.toastCtrl.create({
          message: `✅ Reserva ${res.reservation.reservation_code} confirmada`,
          color: 'success', duration: 4000, position: 'top',
        });
        await toast.present();
      },
      error: async (err) => {
        await loading.dismiss();
        this.isReserving = false;
        const msg = err.error?.detail || 'Error al reservar. Intenta de nuevo.';
        const toast = await this.toastCtrl.create({
          message: `⚠️ ${msg}`, color: 'danger', duration: 4000, position: 'top',
        });
        await toast.present();
      },
    });
  }

  getStatusClass(status: number): string {
    return ['available', 'reserved', 'occupied'][status] || '';
  }

  getStatusLabel(status: number): string {
    return ['Disponible', 'Reservado', 'Ocupado'][status] || '';
  }

  getStatusIcon(status: number): string {
    return ['checkmark-circle', 'time', 'close-circle'][status] || '';
  }
}
