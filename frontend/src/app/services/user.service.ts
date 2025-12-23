import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private apiUrl = 'http://localhost:5000/api/users';

    constructor(private http: HttpClient, private authService: AuthService) { }

    private getHeaders() {
        return new HttpHeaders({
            'Authorization': `Bearer ${this.authService.getToken()}`
        });
    }

    getUsers(): Observable<any> {
        return this.http.get(this.apiUrl, { headers: this.getHeaders() });
    }

    updateRole(id: string, role: string): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}/role`, { role }, { headers: this.getHeaders() });
    }

    deleteUser(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
    }

    getUsersForSharing(): Observable<any> {
        return this.http.get(`${this.apiUrl}/list-for-sharing`, { headers: this.getHeaders() });
    }
}
