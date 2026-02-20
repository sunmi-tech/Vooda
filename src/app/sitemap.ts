// src/app/sitemap.ts
import { MetadataRoute } from "next";
import { supabaseAdmin } from "@/libs/supabase-admin";

const baseUrl = "https://vooda.co.kr";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 정적 페이지들
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/videos`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/channels`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/faq`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/login`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/signup/consent`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.2 },
    { url: `${baseUrl}/privacy`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.2 },
  ];

  // 동적 페이지들: 공개된 링크 페이지들
  let dynamicPages: MetadataRoute.Sitemap = [];
  
  try {
    const { data: pages, error } = await supabaseAdmin
      .from("pages")
      .select("handle, updated_at")
      .eq("is_published", true)
      .order("updated_at", { ascending: false });

    if (!error && pages) {
      dynamicPages = pages.map((page) => ({
        url: `${baseUrl}/links/${page.handle}`,
        lastModified: page.updated_at ? new Date(page.updated_at) : new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      }));
    }
  } catch (error) {
    console.error("Error fetching pages for sitemap:", error);
  }

  return [...staticPages, ...dynamicPages];
}
