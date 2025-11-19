import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environments';
import { User, LoginRequest, RegisterRequest, AuthResponse, TokenResponse } from '../models/user.model';
import { jwtDecode } from 'jwt-decode';

@Injectable({
    providedIn: 'root'
})

export class AuthService {
    private apiUrl = environment.apiUrl;
    private currentUserSubject: BehaviorSubject<User | null>;
    public currentUser: Observable<User | null>;

    constructor(private http: HttpClient) {
        const storedUser = localStorage.getItem('currentUser');
        this.currentUserSubject = new BehaviorSubject<User | null>( storedUser? JSON.parse(storedUser) : null );

        this.currentUser = this.currentUserSubject.asObservable();
    }
    public get currentUserValue(): User | null {
        return this.currentUserSubject.value;
    }
    public get token(): string | null {
        return localStorage.getItem('access_token');
    }

    login(loginData: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login/`, loginData)
        .pipe(tap(response => {
        this.storeAuthData(response);
        }));
    }
    register(registerData: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/register/`, registerData)
        .pipe(tap(response => {
        this.storeAuthData(response);
        }));
    }

    logout(): void {
    const refreshToken = localStorage.getItem('refresh_token');
    if (refreshToken) {
        this.http.post(`${this.apiUrl}/auth/logout/`, { refresh: refreshToken }).subscribe();
    }
    this.clearAuthData();
    }

    refreshToken(): Observable<TokenResponse> {
    const refreshToken = localStorage.getItem('refresh_token');
        return this.http.post<TokenResponse>(`${this.apiUrl}/auth/token/refresh/`, { refresh: refreshToken })
            .pipe(tap(response => {
            localStorage.setItem('access_token', response.access);
            }));
    }

    getProfile(): Observable<User> {
        return this.http.get<User>(`${this.apiUrl}/auth/profile/`);
    }

    updateProfile(userData: Partial<User>): Observable<User> {
        return this.http.put<User>(`${this.apiUrl}/auth/profile/`, userData)
            .pipe(tap(user => {
            const currentUser = this.currentUserValue;
            if (currentUser) {
                const updatedUser = { ...currentUser, ...user };
                localStorage.setItem('currentUser', JSON.stringify(updatedUser));
                this.currentUserSubject.next(updatedUser);
            }
            }));
    }

    changePassword(passwordData: { old_password: string; new_password: string; new_password_confirm: string }): Observable<any> {
        return this.http.post(`${this.apiUrl}/auth/change-password/`, passwordData);
    }

    isLoggedIn(): boolean {
        const token = this.token;
        if (!token) return false;


        try {
            const decoded: any = jwtDecode(token);
            const currentTime = Date.now() / 1000;
            return decoded.exp > currentTime;
            } catch {
            return false;
        }
    }

    private storeAuthData(response: AuthResponse): void {
    localStorage.setItem('access_token', response.tokens.access);
    localStorage.setItem('refresh_token', response.tokens.refresh);
    localStorage.setItem('currentUser', JSON.stringify(response.user));
    this.currentUserSubject.next(response.user);
    }

    private clearAuthData(): void {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('currentUser');
        this.currentUserSubject.next(null);
    }



}
