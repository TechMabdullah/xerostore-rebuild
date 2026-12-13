import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "XEROKHANN — Digital Plans & PKR Wallet",
    short_name: "XEROKHANN",
    description:
      "PKR wallet-based marketplace for verified AI, streaming, music, design, and VPN plans.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#4f46e5",
    icons: [
      {
        src: "/assets/new/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/assets/new/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/assets/new/icon-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
