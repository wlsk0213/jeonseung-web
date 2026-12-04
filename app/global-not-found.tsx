import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

// 없는 주소(404) 화면 — 법인 홈(main)과 산재보상전문센터(sanjae) 두 틀로 나뉜 뒤로는
// 공통 틀이 없어, 이 파일이 문서 전체(html·body)를 직접 그린다. next.config의 experimental.globalNotFound 필요.
export const metadata: Metadata = {
  title: '페이지를 찾을 수 없습니다 | 노무법인 전승',
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body>
        <Header />
        <main>
          <div className="phero">
            <div className="wrap" style={{ textAlign: 'center', padding: '90px 24px' }}>
              <h1>페이지를 찾을 수 없습니다</h1>
              <p className="sub" style={{ margin: '14px auto 0' }}>
                주소가 바뀌었거나 없는 페이지입니다.
                <br />
                급하신 경우 대표전화 041-417-1915로 전화 주세요.
              </p>
              <div style={{ marginTop: 30 }}>
                <a
                  href="/"
                  style={{
                    display: 'inline-block',
                    background: '#fff',
                    color: 'var(--navy-800)',
                    fontWeight: 700,
                    padding: '13px 28px',
                    borderRadius: 5,
                  }}
                >
                  홈으로 돌아가기
                </a>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </body>
    </html>
  );
}
