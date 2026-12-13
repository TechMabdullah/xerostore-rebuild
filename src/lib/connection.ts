"use client";

import { useEffect, useState } from "react";

export interface DeviceProfile {
  isMobile: boolean;
  isLowEndOrSlow: boolean;
}

/**
 * Detects mobile viewport, Save-Data header, slow connection (2g/slow-2g),
 * or low-memory devices so we can disable heavy 3D/WebGL and cap preloader duration.
 */
export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>({
    isMobile: false,
    isLowEndOrSlow: false,
  });

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const isMobile = window.innerWidth < 768;
      const nav = navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
        deviceMemory?: number;
      };
      const saveData = Boolean(nav.connection?.saveData);
      const effectiveType = nav.connection?.effectiveType || "";
      const slowNet = effectiveType === "slow-2g" || effectiveType === "2g";
      const lowMem =
        typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2;

      setProfile({
        isMobile,
        isLowEndOrSlow: saveData || slowNet || lowMem,
      });
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  return profile;
}
