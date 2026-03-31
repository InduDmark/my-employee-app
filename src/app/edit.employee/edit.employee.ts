import { Component, OnInit, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EmployeeService } from '../services/employee';
import { Employee } from '../models/employee';
import { environment } from '../../environments/environment'; // 👈 Added

@Component({
  selector: 'app-edit.employee',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './edit.employee.html',
  styleUrl: './edit.employee.scss',
})
export class EditEmployee implements OnInit {
  employee: Employee = {
    emp_id: 0,
    emp_name: '',
    emp_desig: '',
    emp_addr: '',
    emp_img: '',
    emp_cert: '',
    emp_phone: '',
    emp_email: '',
    emp_hiredate: ''
  };

  selectedImage: File | null = null;
  selectedCert: File | null = null;
  loading: boolean = true;
  saving: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private employeeService: EmployeeService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  logout() {
    if (isPlatformBrowser(this.platformId)) {
        localStorage.clear();
        this.router.navigate(['/']);
    }
  }

  ngOnInit() {
    const empId = this.route.snapshot.paramMap.get('emp_id');
    if (empId) {
      this.loadEmployee(Number(empId));
    }
  }

  loadEmployee(id: number) {
    this.employeeService.getEmployeeById(id).subscribe({
      next: (data) => {
        this.employee = data;
        // Strip out any time part from hiredate for the date input
        if (this.employee.emp_hiredate) {
            this.employee.emp_hiredate = this.employee.emp_hiredate.split('T')[0];
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading employee:', err);
        alert('Error loading employee data.');
        this.router.navigate(['/employees']);
      }
    });
  }

  onFileChange(event: any, type: 'img' | 'cert') {
    const file = event.target.files[0];
    if (file) {
      if (type === 'img') {
        this.selectedImage = file;
      } else {
        this.selectedCert = file;
      }
      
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

  onSubmit() {
    this.saving = true;
    
    const formData = new FormData();
    Object.keys(this.employee).forEach(key => {
        const value = (this.employee as any)[key];
        if (value !== null && value !== undefined) {
             formData.append(key, value.toString());
        }
    });

    if (this.selectedImage) formData.append('imageFile', this.selectedImage);
    if (this.selectedCert) formData.append('certFile', this.selectedCert);

    this.employeeService.updateEmployee(this.employee.emp_id, formData).subscribe({
      next: () => {
        alert('Employee updated successfully!');
        this.router.navigate(['/employees']);
      },
      error: (err) => {
        console.error('SERVER ERROR:', err);
        // 🧪 Enhanced diagnostic alert
        const errorMsg = err.error?.message || err.message || 'Unknown Error';
        alert(`❌ Error updating employee!\nStatus: ${err.status}\nMessage: ${errorMsg}\n\nTIP: Ensure you restarted the API in Visual Studio.`);
        this.saving = false;
      }
    });
  }

  // 🖼️ NEW: Helper to convert Server Path to Browser URL
  getMediaUrl(path: string | null): string {
    if (!path) return 'assets/default-user.png';
    if (path.startsWith('data:')) return path;

    const fileName = path.split('\\').pop() || path.split('/').pop() || path;
    const baseUrl = environment.baseMediaUrl;

    if (path.toLowerCase().includes('employee_images') || path.toLowerCase().endsWith('.jpg') || path.toLowerCase().endsWith('.jpeg') || path.toLowerCase().endsWith('.png')) {
        return `${baseUrl}/images/${fileName}`;
    } else if (path.toLowerCase().includes('employee_cert') || path.toLowerCase().endsWith('.pdf')) {
        return `${baseUrl}/certs/${fileName}`;
    }

    return path;
  }
}
