import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, TrendingUp, Star, LogOut, TrendingDown, BarChart3, Info } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStock, setSelectedStock] = useState<string | null>("AAPL");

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

  const { data: quote, isLoading: isLoadingQuote, isError } = useQuery({
    queryKey: ['/api/stocks/quote', selectedStock],
    queryFn: async () => {
      if (!selectedStock) return null;
      const res = await fetch(`/api/stocks/quote/${selectedStock}`);
      if (!res.ok) throw new Error('Failed to fetch quote');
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
            <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">STOCKVIEWER</h1>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative group min-w-[300px]">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <Input
                placeholder="Rechercher (ex: NVDA)"
                className="pl-10 h-11 bg-slate-50 border-slate-100 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 rounded-xl transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search"
              />
              {searchResults && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 border border-slate-100 rounded-xl divide-y divide-slate-50 overflow-hidden bg-white shadow-2xl z-[100]">
                  {searchResults.map((stock: any) => (
                    <button
                      key={stock.symbol}
                      className="w-full text-left p-4 hover:bg-blue-50 flex justify-between items-center transition-all group"
                      onClick={() => {
                        setSelectedStock(stock.symbol);
                        setSearchQuery("");
                      }}
                    >
                      <div className="flex flex-col">
                        <span className="font-black text-slate-900 group-hover:text-blue-600">{stock.symbol}</span>
                        <span className="text-xs text-slate-400 font-bold truncate max-w-[200px]">{stock.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-slate-500 font-bold hover:text-rose-600 hover:bg-rose-50 rounded-xl" data-testid="button-logout">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </header>

        <section className="space-y-4">
          <div className="flex items-center gap-2 text-slate-500">
            <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
            <h2 className="text-sm font-black uppercase tracking-[0.2em]">Actions Populaires</h2>
          </div>
          <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide no-scrollbar -mx-6 px-6">
            {popularStocks?.map((stock: any) => (
              <button
                key={stock.symbol}
                onClick={() => setSelectedStock(stock.symbol)}
                className={`flex-none w-44 bg-white p-5 rounded-3xl shadow-sm border ${selectedStock === stock.symbol ? 'border-blue-500 ring-4 ring-blue-500/10' : 'border-slate-100'} hover:shadow-xl transition-all group text-center flex flex-col items-center gap-3`}
              >
                <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center overflow-hidden border border-slate-50">
                  <img src={stock.logoUrl} alt={stock.symbol} className="w-8 h-8 object-contain" onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${stock.symbol}&background=random`; }} />
                </div>
                <div className="space-y-1">
                  <div className="font-black text-lg text-slate-900 tracking-tighter">{stock.symbol}</div>
                  <div className="font-black text-slate-900">{stock.price?.toFixed(2)} $</div>
                  <div className={`text-xs font-black ${stock.change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {stock.change >= 0 ? '+' : ''}{stock.change?.toFixed(2)} ({stock.changePercent?.toFixed(2)}%)
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {quote ? (
              <div className="space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-[2rem] bg-white shadow-xl flex items-center justify-center border border-slate-50 overflow-hidden">
                      <img src={`https://logo.clearbit.com/${quote.symbol?.toLowerCase().split('-')[0]}.com`} alt={quote.symbol} className="w-12 h-12 object-contain" onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${quote.symbol}&background=random`; }} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-5xl font-black text-slate-900 tracking-tighter">{quote.symbol}</h2>
                        <span className="bg-emerald-500 w-2 h-2 rounded-full animate-pulse" />
                      </div>
                      <p className="text-xl text-slate-400 font-bold tracking-tight">{quote.name}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Prix Actuel</div>
                    <div className="text-5xl font-black text-slate-900 tracking-tighter">
                      {quote.price?.toLocaleString('en-US', { minimumFractionDigits: 2 })} $
                    </div>
                    <div className={`flex items-center justify-end gap-2 mt-2 font-black ${quote.change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {quote.change >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                      {quote.change >= 0 ? '+' : ''}{quote.change?.toFixed(2)} ({quote.changePercent?.toFixed(2)}%)
                    </div>
                  </div>
                </div>

                <Card className="border-0 shadow-2xl rounded-[2.5rem] overflow-hidden bg-white">
                  <CardContent className="p-8">
                    <div className="h-[400px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={quote.history || []}>
                          <defs>
                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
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
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: '#ffffff', 
                              border: 'none', 
                              borderRadius: '24px',
                              boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)',
                              padding: '24px'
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
            ) : isError ? (
              <div className="h-96 flex flex-col items-center justify-center gap-4 text-slate-400">
                <Info className="w-12 h-12" />
                <p className="font-black uppercase tracking-widest text-sm">Impossible de charger les données pour ce symbole</p>
                <Button onClick={() => setSelectedStock("AAPL")} variant="outline" className="rounded-xl font-bold uppercase tracking-widest text-xs h-10">Retour à AAPL</Button>
              </div>
            ) : null}
          </div>

          <div className="space-y-8">
            <Card className="border-0 shadow-xl rounded-[2rem] bg-white p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-slate-100 p-2 rounded-xl">
                  <Info className="w-5 h-5 text-slate-500" />
                </div>
                <h3 className="text-lg font-black tracking-tighter uppercase">Informations Clés</h3>
              </div>
              <div className="space-y-6">
                <div className="flex justify-between items-center p-4 rounded-2xl bg-slate-50">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Ouverture</span>
                  <span className="font-black text-slate-900">{quote?.open?.toFixed(2)} $</span>
                </div>
                <div className="flex justify-between items-center p-4 rounded-2xl bg-slate-50">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Clôture Préc.</span>
                  <span className="font-black text-slate-900">{quote?.previousClose?.toFixed(2)} $</span>
                </div>
                <div className="flex justify-between items-center p-4 rounded-2xl bg-slate-50">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Volume</span>
                  <span className="font-black text-slate-900">{quote?.volume?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-4 rounded-2xl bg-slate-50">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Cap. Boursière</span>
                  <span className="font-black text-slate-900">{quote?.marketCap ? (quote.marketCap / 1_000_000_000).toFixed(2) + 'B $' : 'N/A'}</span>
                </div>
              </div>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-600 to-blue-700 rounded-[2rem] p-8 text-white relative overflow-hidden group">
              <div className="relative z-10 space-y-4">
                <BarChart3 className="w-12 h-12 opacity-50 group-hover:scale-110 transition-transform" />
                <h3 className="text-3xl font-black tracking-tighter">Analysez comme un pro.</h3>
                <p className="text-blue-100 font-medium">Accédez aux données historiques complètes pour chaque symbole.</p>
              </div>
              <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/10 rounded-full blur-3xl group-hover:scale-125 transition-transform"></div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
