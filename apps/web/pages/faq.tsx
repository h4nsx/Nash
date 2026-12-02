import { useState, useEffect } from 'react';
import type { GetStaticProps } from 'next';
import Head from 'next/head';
import { apiGetCached } from '@/lib/api/client';
import { sanitizeHtml, safeJsonLd } from '@/lib/sanitize';

interface FaqItem {
  id: string;
  question: string;
  answerHtml: string;
  category: string;
}

export const getStaticProps: GetStaticProps<{ initialFaqs: FaqItem[] }> = async () => {
  try {
    const serverOrigin = process.env.BACKEND_API_ORIGIN?.replace(/\/$/, '');
    const apiBase = serverOrigin
      ? `${serverOrigin}/api/v1`
      : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
    const res = await fetch(`${apiBase}/cms/faqs`, { signal: AbortSignal.timeout(4000) });
    if (res.ok) {
      const json = (await res.json()) as { success?: boolean; data?: FaqItem[] };
      if (json.success && json.data) {
        return { props: { initialFaqs: json.data }, revalidate: 300 };
      }
    }
  } catch {
    // Fallback to empty array if API is unreachable during build
  }
  return { props: { initialFaqs: [] }, revalidate: 60 };
};

export default function FaqPage({ initialFaqs }: { initialFaqs: FaqItem[] }) {
  const [faqs, setFaqs] = useState<FaqItem[]>(initialFaqs);

  useEffect(() => {
    if (initialFaqs.length > 0) return;
    apiGetCached<FaqItem[]>('/cms/faqs', 300_000, {
      staleWhileRevalidate: true,
      persistPublic: true,
    })
      .then((res) => {
        if (res.success && res.data) setFaqs(res.data);
      })
      .catch(() => {});
  }, [initialFaqs.length]);

  const faqJsonLd =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answerHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
            },
          })),
        }
      : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-6">
      <Head>
        <title>Câu hỏi thường gặp (FAQ) | NASH</title>
        <meta
          name="description"
          content="Giải đáp các câu hỏi thường gặp về quy trình kiểm định kỹ năng, Smart Match, hợp đồng và thanh toán trên NASH."
        />
        {faqJsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
          />
        )}
      </Head>
      <div>
        <h1 className="text-3xl font-bold">Câu hỏi thường gặp (FAQ)</h1>
        <p className="mt-2 text-sm text-text-secondary">Giải đáp thắc mắc phổ biến về nền tảng NASH.</p>
      </div>
      <div className="space-y-3">
        {faqs.map((f) => (
          <details key={f.id} className="group rounded-xl border border-border bg-surface p-4">
            <summary className="cursor-pointer font-bold text-sm text-foreground flex items-center justify-between">
              <span>{f.question}</span>
              <span className="text-2xs font-semibold text-primary bg-primary-soft px-2 py-0.5 rounded">{f.category}</span>
            </summary>
            <div className="prose prose-sm max-w-none mt-3 pt-3 border-t border-border text-text-secondary" dangerouslySetInnerHTML={{ __html: sanitizeHtml(f.answerHtml) }} />
          </details>
        ))}
        {faqs.length === 0 && <p className="text-sm text-text-muted">Chưa có câu hỏi nào.</p>}
      </div>
    </div>
  );
}
