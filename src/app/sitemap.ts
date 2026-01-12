// src/app/sitemap.ts
import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://vooda.co.kr", lastModified: new Date() },
    { url: "https://vooda.co.kr/videos", lastModified: new Date() },
    { url: "https://vooda.co.kr/channels", lastModified: new Date() },
    { url: "https://vooda.co.kr/faq", lastModified: new Date() },
  ];
}
