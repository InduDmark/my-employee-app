import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common'; // 👈 Added
import { environment } from '../../environments/environment';
import { User } from '../models/user';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  user = {
    username: '',
    password: ''
  };

  constructor(
    private http: HttpClient, 
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object // 👈 Inject PLATFORM_ID
  ) { }
  
  onLogin() {
    const { username, password } = this.user;
    
    // 🛡️ Only access localStorage in the browser
    if (!isPlatformBrowser(this.platformId)) return;

    // 1. Hardcoded check for Admin (superuser)
    if (username === 'admin' && password === 'Dmark@2026') {
      localStorage.setItem('user_type', 'superuser');
      localStorage.setItem('user_name', 'Admin');
      alert('Welcome Admin (Superuser)!');
      this.router.navigate(['/employees']);
    }
    // 2. Hardcoded check for Employee (localuser)
    else if (username === 'employee' && password === 'Dmark') {
      localStorage.setItem('user_type', 'localuser');
      localStorage.setItem('user_name', 'Employee');
      alert('WELCOME TO DMARK (Localuser)!');
      this.router.navigate(['/employees']);
    }
    // 3. Fails for everything else
    else {
      alert('Invalid credentials');
    }
  }
}
