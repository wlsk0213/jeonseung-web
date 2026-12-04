import Link from 'next/link';
import type { ReactNode } from 'react';
import { sjHref } from '@/lib/sanjae';

/**
 * 산재보상전문센터 구역 안의 링크. `to`는 옛 사이트 기준 경로('/guide/', '/posts/slug/' …)로 적는다.
 * 법인 홈 안으로 옮겨 온 페이지면 내부 링크, 아직 옮기지 않았으면 옛 사이트(sanjae.jinanomu.com) 주소로 나간다.
 */
export default function SjLink({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  const href = sjHref(to);
  return href.startsWith('/') ? (
    <Link className={className} href={href}>
      {children}
    </Link>
  ) : (
    <a className={className} href={href}>
      {children}
    </a>
  );
}
