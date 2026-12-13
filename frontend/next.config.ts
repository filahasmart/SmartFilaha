import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // كل الشبكات المحلية (Wi‑Fi ديال الدار، الهاتف، hotspot...)
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*"],
};

export default nextConfig;