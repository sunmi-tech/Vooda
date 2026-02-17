"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    kakao: any;
  }
}

const KAKAO_MAP_KEY = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY || "b6df1162a72df79d6d3f5ba772873d73";
const KAKAO_SDK_URL = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_MAP_KEY}&libraries=services&autoload=false`;

export default function KakaoMapLoader() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const loadSDK = () => {
      if (window.kakao?.maps?.load) {
        window.kakao.maps.load(() => {
          if (window.kakao?.maps?.services?.Geocoder) {
            window.dispatchEvent(new Event("kakao-maps-loaded"));
          } else {
            setTimeout(() => {
              if (window.kakao?.maps?.services?.Geocoder) {
                window.dispatchEvent(new Event("kakao-maps-loaded"));
              }
            }, 500);
          }
        });
        return true;
      }
      return false;
    };

    // 이미 스크립트가 있는지 확인
    const existingScript = document.querySelector(`script[src*="dapi.kakao.com/v2/maps/sdk.js"]`);
    if (existingScript) {
      if (loadSDK()) return;
      if (window.kakao?.maps?.services?.Geocoder) {
        window.dispatchEvent(new Event("kakao-maps-loaded"));
      }
      return;
    }

    // SDK가 이미 로드되어 있으면
    if (loadSDK()) return;
    if (window.kakao?.maps?.services?.Geocoder) {
      window.dispatchEvent(new Event("kakao-maps-loaded"));
      return;
    }

    // 새 스크립트 추가
    const script = document.createElement("script");
    script.src = KAKAO_SDK_URL;
    script.async = true;
    script.charset = "UTF-8";

    script.onload = () => {
      let retryCount = 0;
      const retryInterval = setInterval(() => {
        retryCount++;
        if (loadSDK() || retryCount >= 20) {
          clearInterval(retryInterval);
        }
      }, 100);
    };

    document.head.appendChild(script);
  }, []);

  return null;
}
