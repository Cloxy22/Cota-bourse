import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, TrendingUp, Star, LogOut, TrendingDown } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStock, setSelectedStock] = useState<string | null>(null);

  // Vérifier si l'utilisateur est déjà connecté au chargement de la page
  useEffect(() => {
    const savedUser = localStorage.getItem("activeUser");
    if (savedUser) {
      setIsLoggedIn(true);
      setUserEmail(savedUser);
    }
  }, []);

  // Fonction pour Créer un compte ou se Connecter
  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const email = formData.get("email") as string;
    
    if (!email) return;

    // On enregistre l'utilisateur (on simule une base de données avec localStorage)
    localStorage.setItem("activeUser", email);
    
    // On pourrait aussi stocker une liste d'utilisateurs
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    if (!users.includes(email)) {
      users.push(email);
      localStorage.setItem("users", JSON.stringify(users));
    }

    setUserEmail(email);
    setIsLoggedIn(true);
  };

  // Fonction de Déconnexion
  const handleLogout = () => {
    localStorage.removeItem("activeUser");
    setIsLoggedIn(false);
    setUserEmail("");
  };

  const { data: popularStocks } = useQuery<any[]>({
    queryKey: ['/api/stocks/popular'],
    enabled: isLoggedIn
  });

  const { data: searchResults, isLoading: isSearching } = useQuery({
    queryKey: ['/api/stocks/search', searchQuery],
    queryFn: async () => {
      if (!searchQuery) return [];
      const res = await fetch(`/api/stocks/search/${searchQuery}`);
      return res.json();
    },
    enabled: isLoggedIn && searchQuery.length > 1
  });

  const { data: quote, isLoading: isLoadingQuote } = useQuery({
    queryKey: ['/api/stocks/quote', selectedStock],
    queryFn: async () => {
      if (!selectedStock) return null;
      const res = await fetch(`/api/stocks/quote/${selectedStock}`);
      return res.json();
    },
    enabled: isLoggedIn && !!selectedStock
  });

  if (!isLoggedIn) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-background">
        <Card className="w-full max-w-md mx-4 shadow-lg border-0">
          <CardHeader className="space-y-1">
            <CardTitle className="text-3xl font-bold text-center text-slate-900">StockViewer</CardTitle>
            <p className="text-center text-slate-500 text-sm">Suivez vos actions en temps réel</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAuth} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-700">Adresse Email</Label>
                <Input 
                  id="email" 
                  name="email" 
                  type="email" 
                  placeholder="votre@email.com" 
                  required 
                  className="h-11 bg-white border-slate-200 focus:ring-primary focus:border-primary"
                  data-testid="input-email" 
                />
              </div>
              <Button type="submit" className="w-full h-11 text-base font-medium transition-all hover:scale-[1.01]" data-testid="button-login">
                Se connecter
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <header className="flex justify-between items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <TrendingUp className="text-primary w-8 h-8" />
          <h1 className="text-2xl font-bold">StockViewer</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground hidden sm:inline">{userEmail}</span>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2" data-testid="button-logout">
            <LogOut className="w-4 h-4" />
            Déconnexion
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher une action (ex: AAPL, Tesla...)"
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search"
                />
              </div>
              {searchResults && searchResults.length > 0 && (
                <div className="mt-4 border rounded-md divide-y overflow-hidden">
                  {searchResults.map((stock: any) => (
                    <button
                      key={stock.symbol}
                      className="w-full text-left p-3 hover:bg-accent flex justify-between items-center transition-colors"
                      onClick={() => {
                        setSelectedStock(stock.symbol);
                        setSearchQuery("");
                      }}
                      data-testid={`stock-item-${stock.symbol}`}
                    >
                      <div>
                        <div className="font-bold">{stock.symbol}</div>
                        <div className="text-sm text-muted-foreground">{stock.name}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {quote && (
            <Card className="animate-in fade-in slide-in-from-bottom-4">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle>
                  <span className="text-2xl font-bold">{quote.symbol}</span>
                  <span className="ml-2 text-muted-foreground font-normal">{quote.name}</span>
                </CardTitle>
                <div className={`flex items-center gap-1 text-lg font-semibold ${quote.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {quote.change >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                  {quote.price.toFixed(2)} $
                  <span className="text-sm ml-1">({quote.changePercent.toFixed(2)}%)</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] w-full mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={quote.history}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="date" 
                        hide 
                      />
                      <YAxis 
                        domain={['auto', 'auto']}
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickFormatter={(val) => `$${val}`}
                      />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                        itemStyle={{ color: 'hsl(var(--primary))' }}
                        labelStyle={{ color: 'hsl(var(--muted-foreground))' }}
                        formatter={(val: number) => [`$${val.toFixed(2)}`, 'Prix']}
                        labelFormatter={(label) => new Date(label).toLocaleDateString()}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="price" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={2} 
                        dot={false}
                        animationDuration={1000}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500" />
                Actions Populaires
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {popularStocks?.map((stock: any) => (
                <button
                  key={stock.symbol}
                  className="w-full flex justify-between items-center p-2 rounded-md hover:bg-accent transition-colors"
                  onClick={() => setSelectedStock(stock.symbol)}
                  data-testid={`popular-stock-${stock.symbol}`}
                >
                  <span className="font-semibold">{stock.symbol}</span>
                  <div className="text-right">
                    <div className="font-medium">{stock.price.toFixed(2)} $</div>
                    <div className={`text-xs ${stock.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}
                    </div>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
