import { useState, useEffect } from 'react';
import Head from 'next/head';
import { apiClient, ApiException } from '@/lib/api/client';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { Send, CheckCircle2, Loader2 } from 'lucide-react';

interface Topic {
  id: string;
  name: string;
  description: string;
}

export default function ContactPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [form, setForm] = useState({ topicId: '', senderName: '', senderEmail: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient<Topic[]>('/crm/topics').then((res) => {
      if (res.success && res.data) {
        setTopics(res.data);
        if (res.data.length > 0) setForm((p) => ({ ...p, topicId: res.data![0].id }));
      }
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      await apiClient('/crm/contact', {
        method: 'POST',
        body: JSON.stringify({ ...form, topicId: form.topicId || null }),
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiException ? err.error.message : 'Không thể gửi liên hệ.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 space-y-6">
      <Head><title>Liên hệ & Hỗ trợ | NASH</title></Head>
      <div>
        <h1 className="text-3xl font-bold">Liên hệ với NASH</h1>
        <p className="mt-2 text-sm text-text-secondary">Chọn chủ đề và gửi thông tin, chúng tôi sẽ phản hồi qua email sớm nhất.</p>
      </div>

      {done ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-2 text-emerald-900">
          <CheckCircle2 className="h-8 w-8 mx-auto text-emerald-600" />
          <h2 className="text-base font-bold">Đã gửi liên hệ thành công!</h2>
          <p className="text-xs">Vui lòng kiểm tra hộp thư email của bạn để nhận thư xác nhận.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-surface p-6 space-y-4">
          {error && <div className="rounded-lg bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}
          {topics.length > 0 && (
            <div>
              <label className="block text-xs font-semibold mb-1">Chủ đề liên hệ</label>
              <CustomSelect
                value={form.topicId}
                onChange={(val) => setForm({ ...form, topicId: val })}
                options={topics.map((t) => ({ value: t.id, label: t.name }))}
                placeholder="Chọn chủ đề liên hệ..."
                ariaLabel="Chủ đề liên hệ"
              />
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Họ và tên *</label>
              <input type="text" required value={form.senderName} onChange={(e) => setForm({ ...form, senderName: e.target.value })} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Email *</label>
              <input type="email" required value={form.senderEmail} onChange={(e) => setForm({ ...form, senderEmail: e.target.value })} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Tiêu đề *</label>
            <input type="text" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Nội dung chi tiết *</label>
            <textarea rows={5} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
          </div>
          <button type="submit" disabled={sending} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-white cursor-pointer">
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Gửi liên hệ
          </button>
        </form>
      )}
    </div>
  );
}

