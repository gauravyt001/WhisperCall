import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  fullWidth?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '', 
  icon,
  ...props 
}) => {
  
  const baseStyles = "flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-semibold text-lg transition-all active:scale-95 duration-200 disabled:opacity-50 disabled:active:scale-100";
  
  const variants = {
    primary: "bg-ios-blue text-white shadow-ios-button hover:bg-blue-600 dark:hover:bg-blue-500",
    secondary: "bg-white dark:bg-gray-800 text-ios-blue dark:text-ios-blue shadow-ios-soft hover:bg-gray-50 dark:hover:bg-gray-700",
    danger: "bg-ios-red text-white shadow-ios-button hover:bg-red-600",
    ghost: "bg-transparent text-ios-gray hover:text-slate-900 dark:hover:text-white"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {icon && <span>{icon}</span>}
      {children}
    </button>
  );
};

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  variant?: 'normal' | 'danger';
}

export const IconButton: React.FC<IconButtonProps> = ({ 
  children, 
  active = false,
  variant = 'normal',
  className = '',
  ...props 
}) => {
  const base = "w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200 active:scale-90 shadow-lg backdrop-blur-md";
  
  let color = "bg-white/20 text-white hover:bg-white/30"; // Default translucent on dark bg
  
  if (variant === 'danger') {
    color = "bg-ios-red text-white hover:bg-red-600";
  } else if (active) {
    color = "bg-white text-slate-900 hover:bg-gray-100";
  } else {
     // Inactive call control style (translucent greyish)
     color = "bg-white/10 text-white border border-white/10 hover:bg-white/20";
  }

  return (
    <button className={`${base} ${color} ${className}`} {...props}>
      {children}
    </button>
  );
};