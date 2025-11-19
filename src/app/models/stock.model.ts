    // src/app/models/stock.model.ts
    export interface Stock {
    id: string;
    symbol: string;
    company_name: string;
    sector?: string;
    industry?: string;
    market_cap?: number;
    current_price?: number;
    price_change?: number;
    percent_change?: number;
    volume?: number;
    }

    export interface StockPrice {
    price_id: string;
    stock_id: string;
    trading_date: string;
    open_price: number;
    high_price: number;
    low_price: number;
    close_price: number;
    volume: number;
    price_change: number;
    percent_change: number;
    }

    export interface RealTimePrice {
    id: string;
    stock_id: string;
    current_price: number;
    volume_today: number;
    last_update: string;
    day_high: number;
    day_low: number;
    bid_price: number;
    ask_price: number;
    }

    export interface StockPrediction {
    prediction_id: string;
    stock_id: string;
    prediction_date: string;
    prediction_horizon: string;
    predicted_price: number;
    confidence_score: number;
    trend_direction: 'bullish' | 'bearish' | 'neutral';
    }