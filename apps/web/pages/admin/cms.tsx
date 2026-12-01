import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import { AdminLayout } from '@/components/admin/AdminLayout';
import dynamic from 'next/dynamic';
const RichTextEditor = dynamic(
  () => import('@/components/editor/RichTextEditor').then((m) => m.RichTextEditor),
  { ssr: false }
);
import { SelectField } from '@/components/ui/SelectField';
import { Pagination, paginateItems } from '@/components/ui/Pagination';
import { apiClient, apiUploadFile, ApiException } from '@/lib/api/client';
import { Plus, Edit2, Trash2, FileText, Newspaper, HelpCircle, Save, Loader2, Upload } from 'lucide-react';

interface Article {
  id: string;
  title: string;
  slug: string;
  category: string;
  contentHtml: string;
  contentJson: string;
  thumbnailUrl: string;
  isPublished: boolean;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
}

interface PageItem {
  id: string;
  title: string;
  slug: string;
  pageType: string;
  contentHtml: string;
  contentJson: string;
  isPublished: boolean;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
}

interface FaqItem {
  id: string;
  question: string;
  answerHtml: string;
  category: string;
  sortOrder: number;
  isPublished: boolean;
}

function toSlug(str: string) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export default function AdminCmsPage() {
  const [articlesPage, setArticlesPage] = useState(1);
  const [pagesPage, setPagesPage] = useState(1);
  const [faqsPage, setFaqsPage] = useState(1);
  const CMS_PAGE_SIZE = 6;
  const [tab, setTab] = useState<'articles' | 'pages' | 'faqs'>('articles');
  const [articles, setArticles] = useState<Article[]>([]);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const thumbRef = useRef<HTMLInputElement>(null);

  const [editArticleId, setEditArticleId] = useState<string | null>(null);
  const [articleForm, setArticleForm] = useState<Omit<Article, 'id'>>({
    title: '',
    slug: '',
    category: 'News',
    contentHtml: '',
    contentJson: '',
    thumbnailUrl: '',
    isPublished: true,
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
  });

  const [editPageId, setEditPageId] = useState<string | null>(null);
  const [pageForm, setPageForm] = useState<Omit<PageItem, 'id'>>({
    title: '',
    slug: '',
    pageType: 'Docs',
    contentHtml: '',
    contentJson: '',
    isPublished: true,
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
  });

  const [editFaqId, setEditFaqId] = useState<string | null>(null);
  const [faqForm, setFaqForm] = useState<Omit<FaqItem, 'id'>>({
    question: '',
    answerHtml: '',
    category: 'Chung',
    sortOrder: 0,
    isPublished: true,
  });

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [aRes, pRes, fRes] = await Promise.all([
        apiClient<Article[]>('/cms/admin/articles'),
        apiClient<PageItem[]>('/cms/admin/pages'),
        apiClient<FaqItem[]>('/cms/admin/faqs'),
      ]);
      if (aRes.success && aRes.data) setArticles(aRes.data);
      if (pRes.success && pRes.data) setPages(pRes.data);
      if (fRes.success && fRes.data) setFaqs(fRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    const res = await apiUploadFile<{ url: string }>('/media/upload', fd);
    if (res.success && res.data?.url) {
      const apiOrigin = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1').replace(/\/api\/v1\/?$/, '');
      const fullUrl = res.data.url.startsWith('http') ? res.data.url : `${apiOrigin}${res.data.url}`;
      setArticleForm((p) => ({ ...p, thumbnailUrl: fullUrl }));
    }
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      const payload = { ...articleForm, slug: articleForm.slug || toSlug(articleForm.title) };
      if (editArticleId) {
        await apiClient(`/cms/articles/${editArticleId}`, { method: 'PUT', body: JSON.stringify(payload) });
        setMsg('Đã cập nhật bài viết.');
      } else {
        await apiClient('/cms/articles', { method: 'POST', body: JSON.stringify(payload) });
        setMsg('Đã tạo bài viết mới.');
      }
      setEditArticleId(null);
      setArticleForm({ title: '', slug: '', category: 'News', contentHtml: '', contentJson: '', thumbnailUrl: '', isPublished: true, seoTitle: '', seoDescription: '', seoKeywords: '' });
      fetchAll();
    } catch (err) {
      setMsg(err instanceof ApiException ? err.error.message : 'Lỗi lưu bài viết.');
    }
  };

  const handleSavePage = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      const payload = { ...pageForm, slug: pageForm.slug || toSlug(pageForm.title) };
      if (editPageId) {
        await apiClient(`/cms/pages/${editPageId}`, { method: 'PUT', body: JSON.stringify(payload) });
        setMsg('Đã cập nhật trang nội dung.');
      } else {
        await apiClient('/cms/pages', { method: 'POST', body: JSON.stringify(payload) });
        setMsg('Đã tạo trang mới.');
      }
      setEditPageId(null);
      setPageForm({ title: '', slug: '', pageType: 'Docs', contentHtml: '', contentJson: '', isPublished: true, seoTitle: '', seoDescription: '', seoKeywords: '' });
      fetchAll();
    } catch (err) {
      setMsg(err instanceof ApiException ? err.error.message : 'Lỗi lưu trang.');
    }
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      if (editFaqId) {
        await apiClient(`/cms/faqs/${editFaqId}`, { method: 'PUT', body: JSON.stringify(faqForm) });
        setMsg('Đã cập nhật FAQ.');
      } else {
        await apiClient('/cms/faqs', { method: 'POST', body: JSON.stringify(faqForm) });
        setMsg('Đã tạo FAQ mới.');
      }
      setEditFaqId(null);
      setFaqForm({ question: '', answerHtml: '', category: 'Chung', sortOrder: 0, isPublished: true });
      fetchAll();
    } catch (err) {
      setMsg(err instanceof ApiException ? err.error.message : 'Lỗi lưu FAQ.');
    }
  };

  return (
    <AdminLayout requiredPermission="cms">
      <Head>
        <title>CMS Nội dung, Tài liệu & FAQ | NASH Admin</title>
      </Head>

      <div className="w-full space-y-4">
        <div className="border-b border-border pb-3">
          <h1 className="text-lg font-bold tracking-tight">Quản trị Nội dung & Marketing (CMS)</h1>
          <p className="mt-0.5 text-xs text-text-secondary">
            Soạn thảo Tin tức, Tài liệu hướng dẫn, Điều khoản sử dụng, Chính sách bảo mật và FAQ với trình soạn thảo chèn ảnh & đính kèm tài liệu.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'articles', label: 'Tin tức & Marketing', icon: Newspaper },
            { id: 'pages', label: 'Tài liệu, Privacy & Terms', icon: FileText },
            { id: 'faqs', label: 'Hỏi đáp (FAQ)', icon: HelpCircle },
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
            {tab === 'articles' && (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <form onSubmit={handleSaveArticle} className="lg:col-span-2 rounded-xl border border-border bg-surface p-4 space-y-3">
                  <h2 className="text-sm font-bold">{editArticleId ? 'Chỉnh sửa bài viết' : 'Đăng bài viết mới'}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input type="text" required placeholder="Tiêu đề bài viết *" value={articleForm.title} onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value, slug: editArticleId ? articleForm.slug : toSlug(e.target.value) })} className="rounded-lg border border-border px-3 py-2 text-xs" />
                    <input type="text" required placeholder="Slug (URL) *" value={articleForm.slug} onChange={(e) => setArticleForm({ ...articleForm, slug: e.target.value })} className="rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                    <SelectField value={articleForm.category} onChange={(e) => setArticleForm({ ...articleForm, category: e.target.value })}>
                      <option value="News">Tin tức (News)</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Guide">Cẩm nang (Guide)</option>
                    </SelectField>
                    <div className="flex items-center gap-2">
                      <input type="text" placeholder="URL Ảnh bìa" value={articleForm.thumbnailUrl} onChange={(e) => setArticleForm({ ...articleForm, thumbnailUrl: e.target.value })} className="flex-1 rounded-lg border border-border px-3 py-2 text-xs" />
                      <button type="button" onClick={() => thumbRef.current?.click()} className="rounded-lg border border-border p-2 hover:bg-surface-subtle cursor-pointer" title="Tải ảnh bìa">
                        <Upload className="h-3.5 w-3.5" />
                      </button>
                      <input ref={thumbRef} type="file" accept="image/*" className="hidden" onChange={handleThumbUpload} />
                    </div>
                    <label className="flex items-center gap-2 text-xs cursor-pointer">
                      <input type="checkbox" checked={articleForm.isPublished} onChange={(e) => setArticleForm({ ...articleForm, isPublished: e.target.checked })} />
                      <span>Xuất bản công khai</span>
                    </label>
                  </div>

                  <RichTextEditor
                    key={`article-${editArticleId || 'new'}`}
                    value={articleForm.contentHtml}
                    minHeight="140px"
                    onChange={(html, json) => setArticleForm((prev) => ({ ...prev, contentHtml: html, contentJson: json || '' }))}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input type="text" placeholder="SEO Title" value={articleForm.seoTitle} onChange={(e) => setArticleForm({ ...articleForm, seoTitle: e.target.value })} className="rounded-lg border border-border px-3 py-2 text-xs" />
                    <input type="text" placeholder="SEO Description" value={articleForm.seoDescription} onChange={(e) => setArticleForm({ ...articleForm, seoDescription: e.target.value })} className="rounded-lg border border-border px-3 py-2 text-xs" />
                    <input type="text" placeholder="SEO Keywords" value={articleForm.seoKeywords} onChange={(e) => setArticleForm({ ...articleForm, seoKeywords: e.target.value })} className="rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>

                  <div className="flex gap-2">
                    <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                      <Save className="h-3.5 w-3.5" />
                      {editArticleId ? 'Lưu cập nhật' : 'Đăng bài'}
                    </button>
                    {editArticleId && (
                      <button type="button" onClick={() => { setEditArticleId(null); setArticleForm({ title: '', slug: '', category: 'News', contentHtml: '', contentJson: '', thumbnailUrl: '', isPublished: true, seoTitle: '', seoDescription: '', seoKeywords: '' }); }} className="rounded-lg border border-border px-3 py-2 text-xs cursor-pointer">
                        Hủy
                      </button>
                    )}
                  </div>
                </form>

                <div className="rounded-xl border border-border bg-surface divide-y divide-border h-fit">
                  <div className="px-4 py-3 text-xs font-bold bg-surface-subtle/50">Danh sách bài viết ({articles.length})</div>
                  {paginateItems(articles, articlesPage, CMS_PAGE_SIZE).map((a) => (
                    <div key={a.id} className="p-3.5 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{a.title}</div>
                        <div className="text-2xs text-text-muted">/{a.slug} · {a.category} · {a.isPublished ? 'Công khai' : 'Nháp'}</div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button onClick={() => { setEditArticleId(a.id); setArticleForm({ ...a }); }} className="p-1.5 rounded hover:bg-surface-subtle cursor-pointer"><Edit2 className="h-3.5 w-3.5" /></button>
                        <button onClick={async () => { if (confirm('Xóa bài viết này?')) { await apiClient(`/cms/articles/${a.id}`, { method: 'DELETE' }); fetchAll(); } }} className="p-1.5 rounded hover:bg-rose-50 text-rose-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  ))}
                  {articles.length > CMS_PAGE_SIZE && (
                    <div className="px-4 pb-4">
                      <Pagination page={articlesPage} total={articles.length} pageSize={CMS_PAGE_SIZE} onPageChange={setArticlesPage} />
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'pages' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <form onSubmit={handleSavePage} className="lg:col-span-2 rounded-xl border border-border bg-surface p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-bold">{editPageId ? 'Chỉnh sửa Trang / Tài liệu' : 'Tạo Trang / Tài liệu mới'}</h2>
                    <div className="flex gap-1.5">
                      <button type="button" onClick={() => setPageForm({ ...pageForm, title: 'Chính sách bảo mật', slug: 'privacy', pageType: 'Legal' })} className="rounded border border-border px-2 py-1 text-2xs hover:bg-surface-subtle cursor-pointer">Mẫu: privacy</button>
                      <button type="button" onClick={() => setPageForm({ ...pageForm, title: 'Điều khoản sử dụng', slug: 'terms', pageType: 'Legal' })} className="rounded border border-border px-2 py-1 text-2xs hover:bg-surface-subtle cursor-pointer">Mẫu: terms</button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input type="text" required placeholder="Tiêu đề trang *" value={pageForm.title} onChange={(e) => setPageForm({ ...pageForm, title: e.target.value, slug: editPageId ? pageForm.slug : toSlug(e.target.value) })} className="rounded-lg border border-border px-3 py-2 text-xs" />
                    <input type="text" required placeholder="Slug (VD: privacy, terms, api-guide) *" value={pageForm.slug} onChange={(e) => setPageForm({ ...pageForm, slug: e.target.value })} className="rounded-lg border border-border px-3 py-2 text-xs" />
                    <SelectField value={pageForm.pageType} onChange={(e) => setPageForm({ ...pageForm, pageType: e.target.value })}>
                      <option value="Docs">Tài liệu (Documentation)</option>
                      <option value="Legal">Chính sách / Điều khoản (Legal)</option>
                      <option value="Landing">Trang giới thiệu (Landing)</option>
                    </SelectField>
                  </div>

                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input type="checkbox" checked={pageForm.isPublished} onChange={(e) => setPageForm({ ...pageForm, isPublished: e.target.checked })} />
                    <span>Xuất bản công khai</span>
                  </label>

                  <RichTextEditor
                    key={`page-${editPageId || 'new'}`}
                    value={pageForm.contentHtml}
                    minHeight="140px"
                    onChange={(html, json) => setPageForm((prev) => ({ ...prev, contentHtml: html, contentJson: json || '' }))}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input type="text" placeholder="SEO Title" value={pageForm.seoTitle} onChange={(e) => setPageForm({ ...pageForm, seoTitle: e.target.value })} className="rounded-lg border border-border px-3 py-2 text-xs" />
                    <input type="text" placeholder="SEO Description" value={pageForm.seoDescription} onChange={(e) => setPageForm({ ...pageForm, seoDescription: e.target.value })} className="rounded-lg border border-border px-3 py-2 text-xs" />
                    <input type="text" placeholder="SEO Keywords" value={pageForm.seoKeywords} onChange={(e) => setPageForm({ ...pageForm, seoKeywords: e.target.value })} className="rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>

                  <div className="flex gap-2">
                    <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                      <Save className="h-3.5 w-3.5" />
                      {editPageId ? 'Lưu cập nhật' : 'Tạo trang'}
                    </button>
                    {editPageId && (
                      <button type="button" onClick={() => { setEditPageId(null); setPageForm({ title: '', slug: '', pageType: 'Docs', contentHtml: '', contentJson: '', isPublished: true, seoTitle: '', seoDescription: '', seoKeywords: '' }); }} className="rounded-lg border border-border px-3 py-2 text-xs cursor-pointer">
                        Hủy
                      </button>
                    )}
                  </div>
                </form>

                <div className="rounded-xl border border-border bg-surface divide-y divide-border h-fit">
                  <div className="px-4 py-3 text-xs font-bold bg-surface-subtle/50">Danh sách trang ({pages.length})</div>
                  {paginateItems(pages, pagesPage, CMS_PAGE_SIZE).map((p) => (
                    <div key={p.id} className="p-3.5 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{p.title}</div>
                        <div className="text-2xs text-text-muted">/{p.slug} · {p.pageType} · {p.isPublished ? 'Công khai' : 'Nháp'}</div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button onClick={() => { setEditPageId(p.id); setPageForm({ ...p }); }} className="p-1.5 rounded hover:bg-surface-subtle cursor-pointer"><Edit2 className="h-3.5 w-3.5" /></button>
                        <button onClick={async () => { if (confirm('Xóa trang này?')) { await apiClient(`/cms/pages/${p.id}`, { method: 'DELETE' }); fetchAll(); } }} className="p-1.5 rounded hover:bg-rose-50 text-rose-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  ))}
                  {pages.length > CMS_PAGE_SIZE && (
                    <div className="px-4 pb-4">
                      <Pagination page={pagesPage} total={pages.length} pageSize={CMS_PAGE_SIZE} onPageChange={setPagesPage} />
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'faqs' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <form onSubmit={handleSaveFaq} className="rounded-xl border border-border bg-surface p-5 space-y-4 h-fit">
                  <h2 className="text-sm font-bold">{editFaqId ? 'Chỉnh sửa FAQ' : 'Thêm câu hỏi thường gặp (FAQ)'}</h2>
                  <input type="text" required placeholder="Câu hỏi *" value={faqForm.question} onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })} className="w-full rounded-lg border border-border px-3 py-2 text-xs" />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="text" placeholder="Nhóm (VD: Thanh toán, Tài khoản)" value={faqForm.category} onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })} className="rounded-lg border border-border px-3 py-2 text-xs" />
                    <input type="number" placeholder="Thứ tự" value={faqForm.sortOrder} onChange={(e) => setFaqForm({ ...faqForm, sortOrder: Number(e.target.value) })} className="rounded-lg border border-border px-3 py-2 text-xs" />
                  </div>
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input type="checkbox" checked={faqForm.isPublished} onChange={(e) => setFaqForm({ ...faqForm, isPublished: e.target.checked })} />
                    <span>Hiển thị công khai</span>
                  </label>

                  <RichTextEditor
                    key={`faq-${editFaqId || 'new'}`}
                    value={faqForm.answerHtml}
                    minHeight="160px"
                    onChange={(html) => setFaqForm((prev) => ({ ...prev, answerHtml: html }))}
                  />

                  <div className="flex gap-2">
                    <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                      <Plus className="h-3.5 w-3.5" />
                      {editFaqId ? 'Lưu FAQ' : 'Thêm FAQ'}
                    </button>
                    {editFaqId && (
                      <button type="button" onClick={() => { setEditFaqId(null); setFaqForm({ question: '', answerHtml: '', category: 'Chung', sortOrder: 0, isPublished: true }); }} className="rounded-lg border border-border px-3 py-2 text-xs cursor-pointer">Hủy</button>
                    )}
                  </div>
                </form>

                <div className="rounded-xl border border-border bg-surface divide-y divide-border h-fit">
                  <div className="px-4 py-3 text-xs font-bold bg-surface-subtle/50">Danh sách FAQ ({faqs.length})</div>
                  {paginateItems(faqs, faqsPage, CMS_PAGE_SIZE).map((f) => (
                    <div key={f.id} className="p-4 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-bold">{f.question}</div>
                        <div className="text-2xs text-text-muted mt-0.5">{f.category} · Thứ tự: {f.sortOrder}</div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button onClick={() => { setEditFaqId(f.id); setFaqForm({ ...f }); }} className="p-1.5 rounded hover:bg-surface-subtle cursor-pointer"><Edit2 className="h-3.5 w-3.5" /></button>
                        <button onClick={async () => { if (confirm('Xóa FAQ này?')) { await apiClient(`/cms/faqs/${f.id}`, { method: 'DELETE' }); fetchAll(); } }} className="p-1.5 rounded hover:bg-rose-50 text-rose-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  ))}
                  {faqs.length > CMS_PAGE_SIZE && (
                    <div className="px-4 pb-4">
                      <Pagination page={faqsPage} total={faqs.length} pageSize={CMS_PAGE_SIZE} onPageChange={setFaqsPage} />
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}

