import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Search, 
  TrendingUp, 
  LogOut, 
  TrendingDown, 
  BarChart3, 
  Info, 
  ChevronLeft, 
  Home as HomeIcon, 
  Heart, 
  Settings,
  Crown,
  PlayCircle,
  Star
} from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import landingImg from "@assets/De_connexion__20260110_141521_0000_1768135692470.png";

type View = 'home' | 'favorites' | 'settings';

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStock, setSelectedStock] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<View>('home');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isPremium, setIsPremium] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };
    document.addEventListener('touchstart', handleTouchStart, { passive: false });

    // Option B: Détection du clavier via Resize Observer + Focus/Blur
    const handleResize = () => {
      // Sur Android, le clavier réduit la hauteur du viewport
      if (window.visualViewport) {
        setIsKeyboardOpen(window.visualViewport.height < window.innerHeight * 0.8);
      } else {
        setIsKeyboardOpen(window.innerHeight < 500);
      }
    };

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize);
    }
    window.addEventListener('resize', handleResize);

    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleResize);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    const savedUser = localStorage.getItem("activeUser");
    if (savedUser) {
      setIsLoggedIn(true);
      setUserEmail(savedUser);
      const userFavoritesKey = `cota_android_favs_${savedUser}`;
      const savedFavorites = localStorage.getItem(userFavoritesKey);
      if (savedFavorites) {
        setFavorites(JSON.parse(savedFavorites));
      }
      
      const premiumStatus = localStorage.getItem(`cota_premium_${savedUser}`);
      setIsPremium(premiumStatus === 'true');
    }
  }, []);

  const toggleFavorite = (e: React.MouseEvent, symbol: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (!userEmail) return;
    
    const isAdding = !favorites.includes(symbol);
    
    if (isAdding && !isPremium && favorites.length >= 3) {
      setShowUpgradeModal(true);
      return;
    }

    const userFavoritesKey = `cota_android_favs_${userEmail}`;
    const newFavorites = isAdding
      ? [...favorites, symbol]
      : favorites.filter(s => s !== symbol);
    
    setFavorites(newFavorites);
    localStorage.setItem(userFavoritesKey, JSON.stringify(newFavorites));
  };

  const handleUpgrade = () => {
    if (!userEmail) return;
    localStorage.setItem(`cota_premium_${userEmail}`, 'true');
    setIsPremium(true);
    setShowUpgradeModal(false);
  };

  const handleWatchAd = () => {
    alert("Publicité en cours... (Simulé)");
    setIsPremium(true); 
    setShowUpgradeModal(false);
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const email = (formData.get("email") as string)?.toLowerCase();
    if (!email) return;
    
    localStorage.setItem("activeUser", email);
    setUserEmail(email);
    setIsLoggedIn(true);
    
    const userFavoritesKey = `cota_android_favs_${email}`;
    const savedFavorites = localStorage.getItem(userFavoritesKey);
    setFavorites(savedFavorites ? JSON.parse(savedFavorites) : []);
    
    const premiumStatus = localStorage.getItem(`cota_premium_${email}`);
    setIsPremium(premiumStatus === 'true');
  };

  const handleLogout = () => {
    localStorage.removeItem("activeUser");
    setIsLoggedIn(false);
    setUserEmail("");
    setFavorites([]);
    setCurrentView('home');
    setIsPremium(false);
  };

  const { data: popularStocks } = useQuery<any[]>({
    queryKey: ['/api/stocks/popular'],
    enabled: isLoggedIn
  });

  const { data: favoriteStocksData } = useQuery({
    queryKey: ['/api/stocks/favorites-details', favorites],
    queryFn: async () => {
      if (!favorites.length) return [];
      const results = await Promise.all(
        favorites.map(async (symbol) => {
          try {
            const res = await fetch(`/api/stocks/quote/${symbol}`);
            if (!res.ok) return null;
            const data = await res.json();
            return {
              ...data,
              logoUrl: `https://logo.clearbit.com/${data.symbol?.toLowerCase().split('-')[0]}.com`
            };
          } catch (err) {
            return null;
          }
        })
      );
      return results.filter(Boolean);
    },
    enabled: isLoggedIn && currentView === 'favorites' && favorites.length > 0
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

  const { data: quote } = useQuery({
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
    if (!showAuthForm) {
      return (
        <div 
          className="min-h-[100svh] w-full bg-cover bg-center flex flex-col items-center justify-center relative px-4"
          style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${landingImg})` }}
        >
          <div className="max-w-4xl w-full text-center space-y-8 animate-in fade-in zoom-in duration-700">
            <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter uppercase drop-shadow-2xl leading-tight">
              Investissez <br />
              <span className="text-blue-400">en Bourse</span> en Ligne
            </h1>
            <p className="text-xl md:text-2xl text-white/90 font-bold tracking-tight uppercase drop-shadow-lg">
              Tradez les actions, indices et devises
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button 
                onClick={() => setShowAuthForm(true)}
                className="h-16 px-10 text-xl font-black bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-xl shadow-2xl transition-all hover:scale-105 active:scale-95 uppercase tracking-tighter border-b-4 border-green-800"
                data-testid="button-open-account"
              >
                Ouvrir un Compte
              </Button>
              <Button 
                variant="outline"
                className="h-16 px-10 text-xl font-black bg-white/10 hover:bg-white/20 text-white border-white/40 backdrop-blur-md rounded-xl shadow-2xl transition-all hover:scale-105 active:scale-95 uppercase tracking-tighter"
              >
                En Savoir Plus
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-center justify-center min-h-[100svh] bg-white overflow-hidden relative">
        <Button 
          variant="ghost" 
          onClick={() => setShowAuthForm(false)}
          className="absolute top-4 left-4 font-black text-slate-400 hover:text-blue-600 uppercase text-xs tracking-widest"
        >
          <ChevronLeft className="w-5 h-5 mr-1" />
          Retour
        </Button>
        <Card className="w-full max-w-md mx-4 shadow-xl border-0 bg-white rounded-[2rem]">
          <CardHeader className="space-y-2 pb-8 pt-10">
            <div className="mx-auto bg-blue-50 p-3 rounded-full w-fit">
              <TrendingUp className="w-8 h-8 text-blue-600" />
            </div>
            <CardTitle className="text-4xl font-black text-center text-slate-900 tracking-tighter uppercase">Cota-bourse</CardTitle>
            <p className="text-center text-slate-400 text-lg font-medium italic">Analyseur d'Actions Interactif</p>
          </CardHeader>
          <CardContent className="space-y-6 pb-10">
            <form onSubmit={handleAuth} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-500 font-bold ml-1 uppercase text-xs tracking-widest">Adresse Email</Label>
                <Input 
                  id="email" 
                  name="email" 
                  type="email" 
                  placeholder="VOTRE@EMAIL.COM" 
                  required 
                  className="h-14 bg-white border-slate-100 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-lg rounded-xl transition-all uppercase placeholder:opacity-30"
                  data-testid="input-email" 
                />
              </div>
              <Button type="submit" className="w-full h-14 text-xl font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-100 transition-all hover:scale-[1.01] active:scale-[0.99] uppercase tracking-tighter" data-testid="button-login">
                Accéder au Dashboard
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const BottomNav = () => (
    <div className={`fixed bottom-0 left-0 right-0 z-[200] px-4 pb-6 pt-2 bg-white border-t border-slate-100 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] transition-transform duration-200 ${isKeyboardOpen ? 'translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'}`}>
      <div className="max-w-md mx-auto flex justify-around items-center">
        {[
          { id: 'home', icon: HomeIcon, label: 'Accueil' },
          { id: 'favorites', icon: Heart, label: 'Favoris' },
          { id: 'settings', icon: Settings, label: 'Paramètres' }
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setCurrentView(item.id as View);
              setSelectedStock(null);
            }}
            className={`flex flex-col items-center gap-1.5 p-2 transition-all flex-1 ${currentView === item.id ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <item.icon className={`w-6 h-6 ${currentView === item.id ? 'fill-blue-600/10 stroke-[2.5px]' : 'stroke-[2px]'}`} />
            <span className={`text-[10px] font-black uppercase tracking-widest ${currentView === item.id ? 'opacity-100' : 'opacity-70'}`}>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );

  const StockCard = ({ stock }: { stock: any }) => (
    <div
      onClick={() => setSelectedStock(stock.symbol)}
      className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:scale-[1.05] transition-all group text-center flex flex-col items-center gap-2 relative cursor-pointer"
      data-testid={`card-stock-${stock.symbol}`}
    >
      <button 
        onClick={(e) => toggleFavorite(e, stock.symbol)}
        className="absolute top-2 right-2 p-1 hover:bg-slate-100 rounded-full transition-all z-20"
      >
        <Heart className={`w-4 h-4 ${favorites.includes(stock.symbol) ? 'fill-rose-500 text-rose-500' : 'text-slate-300'}`} />
      </button>
      <div className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center overflow-hidden border border-slate-50">
        <img 
          src={stock.logoUrl || `https://logo.clearbit.com/${stock.symbol?.toLowerCase().split('-')[0]}.com`} 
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
    </div>
  );

  if (selectedStock && quote) {
    return (
      <div className="min-h-[100svh] bg-slate-50 text-slate-900 font-sans p-4 md:p-8 pb-32 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-6">
          <Button 
            variant="ghost" 
            onClick={() => setSelectedStock(null)} 
            className="flex items-center gap-2 font-black text-slate-500 hover:text-blue-600 p-0 hover:bg-transparent uppercase text-xs tracking-widest"
            data-testid="button-back"
          >
            <ChevronLeft className="w-5 h-5" />
            RETOUR
          </Button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-[2rem] bg-white shadow-xl flex items-center justify-center border border-slate-50 overflow-hidden relative">
                <img 
                  src={`https://logo.clearbit.com/${quote.symbol?.toLowerCase().split('-')[0]}.com`} 
                  alt={quote.symbol} 
                  className="w-12 h-12 object-contain" 
                  onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${quote.symbol}&background=random`; }} 
                />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase">{quote.symbol}</h2>
                  <button 
                    onClick={(e) => toggleFavorite(e, quote.symbol)}
                    className="p-2 hover:bg-slate-100 rounded-full transition-all"
                  >
                    <Heart className={`w-8 h-8 ${favorites.includes(quote.symbol) ? 'fill-rose-500 text-rose-500' : 'text-slate-300'}`} />
                  </button>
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
                        <YAxis domain={['auto', 'auto']} stroke="#94a3b8" fontSize={12} tickFormatter={(val) => `$${val.toLocaleString()}`} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: 'none', borderRadius: '24px', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)', padding: '24px' }} itemStyle={{ color: '#2563eb', fontWeight: '900', fontSize: '1.2rem' }} labelStyle={{ color: '#64748b', fontWeight: 'bold', marginBottom: '8px' }} formatter={(val: number) => [`$${val.toLocaleString()}`, 'PRIX']} labelFormatter={(label) => new Date(label).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} />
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
        <BottomNav />
      </div>
    );
  }

  const stocksToDisplay = currentView === 'favorites' 
    ? favoriteStocksData
    : popularStocks;

  return (
    <div className="min-h-[100svh] bg-slate-50 text-slate-900 font-sans p-4 md:p-6 pb-40 overflow-y-auto">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex justify-between items-center gap-3 flex-wrap bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 text-blue-600">
            <div className="bg-blue-600 p-2 rounded-lg shadow-blue-200 shadow-lg">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-black text-slate-900 tracking-tighter uppercase">COTA-BOURSE</h1>
          </div>
          <div className="flex items-center gap-4 flex-1 max-w-2xl justify-end">
            <div className="relative group flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <Input
                placeholder="RECHERCHER"
                className="pl-9 h-10 bg-slate-50 border-slate-100 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 rounded-xl transition-all font-bold text-xs"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => {
                  // Option B: Cacher quand focus
                  if (window.innerWidth < 768) setIsKeyboardOpen(true);
                }}
                onBlur={() => {
                  // Option B: Réapparaître quand blur
                  if (window.innerWidth < 768) {
                    setTimeout(() => setIsKeyboardOpen(false), 200);
                  }
                }}
                data-testid="input-search"
              />
              {searchResults && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 border border-slate-100 rounded-xl divide-y divide-slate-50 overflow-hidden bg-white shadow-2xl z-[150]">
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
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-slate-500 font-bold hover:text-rose-600 hover:bg-rose-50 rounded-xl h-10 uppercase text-[10px] tracking-widest" data-testid="button-logout">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </header>

        {currentView === 'settings' ? (
          <Card className="border-0 shadow-xl rounded-[2rem] bg-white p-8">
            <h2 className="text-3xl font-black tracking-tighter uppercase mb-6">Paramètres</h2>
            <div className="space-y-6">
              <div className="flex justify-between items-center p-6 rounded-3xl bg-slate-50 border border-slate-100">
                <div>
                  <div className="font-black text-slate-900">Utilisateur</div>
                  <div className="text-xs text-slate-400 font-bold uppercase tracking-widest">{userEmail}</div>
                </div>
                <div className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-tighter ${isPremium ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}>
                  {isPremium ? 'Version PRO' : 'Version Gratuit'}
                </div>
              </div>
              
              {!isPremium && (
                <Button onClick={() => setShowUpgradeModal(true)} className="w-full h-14 bg-gradient-to-r from-amber-400 to-amber-600 text-white font-black uppercase tracking-tighter rounded-2xl shadow-lg shadow-amber-100 flex items-center justify-center gap-3">
                  <Crown className="w-6 h-6" />
                  Passer à Cota-Bourse PRO
                </Button>
              )}

              <div className="flex justify-between items-center p-6 rounded-3xl bg-slate-50 border border-slate-100">
                <div>
                  <div className="font-black text-slate-900">Notifications</div>
                  <div className="text-xs text-slate-400 font-bold uppercase tracking-widest">Alertes de prix</div>
                </div>
                <div className="w-12 h-6 bg-blue-600 rounded-full relative"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div></div>
              </div>
            </div>
          </Card>
        ) : (
          <>
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-slate-500">
                {currentView === 'favorites' ? <Heart className="w-4 h-4 text-rose-500 fill-rose-500" /> : <Star className="w-4 h-4 text-amber-400 fill-amber-400" />}
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em]">
                  {currentView === 'favorites' ? 'VOS FAVORIS' : 'ACTIONS POPULAIRES'}
                </h2>
                {currentView === 'favorites' && !isPremium && (
                  <span className="text-[10px] font-black bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full uppercase">
                    {favorites.length}/3
                  </span>
                )}
              </div>
              {stocksToDisplay && stocksToDisplay.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-3">
                  {stocksToDisplay.map((stock: any) => (
                    <StockCard key={stock.symbol} stock={stock} />
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-200">
                  <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">
                    {currentView === 'favorites' ? 'AUCUN FAVORI POUR LE MOMENT' : 'CHARGEMENT DES DONNÉES...'}
                  </p>
                </div>
              )}
            </section>

            {currentView === 'home' && (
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
                    <p className="text-[10px] font-black uppercase tracking-widest">SÉLECTIONNEZ UNE ACTION POUR VOIR LES DÉTAILS</p>
                  </div>
                </Card>
              </section>
            )}
          </>
        )}
      </div>
      <BottomNav />

      <Dialog open={showUpgradeModal} onOpenChange={setShowUpgradeModal}>
        <DialogContent className="sm:max-w-md bg-white rounded-[2.5rem] p-8 border-0 shadow-2xl overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-amber-100 rounded-full blur-3xl opacity-50"></div>
          <DialogHeader className="space-y-4 text-center">
            <div className="mx-auto bg-amber-100 p-4 rounded-3xl w-fit">
              <Crown className="w-10 h-10 text-amber-600" />
            </div>
            <DialogTitle className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Limite Atteinte !</DialogTitle>
            <DialogDescription className="text-slate-500 font-bold uppercase text-xs tracking-widest">
              Vous avez atteint la limite de 3 favoris pour la version gratuite.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 mt-8">
            <Button onClick={handleUpgrade} className="h-16 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-black uppercase tracking-tighter rounded-2xl shadow-xl shadow-blue-100 flex items-center justify-center gap-3 transition-transform hover:scale-[1.02]">
              <Crown className="w-6 h-6" />
              Passer à Cota-Bourse PRO
            </Button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100"></span></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-slate-400 font-black tracking-widest">OU</span></div>
            </div>
            <Button onClick={handleWatchAd} variant="outline" className="h-16 border-2 border-slate-100 text-slate-700 font-black uppercase tracking-tighter rounded-2xl hover:bg-slate-50 flex items-center justify-center gap-3 transition-transform hover:scale-[1.02]">
              <PlayCircle className="w-6 h-6 text-emerald-500" />
              Regarder une pub (+1 place)
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
