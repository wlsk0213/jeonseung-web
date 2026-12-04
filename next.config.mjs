/** @type {import('next').NextConfig} */
const basePath = process.env.PAGES_BASE_PATH || '';

const nextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
  // 틀이 두 개(법인 홈·산재보상전문센터)라 없는 주소 화면은 app/global-not-found.tsx 가 맡는다.
  experimental: { globalNotFound: true },
};

export default nextConfig;
