"use client";

import { useState, useEffect } from "react";
import { BlockConfig } from "@/app/(main)/links/design/types/block";

declare global {
  interface Window {
    kakao: any;
  }
}

const KAKAO_MAP_KEY = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY || "b6df1162a72df79d6d3f5ba772873d73";
const KAKAO_SDK_URL = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_MAP_KEY}&libraries=services&autoload=false`;

type MapEditorProps = {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
};

export default function MapEditor({ config, onChange }: MapEditorProps) {
  const [title, setTitle] = useState(config?.mapTitle || "");
  const [description, setDescription] = useState(config?.mapDescription || "");
  const [address, setAddress] = useState(config?.mapAddress || "");
  const [isSearching, setIsSearching] = useState(false);
  const [isApiReady, setIsApiReady] = useState(false);

  useEffect(() => {
    const checkSDK = () => {
      if (window.kakao?.maps?.services?.Geocoder) {
        setIsApiReady(true);
        return true;
      }
      return false;
    };

    const loadSDK = () => {
      if (window.kakao?.maps?.load) {
        window.kakao.maps.load(() => {
          if (window.kakao?.maps?.services?.Geocoder) {
            setIsApiReady(true);
            window.dispatchEvent(new Event("kakao-maps-loaded"));
          } else {
            setTimeout(() => {
              if (window.kakao?.maps?.services?.Geocoder) {
                setIsApiReady(true);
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

    const existingScript = document.querySelector(`script[src*="dapi.kakao.com/v2/maps/sdk.js"]`);
    if (existingScript) {
      if (loadSDK()) return;
      if (checkSDK()) return;
      
      const handleKakaoMapLoaded = () => {
        setTimeout(() => {
          if (!checkSDK()) {
            let retryCount = 0;
            const retryInterval = setInterval(() => {
              retryCount++;
              if (checkSDK() || retryCount >= 50) {
                clearInterval(retryInterval);
              }
            }, 100);
          }
        }, 500);
      };
      window.addEventListener("kakao-maps-loaded", handleKakaoMapLoaded);
      return () => window.removeEventListener("kakao-maps-loaded", handleKakaoMapLoaded);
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

    const handleKakaoMapLoaded = () => {
      setTimeout(() => {
        if (!checkSDK()) {
          let retryCount = 0;
          const retryInterval = setInterval(() => {
            retryCount++;
            if (checkSDK() || retryCount >= 50) {
              clearInterval(retryInterval);
            }
          }, 100);
        }
      }, 500);
    };

    window.addEventListener("kakao-maps-loaded", handleKakaoMapLoaded);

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
  }, []);

  const handleSearchAddress = () => {
    if (!address.trim()) {
      alert("주소를 입력해주세요.");
      return;
    }

    if (!isApiReady || !window.kakao?.maps?.services?.Geocoder) {
      alert("지도 API가 아직 로드되지 않았습니다. 잠시 후 다시 시도해주세요.");
      return;
    }

    setIsSearching(true);

    const geocoder = new window.kakao.maps.services.Geocoder();

    geocoder.addressSearch(address, (result: any[], status: string) => {
      setIsSearching(false);

      if (status === window.kakao.maps.services.Status.OK && result?.[0]) {
        const { y: lat, x: lng } = result[0];
        onChange({
          ...config,
          mapAddress: address,
          mapLat: Number(lat),
          mapLng: Number(lng),
        });
      } else {
        alert("주소를 찾을 수 없습니다. 정확한 주소를 입력해주세요.");
      }
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          타이틀
        </label>
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            onChange({ ...config, mapTitle: e.target.value });
          }}
          placeholder="예: 오시는 길"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
        />
      </div>

      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          설명
        </label>
        <textarea
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            onChange({ ...config, mapDescription: e.target.value });
          }}
          placeholder="예: 지하철 2호선 강남역 3번 출구에서 도보 5분"
          rows={3}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 resize-none"
        />
      </div>

      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          주소
        </label>

        <div className="flex gap-2">
          <input
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              onChange({ ...config, mapAddress: e.target.value });
            }}
            onKeyDown={(e) => e.key === "Enter" && handleSearchAddress()}
            placeholder="예: 서울특별시 강남구 테헤란로 152"
            className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
          />
          <button
            type="button"
            onClick={handleSearchAddress}
            disabled={isSearching || !address.trim() || !isApiReady}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              isSearching || !address.trim() || !isApiReady
                ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {isSearching ? "검색 중..." : "검색"}
          </button>
        </div>

        <p className="mt-1 text-xs text-slate-500">
          {isApiReady
            ? "주소를 입력하고 검색하면 지도가 표시됩니다."
            : "지도 API 로딩 중..."}
        </p>
      </div>

      {config?.mapLat && config?.mapLng && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-xs text-green-700">
            ✓ 주소가 등록되었습니다. 미리보기에서 지도를 확인할 수 있습니다.
          </p>
        </div>
      )}
    </div>
  );
}
