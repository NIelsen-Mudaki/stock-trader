import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: ['MatCardModule'],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  passwordForm: FormGroup;
  currentUser: User | null = null;
  isEditing = false;
  isLoading = false;
  hideCurrentPassword = true;
  hideNewPassword = true;
  hideConfirmPassword = true;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {
    this.profileForm = this.formBuilder.group({
      first_name: ['', Validators.required],
      last_name: ['', Validators.required],
      phone_number: [''],
      date_of_birth: [''],
      risk_tolerance: ['medium']
    });

    this.passwordForm = this.formBuilder.group({
      old_password: ['', Validators.required],
      new_password: ['', [Validators.required, Validators.minLength(8)]],
      new_password_confirm: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit(): void {
    this.loadUserProfile();
  }

  loadUserProfile(): void {
    this.authService.currentUser.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.profileForm.patchValue({
          first_name: user.first_name,
          last_name: user.last_name,
          phone_number: user.phone_number || '',
          date_of_birth: user.date_of_birth || '',
          risk_tolerance: user.risk_tolerance || 'medium'
        });
      }
    });
  }

  passwordMatchValidator(form: FormGroup) {
    const newPassword = form.get('new_password');
    const confirmPassword = form.get('new_password_confirm');
    
    if (newPassword && confirmPassword && newPassword.value !== confirmPassword.value) {
      return { passwordMismatch: true };
    }
    return null;
  }

  onEdit(): void {
    this.isEditing = true;
  }

  onCancel(): void {
    this.isEditing = false;
    this.loadUserProfile();
  }

  onSave(): void {
    if (this.profileForm.valid) {
      this.isLoading = true;
      
      this.authService.updateProfile(this.profileForm.value).subscribe({
        next: () => {
          this.isLoading = false;
          this.isEditing = false;
          this.snackBar.open('Profile updated successfully!', 'Close', { duration: 3000 });
        },
        error: (error) => {
          this.isLoading = false;
          const errorMessage = error.error?.detail || 'Failed to update profile. Please try again.';
          this.snackBar.open(errorMessage, 'Close', { duration: 5000 });
        }
      });
    }
  }

  onChangePassword(): void {
    if (this.passwordForm.valid) {
      this.isLoading = true;
      
      this.authService.changePassword(this.passwordForm.value).subscribe({
        next: () => {
          this.isLoading = false;
          this.passwordForm.reset();
          this.snackBar.open('Password changed successfully!', 'Close', { duration: 3000 });
        },
        error: (error) => {
          this.isLoading = false;
          const errorMessage = error.error?.detail || 'Failed to change password. Please try again.';
          this.snackBar.open(errorMessage, 'Close', { duration: 5000 });
        }
      });
    }
  }

  getAccountStatusColor(status: string): string {
    switch (status) {
      case 'active': return 'positive';
      case 'pending': return 'warning';
      case 'suspended': return 'negative';
      default: return 'neutral';
    }
  }

  getVerificationStatusColor(status: string): string {
    switch (status) {
      case 'verified': return 'positive';
      case 'pending': return 'warning';
      case 'rejected': return 'negative';
      default: return 'neutral';
    }
  }
}