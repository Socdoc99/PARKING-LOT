import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { LoadingController, ToastController } from '@ionic/angular';
import { AuthService } from '../../../core/services/auth.service';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const pw  = control.get('password')?.value;
  const pw2 = control.get('password2')?.value;
  return pw && pw2 && pw !== pw2 ? { passwordMismatch: true } : null;
}

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
})
export class RegisterPage implements OnInit {
  registerForm!: FormGroup;
  showPassword  = false;
  showPassword2 = false;
  isLoading     = false;

  readonly roles = [
    { value: 'CONDUCTOR', label: '🚗 Soy Conductor',            desc: 'Busco y reservo cupos' },
    { value: 'ADMIN',     label: '🅿️ Soy Administrador',        desc: 'Gestiono mi parqueadero' },
  ];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
  ) {}

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      first_name: ['', [Validators.required, Validators.minLength(2)]],
      last_name:  ['', [Validators.required, Validators.minLength(2)]],
      email:      ['', [Validators.required, Validators.email]],
      phone:      ['', []],
      role:       ['CONDUCTOR', Validators.required],
      password:   ['', [Validators.required, Validators.minLength(8)]],
      password2:  ['', Validators.required],
    }, { validators: passwordMatchValidator });
  }

  async onSubmit(): Promise<void> {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Creando tu cuenta...',
      spinner: 'crescent',
    });
    await loading.present();
    this.isLoading = true;

    this.authService.register(this.registerForm.value).subscribe({
      next: async () => {
        await loading.dismiss();
        const toast = await this.toastCtrl.create({
          message: '✅ Cuenta creada. ¡Inicia sesión!',
          color: 'success',
          duration: 3000,
          position: 'top',
        });
        await toast.present();
        this.router.navigate(['/auth/login']);
      },
      error: async (err) => {
        await loading.dismiss();
        this.isLoading = false;
        const errors = err.error;
        let msg = 'Error al registrar. Intenta de nuevo.';
        if (errors?.email)    msg = `Email: ${errors.email[0]}`;
        if (errors?.password) msg = `Contraseña: ${errors.password[0]}`;
        await this.showToast(msg, 'danger');
      },
    });
  }

  get f() { return this.registerForm.controls; }
  get passwordsMismatch(): boolean {
    return this.registerForm.hasError('passwordMismatch') &&
           !!this.f['password2'].touched;
  }

  private async showToast(message: string, color: string): Promise<void> {
    const toast = await this.toastCtrl.create({
      message, color, duration: 4000, position: 'top',
    });
    await toast.present();
  }
}
