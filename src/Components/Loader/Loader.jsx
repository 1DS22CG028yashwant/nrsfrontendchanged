import React from 'react';
import './Loader.css';
import { motion, AnimatePresence } from 'framer-motion';

const Loader = () => {
  return (
    <AnimatePresence>
      <motion.div
        className="loader-wrapper"
        initial={{ opacity: 1 }}
        animate={{ opacity: 1 }}
        exit={{
          opacity: 0,
          scale: 0.96,
          transition: { duration: 0.8, ease: 'easeInOut' }
        }}
      >
        <motion.img
          src="/images/jalebi11.png"
          alt="Loading"
          className="loader-laddu"
          initial={{ rotate: 0 }}
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
        />

        <motion.p
          className="loader-text"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          Bringing sweetness to your screen
        </motion.p>
      </motion.div>
    </AnimatePresence>
  );
};

export default Loader;
