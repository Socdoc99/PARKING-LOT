import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { ParkingDetailPage } from './parking-detail.page';

@NgModule({
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule, IonicModule,
    RouterModule.forChild([{ path: '', component: ParkingDetailPage }]),
  ],
  declarations: [ParkingDetailPage],
})
export class ParkingDetailPageModule {}
