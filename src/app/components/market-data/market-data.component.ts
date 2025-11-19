// src/app/components/market-data/market-data.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { StockService } from '../../services/stock.service';
import { Stock, StockPrice, RealTimePrice, StockPrediction } from '../../models/stock.model';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { Subject, takeUntil, interval, switchMap } from 'rxjs';

@Component({
  selector: 'app-market-data',
  templateUrl: './market-data.component.html',
  styleUrls: ['./market-data.component.scss']
})
export class MarketDataComponent implements OnInit, OnDestroy {
  stocks: Stock[] = [];
  realTimePrices: RealTimePrice[] = [];
  selectedStock: Stock | null = null;
  historicalData: StockPrice[] = [];
  predictions: StockPrediction[] = [];
  
  searchForm: FormGroup;
  isLoading = false;
  isRealTime = true;
  
  // Chart configurations
  public lineChartData: ChartConfiguration['data'] = {
    datasets: [],
    labels: []
  };
  
  public lineChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Date'
        }
      },
      y: {
        display: true,
        title: {
          display: true,
          text: 'Price (KES)'
        }
      }
    }
  };
  
  public lineChartType: ChartType = 'line';
  
  private destroy$ = new Subject<void>();

  constructor(
    private stockService: StockService,
    private formBuilder: FormBuilder
  ) {
    this.searchForm = this.formBuilder.group({
      searchQuery: ['']
    });
  }

  ngOnInit(): void {
    this.loadStocks();
    this.setupRealTimeUpdates();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadStocks(): void {
    this.isLoading = true;
    this.stockService.getAllStocks().subscribe({
      next: (stocks) => {
        this.stocks = stocks;
        this.isLoading = false;
        if (stocks.length > 0 && !this.selectedStock) {
          this.selectStock(stocks[0]);
        }
      },
      error: (error) => {
        console.error('Error loading stocks:', error);
        this.isLoading = false;
      }
    });
  }

  setupRealTimeUpdates(): void {
    // Update real-time data every 30 seconds
    interval(30000)
      .pipe(
        takeUntil(this.destroy$),
        switchMap(() => this.stockService.getRealTimePrices())
      )
      .subscribe(prices => {
        this.realTimePrices = prices;
        this.updateStockPrices(prices);
      });

    // Initial load
    this.stockService.getRealTimePrices().subscribe(prices => {
      this.realTimePrices = prices;
      this.updateStockPrices(prices);
    });
  }

  updateStockPrices(prices: RealTimePrice[]): void {
    this.stocks = this.stocks.map(stock => {
      const priceUpdate = prices.find(p => p.stock_id === stock.id);
      if (priceUpdate) {
        return {
          ...stock,
          current_price: priceUpdate.current_price,
          price_change: priceUpdate.current_price - (stock.current_price || priceUpdate.current_price),
          percent_change: ((priceUpdate.current_price - (stock.current_price || priceUpdate.current_price)) / (stock.current_price || priceUpdate.current_price)) * 100
        };
      }
      return stock;
    });
  }

  selectStock(stock: Stock): void {
    this.selectedStock = stock;
    this.loadHistoricalData(stock.symbol);
    this.loadPredictions(stock.symbol);
  }

  loadHistoricalData(symbol: string): void {
    this.stockService.getHistoricalData(symbol, 30).subscribe({
      next: (data) => {
        this.historicalData = data;
        this.updateChart(data);
      },
      error: (error) => {
        console.error('Error loading historical data:', error);
      }
    });
  }

  loadPredictions(symbol: string): void {
    this.stockService.getPredictions(symbol).subscribe({
      next: (predictions) => {
        this.predictions = predictions;
      },
      error: (error) => {
        console.error('Error loading predictions:', error);
      }
    });
  }

  updateChart(data: StockPrice[]): void {
    const labels = data.map(item => 
      new Date(item.trading_date).toLocaleDateString()
    ).reverse();
    
    const prices = data.map(item => item.close_price).reverse();

    this.lineChartData = {
      labels: labels,
      datasets: [
        {
          data: prices,
          label: 'Close Price',
          backgroundColor: 'rgba(63, 81, 181, 0.1)',
          borderColor: '#3f51b5',
          pointBackgroundColor: '#3f51b5',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#3f51b5',
          fill: true,
          tension: 0.4
        }
      ]
    };
  }

  searchStocks(): void {
    const query = this.searchForm.get('searchQuery')?.value;
    if (query) {
      this.stockService.searchStocks(query).subscribe(stocks => {
        this.stocks = stocks;
      });
    } else {
      this.loadStocks();
    }
  }

  getChangeColor(change: number): string {
    return change >= 0 ? 'positive' : 'negative';
  }

  getTrendIcon(trend: string): string {
    switch (trend) {
      case 'bullish': return 'trending_up';
      case 'bearish': return 'trending_down';
      default: return 'trending_flat';
    }
  }

  getTrendColor(trend: string): string {
    switch (trend) {
      case 'bullish': return 'positive';
      case 'bearish': return 'negative';
      default: return 'neutral';
    }
  }
}