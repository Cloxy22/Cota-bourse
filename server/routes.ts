import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import yahooFinance from 'yahoo-finance2';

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
    const results = await yahooFinance.search(req.params.query);
    const stocks = results.quotes
      .filter(q => q.typeDisp === 'Equity')
      .map(q => ({
        symbol: q.symbol,
        name: q.shortname || q.longname || q.symbol,
        price: 0, // Search results don't include price, need separate quote
        change: 0,
        changePercent: 0
      }));
    res.json(stocks);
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
        history: history.map(h => ({
          date: h.date.toISOString(),
          price: h.close
        }))
      });
    } catch (err) {
      res.status(404).json({ message: 'Stock not found' });
    }
  });

  app.get(api.stocks.popular.path, async (req, res) => {
    const POPULAR = ["AAPL", "TSLA", "MSFT", "AMZN", "GOOGL", "NVDA"];
    const quotes = await Promise.all(POPULAR.map(s => yahooFinance.quote(s)));
    res.json(quotes.map(q => ({
      symbol: q.symbol,
      price: q.regularMarketPrice,
      change: q.regularMarketChange
    })));
  });

  return httpServer;
}
