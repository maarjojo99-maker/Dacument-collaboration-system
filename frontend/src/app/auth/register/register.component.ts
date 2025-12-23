import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';

import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  username = '';
  password = '';
  role = 'User';

  constructor(private authService: AuthService, private router: Router) { }

  register() {
    this.authService.register(this.username, this.password, this.role).subscribe(
      response => {
        alert('Registration successful! Please login.');
        this.router.navigate(['/login']);
      },
      error => {
        alert(error.error?.message || 'Registration failed');
      }
    );
  }
}
