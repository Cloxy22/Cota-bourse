import type { Express } from "express";
import { type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import yahooFinanceModule from 'yahoo-finance2';

// Ensure we have the correct YahooFinance class from the module
const YahooFinance = (yahooFinanceModule as any).YahooFinance || yahooFinanceModule;
const yahooFinance = new YahooFinance();

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/", (_req, res) => {
    res.status(200).send("OK");
  });

  app.get("/api/health", (_req, res) => {
    res.status(200).send("OK");
  });

  app.get(api.auth.me.path, async (req, res) => {
    const username = (req.headers['x-replit-user-name'] as string) || "Guest";
    let user = await storage.getUserByUsername(username);
    if (!user) {
      user = await storage.createUser({ 
        username, 
        email: `${username}@replit.com`
      });
    }
    res.json(user);
  });

  app.get('/api/stocks/search/:query', async (req, res) => {
    try {
      const results: any = await yahooFinance.search(req.params.query);
      const stocks = (results.quotes || [])
        .map((q: any) => ({
          symbol: q.symbol,
          name: q.shortname || q.longname || q.symbol,
          price: 0,
          change: 0,
          changePercent: 0
        }));
      res.json(stocks);
    } catch (err: any) {
      console.error("Search error:", err);
      res.status(500).json({ message: 'Search failed', error: err.message });
    }
  });

  app.get('/api/stocks/quote/:symbol', async (req, res) => {
    try {
      const symbol = req.params.symbol;
      const quote: any = await yahooFinance.quote(symbol);
      
      let history = [];
      try {
        const historyData: any = await yahooFinance.chart(symbol, {
          period1: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
          period2: new Date(),
        });
        history = (historyData.quotes || []).map((h: any) => ({
          date: h.date instanceof Date ? h.date.toISOString() : h.date,
          price: h.close
        }));
      } catch (histErr) {
        console.warn(`Could not fetch history for ${symbol}:`, histErr);
      }

      res.json({
        symbol: quote.symbol,
        name: quote.shortName || quote.longName || quote.symbol,
        price: quote.regularMarketPrice,
        change: quote.regularMarketChange,
        changePercent: quote.regularMarketChangePercent,
        volume: quote.regularMarketVolume,
        previousClose: quote.regularMarketPreviousClose,
        open: quote.regularMarketOpen,
        marketCap: quote.marketCap,
        history
      });
    } catch (err: any) {
      console.error("Quote error:", err);
      res.status(404).json({ message: 'Stock not found', error: err.message });
    }
  });

  app.get(api.stocks.popular.path, async (req, res) => {
    try {
      const POPULAR = ["AAPL", "TSLA", "MSFT", "AMZN", "GOOGL", "NVDA", "BTC-USD", "SPG"];
      const quotes = await Promise.all(POPULAR.map(s => yahooFinance.quote(s).catch(() => null)));
      res.json(quotes.filter(Boolean).map((q: any) => ({
        symbol: q.symbol,
        price: q.regularMarketPrice,
        change: q.regularMarketChange,
        changePercent: q.regularMarketChangePercent,
        logoUrl: `https://logo.clearbit.com/${q.symbol.toLowerCase().split('-')[0]}.com`
      })));
    } catch (err: any) {
      console.error("Popular stocks error:", err);
      res.status(500).json({ message: 'Failed to fetch popular stocks', error: err.message });
    }
  });

  return httpServer;
}
