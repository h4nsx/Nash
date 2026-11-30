import { useState, useEffect } from 'react';
import Head from 'next/head';
import { apiClient } from '@/lib/api/client';

interface FaqItem {
  id: string;
  question: string;
  answerHtml: string;
  category: string;
}

export default function FaqPage() {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);

  useEffect(() => {
    apiClient<FaqItem[]>('/cms/faqs').then((res) => {
      if (res.success && res.data) setFaqs(res.data);
    }).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-6">
      <Head><title>Câu hỏi thường gặp (FAQ) | NASH</title></Head>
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
            <div className="prose prose-sm max-w-none mt-3 pt-3 border-t border-border text-text-secondary" dangerouslySetInnerHTML={{ __html: f.answerHtml }} />
          </details>
        ))}
        {faqs.length === 0 && <p className="text-sm text-text-muted">Chưa có câu hỏi nào.</p>}
      </div>
    </div>
  );
}

