'use client';

import { useState, useEffect, useEffectEvent } from 'react';
import type { Point } from '@/lib/journey';
import type { Translate } from '@/lib/locale-copy';

export type Fix = Point & { accuracy: number; timestamp: number };
export type LocationProblem = 'insecure' | 'unsupported' | 'denied' | 'timeout' | 'unavailable';

export function locationHint(problem: LocationProblem, t: Translate) {
  switch (problem) {
    case 'insecure':
      return t(
        'Mở trang bằng HTTPS hoặc localhost để định vị.',
        'Open over HTTPS or localhost to locate yourself.',
        '请使用 HTTPS 或 localhost 定位。',
      );
    case 'unsupported':
      return t(
        'Trình duyệt này chưa hỗ trợ định vị.',
        'This browser does not support location.',
        '浏览器不支持定位。',
      );
    case 'denied':
      return t(
        'Hãy cho phép truy cập vị trí trong cài đặt trang web và thiết bị.',
        'Allow location in both site and device settings.',
        '请在网站和设备设置中允许定位。',
      );
    case 'timeout':
      return t(
        'Định vị quá lâu. Hãy ra chỗ thoáng và thử lại.',
        'Location timed out. Try again in an open area.',
        '定位超时，请在空旷处重试。',
      );
    default:
      return t(
        'Chưa xác định được vị trí. Hãy bật dịch vụ định vị và thử lại.',
        'Location unavailable. Turn on location services and retry.',
        '无法定位，请开启定位服务并重试。',
      );
  }
}

export function useDeviceLocation(active: boolean, t: Translate, notice: (s: string) => void) {
  const [locationRequest, requested] = useState(0);
  const [tracking, setTracking] = useState(false);
  const [spot, setSpot] = useState<Fix>();
  const [problem, setProblem] = useState<LocationProblem>();
  function clearLocation() {
    setTracking(false);
    setSpot(undefined);
    setProblem(undefined);
  }
  function locate() {
    setProblem(undefined);
    requested((n) => n + 1);
    setTracking(true);
  }
  const report = useEffectEvent((reason: LocationProblem) => {
    setTracking(false);
    setSpot(undefined);
    setProblem(reason);
    notice(locationHint(reason, t));
  });
  const acquired = useEffectEvent(() =>
    notice(t('Đã nhận vị trí thiết bị', 'Location acquired', '已获取设备位置')),
  );
  useEffect(() => {
    if (!tracking || !active) return;
    if (!window.isSecureContext) {
      report('insecure');
      return;
    }
    if (!navigator.geolocation) {
      report('unsupported');
      return;
    }
    let transient: ReturnType<typeof setTimeout> | undefined,
      watch: number | undefined,
      epoch = 0,
      announced = false;
    function stop() {
      ++epoch;
      clearTimeout(transient);
      transient = undefined;
      if (watch !== undefined) navigator.geolocation.clearWatch(watch);
      watch = undefined;
    }
    function follow() {
      stop();
      if (document.hidden) {
        setSpot(undefined);
        return;
      }
      const current = epoch;
      try {
        watch = navigator.geolocation.watchPosition(
          ({ coords, timestamp }) => {
            const { latitude: lat, longitude: lng, accuracy } = coords;
            if (current !== epoch || document.hidden) return;
            if (
              !Number.isFinite(lat + lng + accuracy) ||
              Math.abs(lat) > 90 ||
              Math.abs(lng) > 180 ||
              accuracy < 0
            ) {
              report('unavailable');
              return;
            }
            clearTimeout(transient);
            transient = undefined;
            setSpot({ lat, lng, accuracy, timestamp });
            if (!announced) {
              announced = true;
              acquired();
            }
          },
          (err) => {
            if (current !== epoch) return;
            // Switching providers can send POSITION_UNAVAILABLE immediately before a fresh fix.
            if (err.code === 2) {
              transient ??= setTimeout(() => {
                if (current !== epoch) return;
                stop();
                report('unavailable');
              }, 2000);
              return;
            }
            stop();
            report(err.code === 1 ? 'denied' : 'timeout');
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
        );
      } catch {
        report('unavailable');
      }
    }
    follow();
    document.addEventListener('visibilitychange', follow);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', follow);
    };
  }, [tracking, active]);
  useEffect(() => {
    if (!active) clearLocation();
  }, [active]);
  return { spot, locate, clearLocation, tracking, problem, locationRequest };
}
