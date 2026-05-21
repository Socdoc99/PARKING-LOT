import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LoadingController, ToastController } from '@ionic/angular';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
  loginForm!: FormGroup;
  showPassword = false;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email:    ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
    });
  }

  async onSubmit(): Promise<void> {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Iniciando sesión...',
      spinner: 'crescent',
      cssClass: 'pl-loading',
    });
    await loading.present();
    this.isLoading = true;

    this.authService.login(this.loginForm.value).subscribe({
      next: async () => {
        await loading.dismiss();
        this.authService.navigateByRole();
      },
      error: async (err) => {
        await loading.dismiss();
        this.isLoading = false;
        const msg = err.error?.detail || 'Correo o contraseña incorrectos.';
        await this.showToast(msg, 'danger');
      },
    });
  }

  togglePassword(): void { this.showPassword = !this.showPassword; }

  get emailCtrl()    { return this.loginForm.get('email'); }
  get passwordCtrl() { return this.loginForm.get('password'); }

  private async showToast(message: string, color: string): Promise<void> {
    const toast = await this.toastCtrl.create({
      message, color, duration: 3500, position: 'top',
      icon: color === 'danger' ? 'alert-circle' : 'checkmark-circle',
    });
    await toast.present();
  }
}
