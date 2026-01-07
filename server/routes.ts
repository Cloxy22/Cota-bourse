import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { YahooFinance } from 'yahoo-finance2';

const yahooFinance = new YahooFinance();

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get(api.auth.me.path, async (req, res) => {
    // Replit Auth injects user info into headers
    const userExternalId = req.headers['x-replit-user-id'];
    const username = req.headers['x-replit-user-name'] as string;
    
    if (!userExternalId) {
      return res.json(null);
    }

    let user = await storage.getUserByUsername(username);
    if (!user) {
      user = await storage.createUser({ 
        username, 
        email: `${username}@replit.com` // Placeholder since Replit Auth doesn't always provide email
      });
    }
    res.json(user);
  });

  app.get('/api/stocks/search/:query', async (req, res) => {
    try {
      const results = await yahooFinance.search(req.params.query);
      const stocks = results.quotes
        .filter((q: any) => q.typeDisp === 'Equity')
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
      const quote = await yahooFinance.quote(req.params.symbol);
      const history = await yahooFinance.historical(req.params.symbol, {
        period1: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days
      });

      res.json({
        symbol: quote.symbol,
        name: quote.shortName || quote.longName || quote.symbol,
        price: quote.regularMarketPrice,
        change: quote.regularMarketChange,
        changePercent: quote.regularMarketChangePercent,
        history: history.map((h: any) => ({
          date: h.date.toISOString(),
          price: h.close
        }))
      });
    } catch (err: any) {
      console.error("Quote error:", err);
      res.status(404).json({ message: 'Stock not found', error: err.message });
    }
  });

  app.get(api.stocks.popular.path, async (req, res) => {
    try {
      const POPULAR = ["AAPL", "TSLA", "MSFT", "AMZN", "GOOGL", "NVDA"];
      const quotes = await Promise.all(POPULAR.map(s => yahooFinance.quote(s)));
      res.json(quotes.map((q: any) => ({
        symbol: q.symbol,
        price: q.regularMarketPrice,
        change: q.regularMarketChange
      })));
    } catch (err: any) {
      console.error("Popular stocks error:", err);
      res.status(500).json({ message: 'Failed to fetch popular stocks', error: err.message });
    }
  });

  return httpServer;
}
