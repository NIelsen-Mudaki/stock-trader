import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environments';
import { Stock, StockPrice, RealTimePrice, StockPrediction } from '../models/stock.model';

@Injectable({
    providedIn: 'root'
})
export class StockService {

    private apiUrl = environment.apiUrl;

    constructor(private http: HttpClient) { }

    // Stock data methods
    getAllStocks(): Observable<Stock[]> {
        return this.http.get<Stock[]>(`${this.apiUrl}/market/stocks/`);
    }

    getStock(symbol: string): Observable<Stock> {
        return this.http.get<Stock>(`${this.apiUrl}/market/stocks/${symbol}/`);
    }

    getRealTimePrices(): Observable<RealTimePrice[]> {
        return this.http.get<RealTimePrice[]>(`${this.apiUrl}/market/real-time-prices/`);
    }

    getHistoricalData(symbol: string, days: number = 30): Observable<StockPrice[]> {
        let params = new HttpParams();
        if (days) {
        params = params.set('days', days.toString());
        }
        return this.http.get<StockPrice[]>(`${this.apiUrl}/market/stocks/${symbol}/historical/`, { params });
    }

    getPredictions(symbol: string): Observable<StockPrediction[]> {
        return this.http.get<StockPrediction[]>(`${this.apiUrl}/market/stocks/${symbol}/predictions/`);
    }

    searchStocks(query: string): Observable<Stock[]> {
        return this.http.get<Stock[]>(`${this.apiUrl}/market/stocks/search/`, { params: { q: query }});
    }

    getTopGainers(): Observable<Stock[]> {
        return this.http.get<Stock[]>(`${this.apiUrl}/market/top-gainers/`);
    }

    getTopLosers(): Observable<Stock[]> {
        return this.http.get<Stock[]>(`${this.apiUrl}/market/top-losers/`);
    }
}