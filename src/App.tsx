import React, { useState, useEffect } from 'react';
import { useTaxHarvestingData } from './hooks/useTaxHarvestingData';
import PreHarvestingCard from './components/PreHarvestingCard';
import AfterHarvestingCard from './components/AfterHarvestingCard';
import HoldingsTable from './components/HoldingsTable';
import { Sun, Moon, Hexagon } from 'lucide-react';
import './App.css';

function App() {
  const {
    loading,
    error,
    holdings,
    selectedCoins,
    handleSelectCoin,
    handleSelectAll,
    preNetStcg,
    preNetLtcg,
    preRealisedGains,
    postNetStcg,
    postNetLtcg,
    postRealisedGains,
  } = useTaxHarvestingData();

  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  if (loading) {
    return (
      <div className="app-container">
        <div className="loading-container">
          Loading your portfolio data...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-container">
        <div className="error-container">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-top">
          <div className="brand-logo">
            <div className="logo-icon">
              <Hexagon size={28} strokeWidth={2.5} />
            </div>
            <span className="brand-name">KoinX</span>
          </div>
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle Theme">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
        <div className="header-content">
          <h1>Tax Loss Harvesting</h1>
          <p>Optimize your portfolio by offsetting your capital gains with losses.</p>
        </div>
      </header>

      <main>
        <div className="cards-container">
          <PreHarvestingCard 
            netStcg={preNetStcg} 
            netLtcg={preNetLtcg} 
            realisedGains={preRealisedGains} 
          />
          <AfterHarvestingCard 
            netStcg={postNetStcg} 
            netLtcg={postNetLtcg} 
            realisedGains={postRealisedGains}
            preRealisedGains={preRealisedGains}
          />
        </div>

        <HoldingsTable 
          holdings={holdings}
          selectedCoins={selectedCoins}
          onSelectCoin={handleSelectCoin}
          onSelectAll={handleSelectAll}
        />
      </main>
    </div>
  );
}

export default App;
