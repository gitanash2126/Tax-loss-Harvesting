import { useState, useEffect, useMemo } from 'react';
import { fetchHoldings, fetchCapitalGains } from '../api/mockData';
import type { Holding, CapitalGains } from '../api/mockData';

export function useTaxHarvestingData() {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [capitalGains, setCapitalGains] = useState<CapitalGains | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCoins, setSelectedCoins] = useState<Set<string>>(new Set());

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [holdingsData, capitalGainsData] = await Promise.all([
          fetchHoldings(),
          fetchCapitalGains()
        ]);
        setHoldings(holdingsData);
        setCapitalGains(capitalGainsData);
      } catch (err) {
        setError('Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleSelectCoin = (id: string) => {
    setSelectedCoins(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectAll = (selectAll: boolean) => {
    if (selectAll) {
      setSelectedCoins(new Set(holdings.map(h => `${h.coin}-${h.coinName}`)));
    } else {
      setSelectedCoins(new Set());
    }
  };

  const postHarvestingGains = useMemo(() => {
    if (!capitalGains) return null;

    // Start from 0 instead of mirroring if that's what the user explicitly requested,
    // or if no coins are selected, return 0.
    if (selectedCoins.size === 0) {
      return {
        stcg: { profits: 0, losses: 0 },
        ltcg: { profits: 0, losses: 0 }
      };
    }

    // When coins are selected, we apply them to the base capital gains.
    let { stcg, ltcg } = capitalGains;
    let postStcgProfits = stcg.profits;
    let postStcgLosses = stcg.losses;
    let postLtcgProfits = ltcg.profits;
    let postLtcgLosses = ltcg.losses;

    holdings.forEach(holding => {
      const id = `${holding.coin}-${holding.coinName}`;
      if (selectedCoins.has(id)) {
        // STCG Logic
        if (holding.stcg.gain > 0) {
          postStcgProfits += holding.stcg.gain;
        } else if (holding.stcg.gain < 0) {
          postStcgLosses += Math.abs(holding.stcg.gain);
        }

        // LTCG Logic
        if (holding.ltcg.gain > 0) {
          postLtcgProfits += holding.ltcg.gain;
        } else if (holding.ltcg.gain < 0) {
          postLtcgLosses += Math.abs(holding.ltcg.gain);
        }
      }
    });

    return {
      stcg: {
        profits: postStcgProfits,
        losses: postStcgLosses,
      },
      ltcg: {
        profits: postLtcgProfits,
        losses: postLtcgLosses,
      }
    };
  }, [holdings, capitalGains, selectedCoins]);

  // Derived values
  const preNetStcg = capitalGains ? capitalGains.stcg.profits - capitalGains.stcg.losses : 0;
  const preNetLtcg = capitalGains ? capitalGains.ltcg.profits - capitalGains.ltcg.losses : 0;
  const preRealisedGains = preNetStcg + preNetLtcg;

  const postNetStcg = postHarvestingGains ? postHarvestingGains.stcg.profits - postHarvestingGains.stcg.losses : 0;
  const postNetLtcg = postHarvestingGains ? postHarvestingGains.ltcg.profits - postHarvestingGains.ltcg.losses : 0;
  const postRealisedGains = postNetStcg + postNetLtcg;

  return {
    loading,
    error,
    holdings,
    capitalGains,
    postHarvestingGains,
    selectedCoins,
    handleSelectCoin,
    handleSelectAll,
    preNetStcg,
    preNetLtcg,
    preRealisedGains,
    postNetStcg,
    postNetLtcg,
    postRealisedGains,
  };
}
