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
      <div className="flex items-center justify-center min-h-screen bg-white">
        <Card className="w-full max-w-md mx-4 shadow-xl border border-slate-100 bg-white">
          <CardHeader className="space-y-2 pb-8">
            <CardTitle className="text-4xl font-bold text-center text-slate-900 tracking-tight">StockViewer</CardTitle>
            <p className="text-center text-slate-500 text-base">Suivez vos actions en temps réel</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleAuth} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-700 font-medium">Adresse Email</Label>
                <Input 
                  id="email" 
                  name="email" 
                  type="email" 
                  placeholder="votre@email.com" 
                  required 
                  className="h-12 bg-slate-50 border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 placeholder:text-slate-400"
                  data-testid="input-email" 
                />
              </div>
              <Button type="submit" className="w-full h-12 text-lg font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-all hover:shadow-lg active:scale-[0.98]" data-testid="button-login">
                Se connecter
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <header className="flex justify-between items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2 text-blue-600">
            <TrendingUp className="w-8 h-8" />
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">StockViewer</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500 font-medium hidden sm:inline">{userEmail}</span>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2 text-slate-600 hover:text-red-600 hover:bg-red-50" data-testid="button-logout">
              <LogOut className="w-4 h-4" />
              Déconnexion
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-0 shadow-sm">
              <CardContent className="pt-6">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Rechercher une action (ex: AAPL, Tesla...)"
                    className="pl-9 h-11 bg-slate-50 border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    data-testid="input-search"
                  />
                </div>
                {searchResults && searchResults.length > 0 && (
                  <div className="mt-4 border border-slate-200 rounded-lg divide-y divide-slate-100 overflow-hidden bg-white shadow-sm">
                    {searchResults.map((stock: any) => (
                      <button
                        key={stock.symbol}
                        className="w-full text-left p-4 hover:bg-slate-50 flex justify-between items-center transition-colors group"
                        onClick={() => {
                          setSelectedStock(stock.symbol);
                          setSearchQuery("");
                        }}
                        data-testid={`stock-item-${stock.symbol}`}
                      >
                        <div>
                          <div className="font-bold text-slate-900 group-hover:text-blue-600">{stock.symbol}</div>
                          <div className="text-sm text-slate-500">{stock.name}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {quote && (
              <Card className="animate-in fade-in slide-in-from-bottom-4 border-0 shadow-md">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 border-b border-slate-50">
                  <CardTitle className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-slate-900 tracking-tight">{quote.symbol}</span>
                    <span className="text-lg text-slate-500 font-normal">{quote.name}</span>
                  </CardTitle>
                  <div className={`flex flex-col items-end`}>
                    <div className="text-3xl font-bold text-slate-900">
                      {quote.price.toFixed(2)} $
                    </div>
                    <div className={`flex items-center gap-1 text-sm font-semibold ${quote.change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {quote.change >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      {quote.change >= 0 ? '+' : ''}{quote.change.toFixed(2)} ({quote.changePercent.toFixed(2)}%)
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={quote.history}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                          dataKey="date" 
                          hide 
                        />
                        <YAxis 
                          domain={['auto', 'auto']}
                          stroke="#94a3b8"
                          fontSize={12}
                          tickFormatter={(val) => `$${val}`}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#ffffff', 
                            border: 'none', 
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                          }}
                          itemStyle={{ color: '#2563eb', fontWeight: 'bold' }}
                          labelStyle={{ color: '#64748b', marginBottom: '4px' }}
                          formatter={(val: number) => [`$${val.toFixed(2)}`, 'Prix']}
                          labelFormatter={(label) => new Date(label).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="price" 
                          stroke="#2563eb" 
                          strokeWidth={3} 
                          dot={false}
                          activeDot={{ r: 6, strokeWidth: 0 }}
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
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3 border-b border-slate-50">
                <CardTitle className="flex items-center gap-2 text-lg text-slate-800">
                  <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                  Actions Populaires
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-50">
                  {popularStocks?.map((stock: any) => (
                    <button
                      key={stock.symbol}
                      className="w-full flex justify-between items-center p-4 hover:bg-slate-50 transition-colors group"
                      onClick={() => setSelectedStock(stock.symbol)}
                      data-testid={`popular-stock-${stock.symbol}`}
                    >
                      <span className="font-bold text-slate-700 group-hover:text-blue-600">{stock.symbol}</span>
                      <div className="text-right">
                        <div className="font-bold text-slate-900">{stock.price.toFixed(2)} $</div>
                        <div className={`text-xs font-semibold ${stock.change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
