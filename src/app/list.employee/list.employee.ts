import { Component, OnInit, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../services/employee';
import { Employee } from '../models/employee';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-list.employee',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './list.employee.html',
  styleUrl: './list.employee.scss',
})
export class ListEmployee implements OnInit {
  employees: Employee[] = [];
  isAdmin: boolean = false;
  loading: boolean = true;
  refreshing: boolean = false;
  searchText: string = '';
  
  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 10;

  constructor(
    private employeeService: EmployeeService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  logout() {
    if (isPlatformBrowser(this.platformId)) {
        localStorage.clear();
        this.router.navigate(['/']);
    }
  }

  ngOnInit() {
    this.checkAdminStatus();
    this.loadEmployees();
  }

  // 🔄 NEW: Manual Refresh
  refresh() {
    this.refreshing = true;
    this.loadEmployees();
    setTimeout(() => {
        this.refreshing = false;
        this.cdr.detectChanges();
    }, 800);
  }

  // 🔍 NEW: Search/Filter Logic
  get filteredEmployees() {
    if (!this.searchText) return this.employees;
    
    const search = this.searchText.toLowerCase();
    return this.employees.filter(emp => 
      (emp.emp_name?.toLowerCase() || '').includes(search) || 
      (emp.emp_desig?.toLowerCase() || '').includes(search)
    );
  }

  // 📊 Updated Pagination
  get paginatedEmployees() {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredEmployees.slice(startIndex, startIndex + this.itemsPerPage);
  }

  get totalPages() {
    return Math.ceil(this.filteredEmployees.length / this.itemsPerPage);
  }

  checkAdminStatus() {
    // 🛡️ Only run this in the browser!
    if (isPlatformBrowser(this.platformId)) {
      this.isAdmin = localStorage.getItem('user_type') === 'superuser';
    }
  }

  loadEmployees() {
    this.loading = !this.refreshing; // Don't show full loader if refreshing
    this.employeeService.getEmployees().subscribe({
      next: (data) => {
        console.log('API Response:', data);
        this.employees = [...data]; // 👈 Use spread operator to force update
        this.loading = false;
        this.cdr.detectChanges(); // 👈 Force the UI to refresh!
      },
      error: (err) => {
        console.error('Error fetching employees:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // 🖼️ NEW: Helper to convert Server Path to Browser URL
  getMediaUrl(path: string | null): string {
    if (!path) return 'assets/default-user.png';
    if (path.startsWith('data:')) return path;

    console.log('🖼️ RAW PATH FROM DB (EmpDB):', path);

    const fileName = path.split('\\').pop() || path.split('/').pop() || path;
    const baseUrl = environment.baseMediaUrl;

    if (path.toLowerCase().includes('employee_images') || path.toLowerCase().endsWith('.jpg') || path.toLowerCase().endsWith('.jpeg') || path.toLowerCase().endsWith('.png')) {
        return `${baseUrl}/images/${fileName}`;
    } else if (path.toLowerCase().includes('employee_cert') || path.toLowerCase().endsWith('.pdf')) {
        return `${baseUrl}/certs/${fileName}`;
    }

    return path;
  }

  onDelete(emp_id: number) {
    if (confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
      this.employeeService.deleteEmployee(emp_id).subscribe({
        next: () => {
          alert('Employee deleted successfully.');
          this.loadEmployees(); // Refresh the list
        },
        error: (err) => {
          console.error('Error deleting employee:', err);
          alert('Unable to delete employee. Please try again.');
        }
      });
    }
  }

  setPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }
}
