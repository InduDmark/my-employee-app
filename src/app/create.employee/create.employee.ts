import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EmployeeService } from '../services/employee';
import { Employee } from '../models/employee';

@Component({
  selector: 'app-create.employee',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './create.employee.html',
  styleUrl: './create.employee.scss',
})
export class CreateEmployee {
  employee: Employee = {
    emp_id: 0,
    emp_name: '',
    emp_desig: '',
    emp_addr: '',
    emp_img: '',
    emp_cert: '',
    emp_phone: '',
    emp_email: '',
    emp_hiredate: new Date().toISOString().split('T')[0]
  };

  selectedImage: File | null = null; // 👈 Store the actual file
  selectedCert: File | null = null;  // 👈 Store the actual file
  loading: boolean = false;

  constructor(
    private employeeService: EmployeeService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  logout() {
    if (isPlatformBrowser(this.platformId)) {
        localStorage.clear();
        this.router.navigate(['/']);
    }
  }

  onSubmit() {
    this.loading = true;

    // 🏗️ Build FormData
    const formData = new FormData();
    
    // Append all employee fields
    Object.keys(this.employee).forEach(key => {
        const value = (this.employee as any)[key];
        formData.append(key, value);
    });

    // Append the actual files
    if (this.selectedImage) formData.append('imageFile', this.selectedImage);
    if (this.selectedCert) formData.append('certFile', this.selectedCert);

    this.employeeService.addEmployee(formData).subscribe({
      next: (res) => {
        alert('Employee added successfully!');
        this.router.navigate(['/employees']);
      },
      error: (err) => {
        console.error('SERVER ERROR:', err);
        // 🧪 Enhanced diagnostic alert
        const errorMsg = err.error?.message || err.message || 'Unknown Error';
        alert(`❌ Error adding employee!\nStatus: ${err.status}\nMessage: ${errorMsg}\n\nTIP: Check if you replaced the [HttpPost] in Visual Studio and RESTARTED the API.`);
        this.loading = false;
      }
    });
  }

  // 📝 NEW: File Upload Handlers
  onFileChange(event: any, type: 'img' | 'cert') {
    const file = event.target.files[0];
    if (file) {
      if (type === 'img') {
        this.selectedImage = file;
      } else {
        this.selectedCert = file;
      }
      
      // Still convert to Base64 ONLY for the screen preview!
      this.convertToBase64(file).then((base64String: string) => {
        if (type === 'img') {
          this.employee.emp_img = base64String;
        } else {
          this.employee.emp_cert = base64String;
        }
      });
    }
  }

  private convertToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  }
}
