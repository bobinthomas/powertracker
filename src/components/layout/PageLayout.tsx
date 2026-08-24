import React from 'react';

interface PageLayoutProps {
  header?: React.ReactNode;
  children: React.ReactNode;
  noScroll?: boolean;
  noPadding?: boolean;
  className?: string;
}

export const PageLayout: React.FC<PageLayoutProps> = ({
  header,
  children,
  noScroll = false,
  noPadding = false,
  className = '',
}) => {
  return (
    <div className={`flex-1 flex flex-col min-h-0 ${className}`}>
      {header && (
        <div className="app-header pt-7 pb-3">
          {header}
        </div>
      )}
      <div className={`app-content ${noScroll ? 'overflow-visible' : ''} ${noPadding ? '!p-0' : ''}`}>
        {children}
      </div>
    </div>
  );
};
