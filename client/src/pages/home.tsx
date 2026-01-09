import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, TrendingUp, Star, LogOut, TrendingDown, BarChart3, Info, ChevronLeft } from "lucide-react";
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
  const [selectedStock, setSelectedStock] = useState<string | null>(null);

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

  // --- Vue Détails ---
  if (selectedStock && quote) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <Button 
            variant="ghost" 
            onClick={() => setSelectedStock(null)} 
            className="flex items-center gap-2 font-black text-slate-500 hover:text-blue-600 p-0 hover:bg-transparent"
            data-testid="button-back"
          >
            <ChevronLeft className="w-6 h-6" />
            RETOUR
          </Button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-[2rem] bg-white shadow-xl flex items-center justify-center border border-slate-50 overflow-hidden">
                <img 
                  src={`https://logo.clearbit.com/${quote.symbol?.toLowerCase().split('-')[0]}.com`} 
                  alt={quote.symbol} 
                  className="w-12 h-12 object-contain" 
                  onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${quote.symbol}&background=random`; }} 
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase">{quote.symbol}</h2>
                  <span className="bg-emerald-500 w-2 h-2 rounded-full animate-pulse" />
                </div>
                <p className="text-xl text-slate-400 font-bold tracking-tight uppercase">{quote.name}</p>
              </div>
            </div>
            
            <div className="text-left md:text-right">
              <div className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Prix Actuel</div>
              <div className="text-5xl font-black text-slate-900 tracking-tighter">
                {quote.price?.toLocaleString('en-US', { minimumFractionDigits: 2 })} $
              </div>
              <div className={`flex items-center md:justify-end gap-2 mt-2 font-black ${quote.change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {quote.change >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                {quote.change >= 0 ? '+' : ''}{quote.change?.toFixed(2)} ({quote.changePercent?.toFixed(2)}%)
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card className="border-0 shadow-2xl rounded-[2.5rem] overflow-hidden bg-white h-full">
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
                        <XAxis dataKey="date" hide />
                        <YAxis 
                          domain={['auto', 'auto']}
                          stroke="#94a3b8"
                          fontSize={12}
                          tickFormatter={(val) => `$${val.toLocaleString()}`}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#ffffff', border: 'none', borderRadius: '24px', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)', padding: '24px' }}
                          itemStyle={{ color: '#2563eb', fontWeight: '900', fontSize: '1.2rem' }}
                          labelStyle={{ color: '#64748b', fontWeight: 'bold', marginBottom: '8px' }}
                          formatter={(val: number) => [`$${val.toLocaleString()}`, 'PRIX']}
                          labelFormatter={(label) => new Date(label).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                        />
                        <Area type="monotone" dataKey="price" stroke="#2563eb" strokeWidth={4} fillOpacity={1} fill="url(#colorPrice)" animationDuration={1500} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="border-0 shadow-xl rounded-[2rem] bg-white p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-slate-100 p-2 rounded-xl">
                    <Info className="w-5 h-5 text-slate-500" />
                  </div>
                  <h3 className="text-lg font-black tracking-tighter uppercase">Informations Clés</h3>
                </div>
                <div className="space-y-4">
                  {[
                    { label: 'Ouverture', value: `${quote.open?.toFixed(2)} $` },
                    { label: 'Clôture Préc.', value: `${quote.previousClose?.toFixed(2)} $` },
                    { label: 'Volume', value: quote.volume?.toLocaleString() },
                    { label: 'Cap. Boursière', value: quote.marketCap ? (quote.marketCap / 1_000_000_000).toFixed(2) + 'B $' : 'N/A' }
                  ].map((info) => (
                    <div key={info.label} className="flex justify-between items-center p-4 rounded-2xl bg-slate-50">
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{info.label}</span>
                      <span className="font-black text-slate-900">{info.value}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Vue Liste Principale ---
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex justify-between items-center gap-3 flex-wrap bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 text-blue-600">
            <div className="bg-blue-600 p-2 rounded-lg shadow-blue-200 shadow-lg">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-black text-slate-900 tracking-tighter uppercase">STOCKVIEWER</h1>
          </div>
          <div className="flex items-center gap-4 flex-1 max-w-2xl justify-end">
            <div className="relative group flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <Input
                placeholder="RECHERCHER"
                className="pl-9 h-10 bg-slate-50 border-slate-100 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 rounded-xl transition-all font-bold text-xs"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search"
              />
              {searchResults && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 border border-slate-100 rounded-xl divide-y divide-slate-50 overflow-hidden bg-white shadow-2xl z-[100]">
                  {searchResults.map((stock: any) => (
                    <button
                      key={stock.symbol}
                      className="w-full text-left p-3 hover:bg-blue-50 flex justify-between items-center transition-all group"
                      onClick={() => {
                        setSelectedStock(stock.symbol);
                        setSearchQuery("");
                      }}
                    >
                      <div className="flex flex-col">
                        <span className="font-black text-slate-900 group-hover:text-blue-600 text-sm">{stock.symbol}</span>
                        <span className="text-[10px] text-slate-400 font-bold truncate max-w-[150px] uppercase">{stock.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-slate-500 font-bold hover:text-rose-600 hover:bg-rose-50 rounded-xl h-10" data-testid="button-logout">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </header>

        <section className="space-y-3">
          <div className="flex items-center gap-2 text-slate-500">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em]">ACTIONS POPULAIRES</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {popularStocks?.map((stock: any) => (
              <button
                key={stock.symbol}
                onClick={() => setSelectedStock(stock.symbol)}
                className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:scale-[1.05] transition-all group text-center flex flex-col items-center gap-2"
                data-testid={`card-popular-${stock.symbol}`}
              >
                <div className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center overflow-hidden border border-slate-50">
                  <img 
                    src={stock.logoUrl} 
                    alt={stock.symbol} 
                    className="w-6 h-6 object-contain" 
                    onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${stock.symbol}&background=random`; }} 
                  />
                </div>
                <div className="space-y-0.5">
                  <div className="font-black text-sm text-slate-900 tracking-tighter uppercase">{stock.symbol}</div>
                  <div className="font-black text-xs text-slate-900">{stock.price?.toFixed(2)} $</div>
                  <div className={`text-[10px] font-black ${stock.change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {stock.change >= 0 ? '+' : ''}{stock.changePercent?.toFixed(2)}%
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-600 to-blue-700 rounded-[2rem] p-6 text-white relative overflow-hidden group min-h-[160px] flex flex-col justify-center">
            <div className="relative z-10 space-y-2">
              <BarChart3 className="w-10 h-10 opacity-50 group-hover:scale-110 transition-transform" />
              <h3 className="text-2xl font-black tracking-tighter uppercase">Analyse Pro.</h3>
              <p className="text-blue-100 font-medium text-sm">Données historiques complètes disponibles.</p>
            </div>
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-125 transition-transform"></div>
          </Card>
          
          <Card className="border-0 shadow-xl rounded-[2rem] bg-white p-6 flex items-center justify-center text-slate-400 border-dashed border-2 border-slate-100">
            <div className="text-center space-y-2">
              <Info className="w-8 h-8 mx-auto opacity-20" />
              <p className="text-xs font-black uppercase tracking-widest">Sélectionnez une action pour voir les détails</p>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}
