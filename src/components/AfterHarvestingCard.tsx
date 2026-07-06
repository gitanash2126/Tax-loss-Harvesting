import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '../utils/format';
import styles from './AfterHarvestingCard.module.css';
import { Sparkles, TrendingUp } from 'lucide-react';

interface AfterHarvestingCardProps {
  netStcg: number;
  netLtcg: number;
  realisedGains: number;
  preRealisedGains: number;
}

const AfterHarvestingCard: React.FC<AfterHarvestingCardProps> = ({ 
  netStcg, 
  netLtcg, 
  realisedGains, 
  preRealisedGains 
}) => {
  // Only show savings if post gains are less than pre gains AND post gains are not 0 (meaning we actually selected something)
  // Or better, only show savings if it's less than pre-gains, but if the user wants it to be 0 initially,
  // we shouldn't show huge savings when 0 is just the empty state.
  const isSaving = realisedGains < preRealisedGains && realisedGains !== 0;
  
  const taxSavings = (preRealisedGains - realisedGains) * 0.30;

  return (
    <motion.div 
      className={styles.card}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <div className={styles.header}>
        <h2 className={styles.title}>After Harvesting</h2>
        <Sparkles size={24} color="#60a5fa" />
      </div>

      <div className={styles.metricsRow}>
        <div className={styles.metric}>
          <span className={styles.metricLabel}>Net Short-Term</span>
          <span className={`${styles.metricValue} ${netStcg >= 0 ? styles.positive : styles.negative}`}>
            {netStcg >= 0 ? '+' : ''}{formatCurrency(netStcg)}
          </span>
        </div>
        <div className={styles.metric}>
          <span className={styles.metricLabel}>Net Long-Term</span>
          <span className={`${styles.metricValue} ${netLtcg >= 0 ? styles.positive : styles.negative}`}>
            {netLtcg >= 0 ? '+' : ''}{formatCurrency(netLtcg)}
          </span>
        </div>
      </div>

      <div className={styles.netGainsContainer}>
        <span className={styles.netGainsLabel}>Realised Capital Gains</span>
        <motion.span 
          key={realisedGains}
          initial={{ scale: 0.9, opacity: 0.8 }}
          animate={{ scale: 1, opacity: 1 }}
          className={styles.netGainsValue}
        >
          {formatCurrency(realisedGains)}
        </motion.span>
      </div>

      <AnimatePresence>
        {isSaving && (
          <motion.div 
            className={styles.savingsBanner}
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: '1rem' }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
          >
            <TrendingUp size={20} />
            <span>You're going to save {formatCurrency(taxSavings)} in taxes</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AfterHarvestingCard;
