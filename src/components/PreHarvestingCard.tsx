import React from 'react';
import { motion } from 'framer-motion';
import { formatCurrency } from '../utils/format';
import styles from './PreHarvestingCard.module.css';
import { Wallet } from 'lucide-react';

interface PreHarvestingCardProps {
  netStcg: number;
  netLtcg: number;
  realisedGains: number;
}

const PreHarvestingCard: React.FC<PreHarvestingCardProps> = ({ netStcg, netLtcg, realisedGains }) => {
  return (
    <motion.div 
      className={styles.card}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className={styles.header}>
        <h2 className={styles.title}>Pre-Harvesting</h2>
        <Wallet size={24} color="var(--text-secondary)" />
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
    </motion.div>
  );
};

export default PreHarvestingCard;
