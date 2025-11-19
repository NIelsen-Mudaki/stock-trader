// src/app/components/landing/landing.component.ts
import { Component, OnInit } from '@angular/core';
import { StockService } from '../../services/stock.service';
import { Stock } from '../../models/stock.model';

@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.scss']
})
export class LandingComponent implements OnInit {
  featuredStocks: Stock[] = [];
  isLoading = true;

  constructor(private stockService: StockService) {}

  ngOnInit(): void {
    this.loadFeaturedStocks();
  }

  loadFeaturedStocks(): void {
    this.stockService.getTopGainers().subscribe({
      next: (stocks) => {
        this.featuredStocks = stocks.slice(0, 6);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading featured stocks:', error);
        this.isLoading = false;
      }
    });
  }

  getChangeColor(change: number): string {
    return change >= 0 ? 'positive' : 'negative';
  }
}