import { useState, useEffect } from 'react';
import Head from 'next/head';
import { AdminLayout } from '@/components/admin/AdminLayout';
import dynamic from 'next/dynamic';
const RichTextEditor = dynamic(
  () => import('@/components/editor/RichTextEditor').then((m) => m.RichTextEditor),
  { ssr: false }
);
import { SelectField } from '@/components/ui/SelectField';
import { Pagination, paginateItems } from '@/components/ui/Pagination';
import { apiClient, ApiException } from '@/lib/api/client';
import { Mail, Tag, Users, FileCode2, Send, Trash2, Edit2, Save, Loader2, X } from 'lucide-react';

interface Inquiry {
  id: string;
  topicName: string;
  defaultCcEmails: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  status: string;
  adminNotes: string;
  ccEmailsUsed: string;
  lastReplyHtml: string;
  repliedAt?: string;
  createdAt: string;
}

interface Topic {
  id: string;
  name: string;
  description: string;
  defaultCcEmails: string;
  sortOrder: number;
  isActive: boolean;
}

interface CcContact {
  id: string;
  name: string;
  email: string;
  department: string;
  isActive: boolean;
}

interface EmailTemplate {
  id: string;
  key: string;
  name: string;
  subject: string;
  bodyHtml: string;
  isActive: boolean;
}

export default function AdminCrmPage() {
  const [tab, setTab] = useState<'inquiries' | 'topics' | 'cc' | 'templates'>('inquiries');
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [ccList, setCcList] = useState<CcContact[]>([]);
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [inquiriesPage, setInquiriesPage] = useState(1);
  const [topicsPage, setTopicsPage] = useState(1);
  const [templatesPage, setTemplatesPage] = useState(1);
  const [ccPage, setCcPage] = useState(1);
  const CRM_PAGE_SIZE = 6;

  // Reply Modal
  const [replyTarget, setReplyTarget] = useState<Inquiry | null>(null);
  const [replySubject, setReplySubject] = useState('');
  const [replyHtml, setReplyHtml] = useState('');
  const [replyNotes, setReplyNotes] = useState('');
  const [selectedCc, setSelectedCc] = useState<string[]>([]);
  const [manualCc, setManualCc] = useState('');
  const [sending, setSending] = useState(false);

  // Topic CRUD
  const [editTopicId, setEditTopicId] = useState<string | null>(null);
  const [topicForm, setTopicForm] = useState({ name: '', description: '', defaultCcEmails: '', sortOrder: 0, isActive: true });

  // CC Contact CRUD
  const [editCcId, setEditCcId] = useState<string | null>(null);
  const [ccForm, setCcForm] = useState({ name: '', email: '', department: '', isActive: true });

  // Template Edit
  const [editTpl, setEditTpl] = useState<EmailTemplate | null>(null);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [iRes, tRes, cRes, tplRes] = await Promise.all([
        apiClient<Inquiry[]>('/crm/inquiries'),
        apiClient<Topic[]>('/crm/admin/topics'),
        apiClient<CcContact[]>('/crm/cc-emails'),
        apiClient<EmailTemplate[]>('/crm/templates'),
      ]);
      if (iRes.success && iRes.data) setInquiries(iRes.data);
      if (tRes.success && tRes.data) setTopics(tRes.data);
      if (cRes.success && cRes.data) setCcList(cRes.data);
      if (tplRes.success && tplRes.data) setTemplates(tplRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const openReply = (inq: Inquiry) => {
    setReplyTarget(inq);
    setReplySubject(`Re: ${inq.subject}`);
    setReplyHtml('');
    setReplyNotes(inq.adminNotes || '');
    const defaults = inq.defaultCcEmails
      ? inq.defaultCcEmails.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    setSelectedCc(defaults);
    setManualCc('');
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyTarget) return;
    try {
      setSending(true);
      const manualList = manualCc.split(',').map((s) => s.trim()).filter(Boolean);
      const combinedCc = Array.from(new Set([...selectedCc, ...manualList]));
      await apiClient(`/crm/inquiries/${replyTarget.id}/reply`, {
        method: 'POST',
        body: JSON.stringify({
          subject: replySubject,
          bodyHtml: replyHtml,
          ccEmails: combinedCc,
          adminNotes: replyNotes,
        }),
      });
      setMsg(`Đã gửi email phản hồi tới ${replyTarget.senderEmail}.`);
      setReplyTarget(null);
      fetchAll();
    } catch (err) {
      setMsg(err instanceof ApiException ? err.error.message : 'Gửi email thất bại.');
    } finally {
      setSending(false);
    }
  };

  const handleUpdateInquiryMeta = async (inq: Inquiry, status: string, adminNotes: string) => {
    await apiClient(`/crm/inquiries/${inq.id}`, {
      method: 'PUT',
      body: JSON.stringify({ status, adminNotes }),
    });
    setMsg('Đã cập nhật trạng thái liên hệ.');
    fetchAll();
  };

  return (
    <AdminLayout requiredPermission="crm">
      <Head>
        <title>CRM & Email Liên hệ | NASH Admin</title>
      </Head>

      <div className="mx-auto max-w-6xl space-y-6">
        <div className="border-b border-border pb-4">
          <h1 className="text-xl font-bold tracking-tight">CRM — Quản lý Liên hệ & Email Tự động</h1>
          <p className="mt-1 text-xs text-text-secondary">
            Tiếp nhận hộp thư từ Form Liên hệ, ghi chú, trả lời email HTML kèm CC qua SMTP và quản trị chủ đề / mẫu email.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'inquiries', label: `Hộp thư (${inquiries.length})`, icon: Mail },
            { id: 'topics', label: 'Chủ đề Liên hệ', icon: Tag },
            { id: 'cc', label: 'Danh bạ CC Email', icon: Users },
            { id: 'templates', label: 'Mẫu Email HTML', icon: FileCode2 },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                  tab === t.id ? 'bg-primary text-white' : 'bg-surface border border-border text-text-secondary'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {msg && (
          <div className="rounded-lg border border-primary/30 bg-primary-soft px-4 py-2.5 text-xs font-medium text-primary">
            {msg}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : (
          <>
            {tab === 'inquiries' && (
              <div className="space-y-3">
                {paginateItems(inquiries, inquiriesPage, CRM_PAGE_SIZE).map((inq) => (
                  <div key={inq.id} className="rounded-xl border border-border bg-surface p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold">{inq.subject}</span>
                          <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-2xs font-semibold text-primary">
                            {inq.topicName}
                          </span>
                        </div>
                        <div className="text-xs text-text-muted mt-0.5">
                          Từ: <strong>{inq.senderName}</strong> ({inq.senderEmail}) · {new Date(inq.createdAt).toLocaleString('vi-VN')}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <SelectField
                          value={inq.status}
                          onChange={(e) => handleUpdateInquiryMeta(inq, e.target.value, inq.adminNotes)}
                          wrapperClassName="w-36"
                        >
                          <option value="New">Mới (New)</option>
                          <option value="InProgress">Đang xử lý</option>
                          <option value="Replied">Đã trả lời</option>
                          <option value="Closed">Đã đóng</option>
                        </SelectField>
                        <button onClick={() => openReply(inq)} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white cursor-pointer">
                          <Send className="h-3.5 w-3.5" />
                          Trả lời Email
                        </button>
                        <button onClick={async () => { if (confirm('Xóa liên hệ này?')) { await apiClient(`/crm/inquiries/${inq.id}`, { method: 'DELETE' }); fetchAll(); } }} className="p-1.5 rounded hover:bg-rose-50 text-rose-600 cursor-pointer">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-lg bg-surface-subtle p-3 text-xs text-foreground whitespace-pre-wrap">
                      {inq.message}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        defaultValue={inq.adminNotes}
                        placeholder="Ghi chú nội bộ (nhấn Enter để lưu)..."
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleUpdateInquiryMeta(inq, inq.status, (e.target as HTMLInputElement).value);
                          }
                        }}
                        className="flex-1 rounded-lg border border-border px-3 py-1.5 text-xs"
                      />
                      {inq.ccEmailsUsed && (
                        <span className="text-2xs text-text-muted">Đã CC: {inq.ccEmailsUsed}</span>
                      )}
                    </div>
                  </div>
                ))}
                {inquiries.length === 0 && (
                  <div className="rounded-xl border border-border bg-surface p-10 text-center text-xs text-text-muted">Chưa có liên hệ nào.</div>
                )}
                {inquiries.length > CRM_PAGE_SIZE && (
                  <Pagination page={inquiriesPage} total={inquiries.length} pageSize={CRM_PAGE_SIZE} onPageChange={setInquiriesPage} />
                )}
              </div>
            )}

            {tab === 'topics' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (editTopicId) {
                      await apiClient(`/crm/topics/${editTopicId}`, { method: 'PUT', body: JSON.stringify(topicForm) });
                      setMsg('Đã cập nhật chủ đề.');
                    } else {
                      await apiClient('/crm/topics', { method: 'POST', body: JSON.stringify(topicForm) });
                      setMsg('Đã tạo chủ đề mới.');
                    }
                    setEditTopicId(null);
                    setTopicForm({ name: '', description: '', defaultCcEmails: '', sortOrder: 0, isActive: true });
                    fetchAll();
                  }}
                  className="rounded-xl border border-border bg-surface p-5 space-y-3 h-fit"
                >
                  <h2 className="text-sm font-bold">{editTopicId ? 'Sửa chủ đề' : 'Thêm chủ đề liên hệ'}</h2>
                  <input type="text" required placeholder="Tên chủ đề (VD: Hỗ trợ thanh toán) *" value={topicForm.name} onChange={(e) => setTopicForm({ ...topicForm, name: e.target.value })} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  <input type="text" placeholder="Mô tả" value={topicForm.description} onChange={(e) => setTopicForm({ ...topicForm, description: e.target.value })} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  <input type="text" placeholder="Email CC mặc định (ngăn cách bởi dấu phẩy)" value={topicForm.defaultCcEmails} onChange={(e) => setTopicForm({ ...topicForm, defaultCcEmails: e.target.value })} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                    {editTopicId ? 'Lưu cập nhật' : 'Thêm chủ đề'}
                  </button>
                </form>

                <div className="rounded-xl border border-border bg-surface divide-y divide-border h-fit">
                  {paginateItems(topics, topicsPage, CRM_PAGE_SIZE).map((t) => (
                    <div key={t.id} className="p-4 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold">{t.name}</div>
                        <div className="text-2xs text-text-muted">CC mặc định: {t.defaultCcEmails || 'Không có'}</div>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => { setEditTopicId(t.id); setTopicForm({ ...t }); }} className="p-1.5 rounded hover:bg-surface-subtle cursor-pointer"><Edit2 className="h-3.5 w-3.5" /></button>
                        <button onClick={async () => { await apiClient(`/crm/topics/${t.id}`, { method: 'DELETE' }); fetchAll(); }} className="p-1.5 rounded hover:bg-rose-50 text-rose-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  ))}
                  {topics.length > CRM_PAGE_SIZE && (
                    <div className="px-4 pb-4">
                      <Pagination page={topicsPage} total={topics.length} pageSize={CRM_PAGE_SIZE} onPageChange={setTopicsPage} />
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'cc' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (editCcId) {
                      await apiClient(`/crm/cc-emails/${editCcId}`, { method: 'PUT', body: JSON.stringify(ccForm) });
                      setMsg('Đã cập nhật danh bạ CC.');
                    } else {
                      await apiClient('/crm/cc-emails', { method: 'POST', body: JSON.stringify(ccForm) });
                      setMsg('Đã thêm email CC.');
                    }
                    setEditCcId(null);
                    setCcForm({ name: '', email: '', department: '', isActive: true });
                    fetchAll();
                  }}
                  className="rounded-xl border border-border bg-surface p-5 space-y-3 h-fit"
                >
                  <h2 className="text-sm font-bold">{editCcId ? 'Sửa Email CC' : 'Thêm Email vào danh bạ CC'}</h2>
                  <input type="text" required placeholder="Tên người / Bộ phận *" value={ccForm.name} onChange={(e) => setCcForm({ ...ccForm, name: e.target.value })} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  <input type="email" required placeholder="Địa chỉ Email *" value={ccForm.email} onChange={(e) => setCcForm({ ...ccForm, email: e.target.value })} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  <input type="text" placeholder="Phòng ban (VD: Kế toán, Kỹ thuật)" value={ccForm.department} onChange={(e) => setCcForm({ ...ccForm, department: e.target.value })} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                    {editCcId ? 'Lưu cập nhật' : 'Thêm CC Email'}
                  </button>
                </form>

                <div className="rounded-xl border border-border bg-surface divide-y divide-border h-fit">
                  {paginateItems(ccList, ccPage, CRM_PAGE_SIZE).map((c) => (
                    <div key={c.id} className="p-4 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold">{c.name} ({c.department || 'Chung'})</div>
                        <div className="text-2xs text-text-muted">{c.email}</div>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => { setEditCcId(c.id); setCcForm({ ...c }); }} className="p-1.5 rounded hover:bg-surface-subtle cursor-pointer"><Edit2 className="h-3.5 w-3.5" /></button>
                        <button onClick={async () => { await apiClient(`/crm/cc-emails/${c.id}`, { method: 'DELETE' }); fetchAll(); }} className="p-1.5 rounded hover:bg-rose-50 text-rose-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  ))}
                  {ccList.length > CRM_PAGE_SIZE && (
                    <div className="px-4 pb-4">
                      <Pagination page={ccPage} total={ccList.length} pageSize={CRM_PAGE_SIZE} onPageChange={setCcPage} />
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'templates' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {paginateItems(templates, templatesPage, CRM_PAGE_SIZE).map((tpl) => (
                    <div key={tpl.id} className="rounded-xl border border-border bg-surface p-4 flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold">{tpl.name}</div>
                        <div className="text-2xs text-text-secondary mt-1">Tiêu đề: {tpl.subject}</div>
                      </div>
                      <button onClick={() => setEditTpl({ ...tpl })} className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-surface-subtle cursor-pointer">Chỉnh sửa</button>
                    </div>
                  ))}
                </div>
                {templates.length > CRM_PAGE_SIZE && (
                  <Pagination page={templatesPage} total={templates.length} pageSize={CRM_PAGE_SIZE} onPageChange={setTemplatesPage} />
                )}

                {editTpl && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await apiClient(`/crm/templates/${editTpl.id}`, { method: 'PUT', body: JSON.stringify(editTpl) });
                      setMsg('Đã lưu mẫu email.');
                      setEditTpl(null);
                      fetchAll();
                    }}
                    className="rounded-xl border border-border bg-surface p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold">Chỉnh sửa mẫu: {editTpl.name}</h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-2xs text-text-muted mr-1">Chèn nhanh thông tin tự động:</span>
                      {[
                        { label: '+ Tên khách hàng', token: '{{SENDER_NAME}}' },
                        { label: '+ Chủ đề', token: '{{TOPIC}}' },
                        { label: '+ Tiêu đề', token: '{{SUBJECT}}' },
                        { label: '+ Nội dung khách gửi', token: '{{MESSAGE}}' },
                        { label: '+ Nội dung trả lời', token: '{{REPLY_BODY}}' },
                      ].map((v) => (
                        <button
                          key={v.token}
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(v.token);
                            setMsg(`Đã sao chép "${v.label}" (${v.token}) — bạn chỉ cần dán (Ctrl+V) vào vị trí mong muốn.`);
                          }}
                          className="rounded-full border border-border bg-surface-subtle px-2.5 py-1 text-2xs font-medium text-foreground hover:border-primary hover:text-primary cursor-pointer"
                        >
                          {v.label}
                        </button>
                      ))}
                    </div>
                    <input type="text" value={editTpl.subject} onChange={(e) => setEditTpl({ ...editTpl, subject: e.target.value })} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                    <RichTextEditor key={editTpl.id} value={editTpl.bodyHtml} onChange={(html) => setEditTpl((prev) => (prev ? { ...prev, bodyHtml: html } : null))} />
                    <div className="flex gap-2">
                      <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white cursor-pointer"><Save className="h-3.5 w-3.5" />Lưu mẫu HTML</button>
                      <button type="button" onClick={() => setEditTpl(null)} className="rounded-lg border border-border px-3 py-2 text-xs cursor-pointer">Hủy</button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* HTML Reply Modal */}
      {replyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleSendReply} className="w-full max-w-2xl rounded-xl border border-border bg-surface p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-sm font-bold">Trả lời Email tới {replyTarget.senderEmail}</h3>
              <button type="button" onClick={() => setReplyTarget(null)} className="p-1 text-text-muted cursor-pointer"><X className="h-4 w-4" /></button>
            </div>
            <input type="text" required value={replySubject} onChange={(e) => setReplySubject(e.target.value)} placeholder="Tiêu đề Email" className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
            <div>
              <div className="text-xs font-semibold mb-1.5">Chọn CC từ danh bạ:</div>
              <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto">
                {ccList.map((c) => {
                  const active = selectedCc.includes(c.email);
                  return (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => setSelectedCc((prev) => active ? prev.filter((x) => x !== c.email) : [...prev, c.email])}
                      className={`rounded-full px-3 py-1 text-2xs font-semibold border cursor-pointer ${active ? 'bg-primary text-white border-primary' : 'bg-surface border-border text-text-secondary'}`}
                    >
                      {c.name} ({c.email})
                    </button>
                  );
                })}
              </div>
            </div>
            <input type="text" value={manualCc} onChange={(e) => setManualCc(e.target.value)} placeholder="Nhập thêm CC thủ công (ngăn cách bởi dấu phẩy)..." className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
            <RichTextEditor key={`reply-${replyTarget.id}`} value={replyHtml} onChange={(html) => setReplyHtml(html)} minHeight="180px" />
            <input type="text" value={replyNotes} onChange={(e) => setReplyNotes(e.target.value)} placeholder="Cập nhật ghi chú nội bộ..." className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReplyTarget(null)} className="rounded-lg border border-border px-4 py-2 text-xs cursor-pointer">Hủy</button>
              <button type="submit" disabled={sending} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Gửi Email qua SMTP
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}

