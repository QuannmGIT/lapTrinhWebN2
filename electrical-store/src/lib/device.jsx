/* eslint-disable react-refresh/only-export-components */

import { createContext, useContext, useEffect, useState } from 'react';

const MOBILE_BREAKPOINT = 768;

function detectIsMobile() {
  if (typeof window === 'undefined') return false;
  const width = window.innerWidth;
  if (width <= MOBILE_BREAKPOINT) return true;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const isMobileUA = /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  return isMobileUA && width <= 920;
}

const DeviceContext = createContext({
  isMobile: false,
  isLaptop: true,
  deviceType: 'laptop',
});

export function DeviceProvider({ children }) {
  const [isMobile, setIsMobile] = useState(() => detectIsMobile());

  useEffect(() => {
    const handleCheck = () => {
      const next = detectIsMobile();
      setIsMobile((prev) => (prev !== next ? next : prev));
    };

    handleCheck();

    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    window.addEventListener('resize', handleCheck, { passive: true });
    window.addEventListener('orientationchange', handleCheck, { passive: true });
    if (mql.addEventListener) {
      mql.addEventListener('change', handleCheck);
    }

    return () => {
      window.removeEventListener('resize', handleCheck);
      window.removeEventListener('orientationchange', handleCheck);
      if (mql.removeEventListener) {
        mql.removeEventListener('change', handleCheck);
      }
    };
  }, []);

  useEffect(() => {
    const deviceType = isMobile ? 'mobile' : 'laptop';
    document.documentElement.setAttribute('data-device', deviceType);
    document.body.classList.toggle('is-mobile-ui', isMobile);
    document.body.classList.toggle('is-laptop-ui', !isMobile);
  }, [isMobile]);

  return (
    <DeviceContext.Provider
      value={{
        isMobile,
        isLaptop: !isMobile,
        deviceType: isMobile ? 'mobile' : 'laptop',
      }}
    >
      {children}
    </DeviceContext.Provider>
  );
}

export function useDevice() {
  return useContext(DeviceContext);
}
