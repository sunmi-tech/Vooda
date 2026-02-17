"use client";

import { useEffect, useState } from "react";
import { Map, MapMarker, MapTypeControl, ZoomControl } from "react-kakao-maps-sdk";
import { BlockConfig } from "@/app/(main)/links/design/types/block";

declare global {
  interface Window {
    kakao: any;
  }
}

const KAKAO_MAP_KEY = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY || "b6df1162a72df79d6d3f5ba772873d73";
const KAKAO_SDK_URL = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_MAP_KEY}&libraries=services&autoload=false`;

type MapPreviewProps = {
  config?: BlockConfig;
};

export default function MapPreview({ config }: MapPreviewProps) {
  const title = config?.mapTitle || "";
  const description = config?.mapDescription || "";
  const address = config?.mapAddress || "";
  const lat = config?.mapLat;
  const lng = config?.mapLng;
  const [isSDKReady, setIsSDKReady] = useState(false);

  useEffect(() => {
    if (!lat || !lng) return;

    const checkSDK = () => {
      if (window.kakao?.maps?.Map) {
        setIsSDKReady(true);
        return true;
      }
      return false;
    };

    const loadSDK = () => {
      if (window.kakao?.maps?.load) {
        window.kakao.maps.load(() => {
          if (checkSDK()) {
            window.dispatchEvent(new Event("kakao-maps-loaded"));
          } else {
            setTimeout(() => {
              if (checkSDK()) {
                window.dispatchEvent(new Event("kakao-maps-loaded"));
              }
            }, 500);
          }
        });
        return true;
      }
      return false;
    };

    if (checkSDK()) return;

    const handleKakaoMapLoaded = () => {
      checkSDK();
    };
    window.addEventListener("kakao-maps-loaded", handleKakaoMapLoaded);

    const existingScript = document.querySelector(`script[src*="dapi.kakao.com/v2/maps/sdk.js"]`);
    if (existingScript) {
      if (loadSDK()) return;
      if (checkSDK()) return;
      
      let retryCount = 0;
      const retryInterval = setInterval(() => {
        retryCount++;
        if (checkSDK() || retryCount >= 50) {
          clearInterval(retryInterval);
        }
      }, 100);
      return () => {
        clearInterval(retryInterval);
        window.removeEventListener("kakao-maps-loaded", handleKakaoMapLoaded);
      };
    }

    if (window.kakao?.maps) {
      if (loadSDK()) return;
      if (checkSDK()) return;
    }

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

    let retryCount = 0;
    const interval = setInterval(() => {
      retryCount++;
      if (checkSDK() || retryCount >= 100) {
        clearInterval(interval);
      }
    }, 100);

    return () => {
      clearInterval(interval);
      window.removeEventListener("kakao-maps-loaded", handleKakaoMapLoaded);
    };
  }, [lat, lng]);

  if (!lat || !lng) {
    return (
      <div className="px-4 py-8">
        <div className="w-full h-64 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center">
          <div className="text-center">
            <p className="text-sm text-slate-500 mb-2">주소를 입력해주세요</p>
            <p className="text-xs text-slate-400">지도가 여기에 표시됩니다</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isSDKReady) {
    return (
      <div className="px-4 py-8">
        <div className="w-full h-64 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center">
          <div className="text-center">
            <p className="text-sm text-slate-500 mb-2">지도 로딩 중...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4">
      {/* 타이틀 */}
      {title && (
        <div className="mb-2">
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        </div>
      )}

      {/* 설명 */}
      {description && (
        <div className="mb-1">
          <p className="text-sm text-slate-600 whitespace-pre-line">{description}</p>
        </div>
      )}

      {/* 주소 표시 */}
      {address && (
        <div className="mb-3">
          <p className="text-xs text-slate-500">{address}</p>
        </div>
      )}

      {/* 지도 컨테이너 */}
      <div className="w-full h-64 rounded-lg border border-slate-200 overflow-hidden">
        <Map
          center={{ lat, lng }}
          style={{ width: "100%", height: "100%" }}
          level={3}
        >
          <MapMarker position={{ lat, lng }} />
          <MapTypeControl />
          <ZoomControl />
        </Map>
      </div>
    </div>
  );
}
