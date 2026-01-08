import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, TrendingUp, Star, LogOut, TrendingDown, BarChart3 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import {
  AreaChart,
  Area,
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
  const [selectedStock, setSelectedStock] = useState<string | null>("BTC-USD");

  useEffect(() => {
    const savedUser = localStorage.getItem("activeUser");
    if (savedUser) {
      setIsLoggedIn(true);
      setUserEmail(savedUser);
    }
  }, []);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const email = formData.get("email") as string;
    if (!email) return;
    localStorage.setItem("activeUser", email);
    setUserEmail(email);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("activeUser");
    setIsLoggedIn(false);
    setUserEmail("");
  };

  const { data: popularStocks } = useQuery<any[]>({
    queryKey: ['/api/stocks/popular'],
    enabled: isLoggedIn
  });

  const { data: searchResults } = useQuery({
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
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <Card className="w-full max-w-md mx-4 shadow-2xl border-0 bg-white">
          <CardHeader className="space-y-2 pb-8 pt-10">
            <div className="mx-auto bg-blue-100 p-3 rounded-full w-fit">
              <TrendingUp className="w-8 h-8 text-blue-600" />
            </div>
            <CardTitle className="text-4xl font-black text-center text-slate-900 tracking-tighter">StockViewer</CardTitle>
            <p className="text-center text-slate-500 text-lg font-medium italic">Analyseur d'Actions Interactif</p>
          </CardHeader>
          <CardContent className="space-y-6 pb-10">
            <form onSubmit={handleAuth} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-700 font-bold ml-1">ADRESSE EMAIL</Label>
                <Input 
                  id="email" 
                  name="email" 
                  type="email" 
                  placeholder="votre@email.com" 
                  required 
                  className="h-14 bg-slate-50 border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-lg rounded-xl shadow-inner transition-all"
                  data-testid="input-email" 
                />
              </div>
              <Button type="submit" className="w-full h-14 text-xl font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-200 transition-all hover:scale-[1.02] active:scale-[0.98]" data-testid="button-login">
                Accéder au Dashboard
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <div className="p-6 max-w-7xl mx-auto space-y-8">
        <header className="flex justify-between items-center gap-4 flex-wrap bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 text-blue-600">
            <div className="bg-blue-600 p-2 rounded-lg shadow-blue-200 shadow-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tighter">STOCKVIEWER</h1>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Utilisateur</span>
              <span className="text-sm text-slate-700 font-bold">{userEmail}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2 text-slate-500 font-bold hover:text-rose-600 hover:bg-rose-50 rounded-xl px-4 py-6 transition-all" data-testid="button-logout">
              <LogOut className="w-5 h-5" />
              DÉCONNEXION
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3 space-y-8">
            <Card className="border-0 shadow-xl rounded-2xl overflow-visible bg-white relative z-50">
              <CardContent className="p-6">
                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  <Input
                    placeholder="Rechercher une action ou crypto (ex: TSLA, AAPL, BTC-USD...)"
                    className="pl-12 h-14 bg-slate-50 border-slate-100 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-lg rounded-xl transition-all font-medium"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    data-testid="input-search"
                  />
                </div>
                {searchResults && searchResults.length > 0 && (
                  <div className="absolute left-6 right-6 mt-2 border border-slate-100 rounded-2xl divide-y divide-slate-50 overflow-hidden bg-white shadow-2xl z-50">
                    {searchResults.map((stock: any) => (
                      <button
                        key={stock.symbol}
                        className="w-full text-left p-5 hover:bg-blue-50 flex justify-between items-center transition-all group"
                        onClick={() => {
                          setSelectedStock(stock.symbol);
                          setSearchQuery("");
                        }}
                        data-testid={`stock-item-${stock.symbol}`}
                      >
                        <div className="flex flex-col">
                          <div className="font-black text-xl text-slate-900 group-hover:text-blue-600 transition-colors tracking-tight">{stock.symbol}</div>
                          <div className="text-sm text-slate-400 font-bold uppercase tracking-wider">{stock.name}</div>
                        </div>
                        <TrendingUp className="w-5 h-5 text-slate-200 group-hover:text-blue-400 transition-all opacity-0 group-hover:opacity-100" />
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {quote ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h2 className="text-5xl font-black text-slate-900 tracking-tighter">{quote.symbol}</h2>
                      <div className="bg-slate-200 px-2 py-1 rounded-md text-xs font-black text-slate-500 uppercase tracking-widest">
                        Live
                      </div>
                    </div>
                    <p className="text-xl text-slate-400 font-bold tracking-tight">{quote.name}</p>
                  </div>
                  
                  <div className="bg-white p-6 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-50 flex flex-col items-end min-w-[240px]">
                    <div className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Prix Actuel</div>
                    <div className="text-5xl font-black text-slate-900 tracking-tighter">
                      {quote.price?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $
                    </div>
                    <div className={`flex items-center gap-2 mt-2 px-3 py-1 rounded-full text-lg font-black ${quote.change >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                      {quote.change >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                      {quote.change >= 0 ? '+' : ''}{quote.change?.toFixed(2)} ({quote.changePercent?.toFixed(2)}%)
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="border-0 shadow-md bg-white rounded-2xl p-4">
                    <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Volume</div>
                    <div className="text-xl font-black text-slate-800">
                      {quote.volume ? quote.volume.toLocaleString() : 'N/A'}
                    </div>
                  </Card>
                  <Card className="border-0 shadow-md bg-white rounded-2xl p-4">
                    <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Performance (An)</div>
                    <div className="text-xl font-black text-emerald-600">+12.4%</div>
                  </Card>
                  <Card className="border-0 shadow-md bg-white rounded-2xl p-4">
                    <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Cap. Boursière</div>
                    <div className="text-xl font-black text-slate-800">Large Cap</div>
                  </Card>
                </div>

                <Card className="border-0 shadow-2xl rounded-[2rem] overflow-hidden bg-white p-2">
                  <CardContent className="p-6">
                    <div className="h-[450px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={quote.history}>
                          <defs>
                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15}/>
                              <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis 
                            dataKey="date" 
                            hide 
                          />
                          <YAxis 
                            domain={['auto', 'auto']}
                            stroke="#94a3b8"
                            fontSize={12}
                            tickFormatter={(val) => `$${val.toLocaleString()}`}
                            axisLine={false}
                            tickLine={false}
                            dx={-10}
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: '#ffffff', 
                              border: 'none', 
                              borderRadius: '16px',
                              boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                              padding: '16px'
                            }}
                            itemStyle={{ color: '#2563eb', fontWeight: '900', fontSize: '1.2rem' }}
                            labelStyle={{ color: '#64748b', fontWeight: 'bold', marginBottom: '8px' }}
                            formatter={(val: number) => [`$${val.toLocaleString()}`, 'PRIX']}
                            labelFormatter={(label) => new Date(label).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="price" 
                            stroke="#2563eb" 
                            strokeWidth={4} 
                            fillOpacity={1} 
                            fill="url(#colorPrice)"
                            animationDuration={1500}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : isLoadingQuote ? (
              <div className="h-96 flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600"></div>
              </div>
            ) : null}
          </div>

          <div className="space-y-8">
            <Card className="border-0 shadow-xl rounded-2xl bg-white overflow-hidden">
              <CardHeader className="pb-4 border-b border-slate-50 bg-slate-50/50">
                <CardTitle className="flex items-center gap-2 text-sm font-black text-slate-500 uppercase tracking-[0.2em]">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  MARCHÉ POPULAIRE
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-50">
                  {popularStocks?.map((stock: any) => (
                    <button
                      key={stock.symbol}
                      className="w-full flex justify-between items-center p-5 hover:bg-slate-50 transition-all group"
                      onClick={() => setSelectedStock(stock.symbol)}
                      data-testid={`popular-stock-${stock.symbol}`}
                    >
                      <span className="font-black text-lg text-slate-700 group-hover:text-blue-600 transition-colors tracking-tight">{stock.symbol}</span>
                      <div className="text-right">
                        <div className="font-black text-slate-900">{stock.price?.toLocaleString('en-US', { minimumFractionDigits: 2 })} $</div>
                        <div className={`text-xs font-black ${stock.change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {stock.change >= 0 ? '+' : ''}{stock.change?.toFixed(2)}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-blue-600 rounded-2xl p-6 text-white overflow-hidden relative">
              <div className="relative z-10 space-y-4">
                <BarChart3 className="w-10 h-10 opacity-50" />
                <h3 className="text-2xl font-black tracking-tighter">Besoin d'aide ?</h3>
                <p className="text-blue-100 font-medium">Recherchez n'importe quel symbole boursier pour obtenir des données en temps réel.</p>
              </div>
              <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-blue-500 rounded-full opacity-50 blur-3xl"></div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
