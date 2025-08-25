import React from 'react';
import { clsx } from 'clsx';

const Card = ({ children, className, variant = 'default', ...props }) => {
  const variants = {
    default: 'bg-white dark:bg-gray-800 shadow-soft border border-gray-100 dark:border-gray-700 transition-colors duration-200',
    dark: 'bg-dark text-text-secondary shadow-medium border border-dark-800',
    glass: 'glass-effect',
    gradient: 'bg-gradient-primary text-white shadow-medium',
  };

  return (
    <div
      className={clsx(
        'rounded-xl p-6',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

const CardHeader = ({ children, className, ...props }) => {
  return (
    <div
      className={clsx('border-b border-gray-100 dark:border-gray-700 pb-4 mb-6 transition-colors duration-200', className)}
      {...props}
    >
      {children}
    </div>
  );
};

const CardTitle = ({ children, className, ...props }) => {
  return (
    <h3
      className={clsx('text-lg font-semibold text-gray-900 dark:text-white transition-colors duration-200', className)}
      {...props}
    >
      {children}
    </h3>
  );
};

const CardContent = ({ children, className, ...props }) => {
  return (
    <div className={clsx(className)} {...props}>
      {children}
    </div>
  );
};

const CardFooter = ({ children, className, ...props }) => {
  return (
    <div
      className={clsx('border-t border-gray-100 dark:border-gray-700 pt-4 mt-6 transition-colors duration-200', className)}
      {...props}
    >
      {children}
    </div>
  );
};

Card.Header = CardHeader;
Card.Title = CardTitle;
Card.Content = CardContent;
Card.Footer = CardFooter;

export default Card;
