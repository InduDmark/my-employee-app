import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Employee } from '../models/employee';

@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  constructor(private http: HttpClient) { }

  private apiUrl = `${environment.apiUrl}`;
  // 💡 This must match whatever connection key your backend expects!
  private connectionKey = 'EmpDB';

  getEmployees() {
    return this.http.get<Employee[]>(`${this.apiUrl}/${this.connectionKey}`);
  }

  getEmployeeById(emp_id: number) {
    return this.http.get<Employee>(`${this.apiUrl}/${this.connectionKey}/${emp_id}`);
  }

  addEmployee(data: FormData) {
    // We send FormData directly. Angular HttpClient will automatically set the Content-Type to multipart/form-data.
    const empId = data.get('emp_id');
    return this.http.post(`${this.apiUrl}/${this.connectionKey}/empid/${empId}`, data);
  }

  updateEmployee(emp_id: number, data: FormData) {
    // We use the same URL pattern as Add, but with a PUT request
    return this.http.put(`${this.apiUrl}/${this.connectionKey}/${emp_id}`, data);
  }

  deleteEmployee(emp_id: number) {
    // Matches: [HttpDelete("{connect_employee}/empid/{emp_id}")]
    return this.http.delete(`${this.apiUrl}/${this.connectionKey}/empid/${emp_id}`);
  }
}
