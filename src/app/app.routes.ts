import { Routes } from '@angular/router';
import { Login } from './login/login';
import { ListEmployee } from './list.employee/list.employee';
import { CreateEmployee } from './create.employee/create.employee';
import { ViewEmployee } from './view.employee/view.employee';
import { EditEmployee } from './edit.employee/edit.employee';

export const routes: Routes = [
    { path: '', component: Login },
    { path: 'employees', component: ListEmployee },
    { path: 'create', component: CreateEmployee },
    { path: 'view/:emp_id', component: ViewEmployee },
    { path: 'edit/:emp_id', component: EditEmployee },
];


