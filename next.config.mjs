/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV !== 'production';

// 静态导出模式（用于 GitHub Pages 等纯静态托管）：
//   STATIC_EXPORT=1 STATIC_BASE_PATH=/youth-ai-governance npm run build:static
// 该模式下只构建 app/(site) 下的公开页面，app/api 与 app/admin 的 *.server.js 不参与构建。
const isStatic = process.env.STATIC_EXPORT === '1';
const basePath = isStatic ? (process.env.STATIC_BASE_PATH || '') : '';

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src 'self' https://player.bilibili.com https://www.youtube.com https://player.vimeo.com https://player.youku.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

const nextConfig = {
  // 静态模式不匹配 *.server.js，因此 API 路由与管理后台不会进入导出产物
  pageExtensions: isStatic ? ['js', 'jsx'] : ['js', 'jsx', 'server.js', 'server.jsx'],
  ...(isStatic
    ? { output: 'export', trailingSlash: true, basePath, images: { unoptimized: true } }
    : {
        serverExternalPackages: ['better-sqlite3', 'sharp'],
        experimental: { serverActions: { bodySizeLimit: '2mb' } },
      }),
  poweredByHeader: false,
  async headers() {
    if (isStatic) return [];
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
