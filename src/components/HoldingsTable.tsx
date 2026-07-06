import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { formatCurrency, formatCrypto } from '../utils/format';
import type { Holding } from '../api/mockData';
import styles from './HoldingsTable.module.css';
import { ArrowUpDown } from 'lucide-react';

interface HoldingsTableProps {
  holdings: Holding[];
  selectedCoins: Set<string>;
  onSelectCoin: (coin: string) => void;
  onSelectAll: (selectAll: boolean) => void;
}

type SortConfig = {
  key: keyof Holding | 'stcgGain' | 'ltcgGain' | null;
  direction: 'ascending' | 'descending';
};

const HoldingsTable: React.FC<HoldingsTableProps> = ({ 
  holdings, 
  selectedCoins, 
  onSelectCoin, 
  onSelectAll 
}) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: 'ascending' });

  const isAllSelected = holdings.length > 0 && selectedCoins.size === holdings.length;

  const handleSort = (key: keyof Holding | 'stcgGain' | 'ltcgGain') => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const sortedHoldings = React.useMemo(() => {
    let sortableItems = [...holdings];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        let aValue: any;
        let bValue: any;

        switch (sortConfig.key) {
          case 'stcgGain':
            aValue = a.stcg.gain;
            bValue = b.stcg.gain;
            break;
          case 'ltcgGain':
            aValue = a.ltcg.gain;
            bValue = b.ltcg.gain;
            break;
          case 'coin':
          case 'currentPrice':
          case 'totalHolding':
            aValue = a[sortConfig.key];
            bValue = b[sortConfig.key];
            break;
          default:
            aValue = 0;
            bValue = 0;
        }

        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [holdings, sortConfig]);

  return (
    <motion.div 
      className={styles.tableContainer}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
    >
      <div className={styles.tableHeader}>
        <h3 className={styles.tableTitle}>Your Holdings</h3>
        <span className={styles.subtext}>{holdings.length} Assets Found</span>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th style={{ width: '50px' }}>
                <div className={styles.checkboxContainer}>
                  <input 
                    type="checkbox" 
                    className={styles.checkbox}
                    checked={isAllSelected}
                    onChange={(e) => onSelectAll(e.target.checked)}
                  />
                </div>
              </th>
              <th onClick={() => handleSort('coin')} style={{ cursor: 'pointer' }}>
                Asset <ArrowUpDown size={14} style={{ display: 'inline', verticalAlign: 'middle', marginLeft: '4px' }}/>
              </th>
              <th onClick={() => handleSort('totalHolding')} style={{ cursor: 'pointer' }}>
                Holdings <ArrowUpDown size={14} style={{ display: 'inline', verticalAlign: 'middle', marginLeft: '4px' }}/>
              </th>
              <th onClick={() => handleSort('currentPrice')} style={{ cursor: 'pointer' }}>
                Current Price <ArrowUpDown size={14} style={{ display: 'inline', verticalAlign: 'middle', marginLeft: '4px' }}/>
              </th>
              <th onClick={() => handleSort('stcgGain')} style={{ cursor: 'pointer' }}>
                Short-Term Gain <ArrowUpDown size={14} style={{ display: 'inline', verticalAlign: 'middle', marginLeft: '4px' }}/>
              </th>
              <th onClick={() => handleSort('ltcgGain')} style={{ cursor: 'pointer' }}>
                Long-Term Gain <ArrowUpDown size={14} style={{ display: 'inline', verticalAlign: 'middle', marginLeft: '4px' }}/>
              </th>
              <th>Amount to Sell</th>
            </tr>
          </thead>
          <tbody>
            {sortedHoldings.map((holding, index) => {
              const id = `${holding.coin}-${holding.coinName}`;
              const isSelected = selectedCoins.has(id);
              return (
                <tr key={`${id}-${index}`} className={isSelected ? styles.selected : ''}>
                  <td>
                    <div className={styles.checkboxContainer}>
                      <input 
                        type="checkbox" 
                        className={styles.checkbox}
                        checked={isSelected}
                        onChange={() => onSelectCoin(id)}
                      />
                    </div>
                  </td>
                  <td>
                    <div className={styles.assetInfo}>
                      <img src={holding.logo} alt={holding.coinName} className={styles.assetLogo} onError={(e) => { e.currentTarget.src = 'https://koinx-statics.s3.ap-south-1.amazonaws.com/currencies/DefaultCoin.svg'; }}/>
                      <div className={styles.assetDetails}>
                        <span className={styles.assetCoin}>{holding.coin}</span>
                        <span className={styles.assetName} title={holding.coinName}>{holding.coinName}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div>
                      {formatCrypto(holding.totalHolding)} {holding.coin}
                      <span className={styles.subtext}>Avg: {formatCurrency(holding.averageBuyPrice)}</span>
                    </div>
                  </td>
                  <td>{formatCurrency(holding.currentPrice)}</td>
                  <td>
                    <div className={holding.stcg.gain >= 0 ? styles.positive : styles.negative}>
                      {holding.stcg.gain >= 0 ? '+' : ''}{formatCurrency(holding.stcg.gain)}
                      <span className={styles.subtext}>Bal: {formatCrypto(holding.stcg.balance)}</span>
                    </div>
                  </td>
                  <td>
                    <div className={holding.ltcg.gain >= 0 ? styles.positive : styles.negative}>
                      {holding.ltcg.gain >= 0 ? '+' : ''}{formatCurrency(holding.ltcg.gain)}
                      <span className={styles.subtext}>Bal: {formatCrypto(holding.ltcg.balance)}</span>
                    </div>
                  </td>
                  <td>
                    {isSelected ? (
                      <span className={styles.amountToSell}>{formatCrypto(holding.totalHolding)} {holding.coin}</span>
                    ) : (
                      <span className={styles.subtext}>-</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

export default HoldingsTable;
