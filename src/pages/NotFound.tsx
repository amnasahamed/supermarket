import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileQuestion, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen bg-sand flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        {/* Animated Icon */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ 
            type: "spring",
            stiffness: 260,
            damping: 20,
            duration: 0.8 
          }}
          className="mb-8"
        >
          <div className="relative inline-block">
            <motion.div
              animate={{ 
                y: [0, -10, 0],
              }}
              transition={{ 
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="w-32 h-32 rounded-full bg-gradient-to-br from-sage/20 to-mint/20 flex items-center justify-center"
            >
              <FileQuestion className="w-16 h-16 text-sage" strokeWidth={1.5} />
            </motion.div>
            {/* Decorative circles */}
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-lavender/40"
            />
            <motion.div
              animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.5, 0.2] }}
              transition={{ duration: 2.5, repeat: Infinity, delay: 0.3 }}
              className="absolute -bottom-1 -left-3 w-6 h-6 rounded-full bg-coral/40"
            />
          </div>
        </motion.div>

        {/* 404 Text */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-8xl sm:text-9xl font-bold font-heading text-transparent bg-clip-text bg-gradient-to-r from-sage via-lavender to-mint mb-4"
        >
          404
        </motion.h1>

        {/* Heading */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-2xl sm:text-3xl font-semibold font-heading text-slate mb-4"
        >
          Page Not Found
        </motion.h2>

        {/* Message */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="text-grey font-body text-base sm:text-lg mb-8 leading-relaxed"
        >
          Oops! The page you're looking for seems to have wandered off. 
          It might have been moved, deleted, or never existed in the first place.
        </motion.p>

        {/* Home Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <Link to="/">
            <Button
              size="lg"
              className="bg-sage hover:bg-sage/90 text-white font-medium px-8 py-6 text-base rounded-xl shadow-soft hover:shadow-hover transition-all duration-300 group"
            >
              <motion.span
                className="flex items-center gap-2"
                whileHover={{ x: 3 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <Home className="w-5 h-5 group-hover:scale-110 transition-transform" />
                Back to Home
              </motion.span>
            </Button>
          </Link>
        </motion.div>

        {/* Additional help text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="mt-8 text-sm text-grey/70 font-body"
        >
          Lost? Try checking the URL or navigate using the menu above.
        </motion.p>
      </div>
    </div>
  );
};

export default NotFound;
