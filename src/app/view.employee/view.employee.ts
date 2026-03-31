import { Component, OnInit, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EmployeeService } from '../services/employee';
import { Employee } from '../models/employee';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-view.employee',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './view.employee.html',
  styleUrl: './view.employee.scss',
})
export class ViewEmployee implements OnInit {
  employee: Employee | null = null;
  loading: boolean = true;
  error: string | null = null;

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
    } else {
      this.error = 'No Employee ID provided';
      this.loading = false;
    }
  }

  loadEmployee(id: number) {
    this.loading = true;
    this.employeeService.getEmployeeById(id).subscribe({
      next: (data) => {
        this.employee = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching employee details:', err);
        this.error = 'Unable to load employee details.';
        this.loading = false;
        this.cdr.detectChanges();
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
