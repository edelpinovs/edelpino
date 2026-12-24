import type { Metadata } from "next";
import "../globals.css";

// Own root layout: the editor lives outside /[lang] and has no site header or footer.
export const metadata: Metadata = { title: "Editor", robots: { index: false, follow: false } };

export default function EditorLayout({ children }: LayoutProps<"/editor">) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
