import { ImageResponse } from "next/og";
import { profiles } from "@/data/profile";
import { isLocale, locales } from "@/i18n/config";
import { author } from "@/lib/site";

export const alt = author.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

/** Preview image for links shared on LinkedIn, WhatsApp and others. */
export default async function OpengraphImage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const headline = profiles[isLocale(lang) ? lang : locales[0]].headline;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)",
        color: "#f8fafc",
      }}
    >
      <div style={{ fontSize: 72, fontWeight: 700 }}>{author.name}</div>
      <div style={{ fontSize: 36, marginTop: 24, color: "#bfdbfe" }}>{headline}</div>
      <div style={{ fontSize: 28, marginTop: 48, color: "#94a3b8" }}>edelpino.vercel.app</div>
    </div>,
    size,
  );
}
