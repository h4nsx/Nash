import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import dynamic from 'next/dynamic';
const RichTextEditor = dynamic(
  () => import('../../components/editor/RichTextEditor').then((m) => m.RichTextEditor),
  { ssr: false }
);
import { SelectField } from '../../components/ui/SelectField';
import { Pagination, paginateItems } from '../../components/ui/Pagination';
import { apiClient, ApiException } from '@/lib/api/client';
import { FileText, Plus, Edit3, Trash2, CheckCircle2, Search, Briefcase, FolderKanban, CreditCard } from 'lucide-react';

interface ContractCategory {
  id: string;
  name: string;
  isActive: boolean;
}

interface ContractTemplate {
  id: string;
  name: string;
  category: string;
  contentHtml: string;
  isActive: boolean;
  createdAt?: string;
}

interface AdminContractItem {
  id: string;
  projectTitle: string;
  clientEmail: string;
  freelancerEmail: string;
  totalAmount: number;
  status: string;
  startDate?: string;
  endDate?: string;
  createdAt: string;
}

interface AdminTransactionItem {
  id: string;
  contractId: string;
  milestoneId: string;
  projectTitle: string;
  milestoneTitle: string;
  payerName: string;
  payeeName: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: string;
  transactionCode: string;
  createdAt: string;
  completedAt?: string;
}

const PLACEHOLDERS = [
  { label: '+ Tên dự án', token: '{{PROJECT_TITLE}}' },
  { label: '+ Tên khách hàng', token: '{{CLIENT_NAME}}' },
  { label: '+ Tên Freelancer', token: '{{FREELANCER_NAME}}' },
  { label: '+ Ngân sách (VNĐ)', token: '{{BUDGET_VND}}' },
  { label: '+ Ngày bắt đầu', token: '{{START_DATE}}' },
  { label: '+ Ngày kết thúc', token: '{{END_DATE}}' },
];

export default function AdminContractsPage() {
  const [activeTab, setActiveTab] = useState<'templates' | 'categories' | 'contracts' | 'transactions'>('templates');

  // Categories state
  const [categories, setCategories] = useState<ContractCategory[]>([]);
  const [categoriesPage, setCategoriesPage] = useState(1);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catActive, setCatActive] = useState(true);
  const [savingCat, setSavingCat] = useState(false);

  // Templates state
  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [templatesPage, setTemplatesPage] = useState(1);
  const LIST_PAGE_SIZE = 6;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('IT & Software');
  const [contentHtml, setContentHtml] = useState('<p>Hợp đồng dịch vụ cho dự án <strong>{{PROJECT_TITLE}}</strong>...</p>');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Contracts oversight state
  const [contracts, setContracts] = useState<AdminContractItem[]>([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingContracts, setLoadingContracts] = useState(false);
  const [contractsPage, setContractsPage] = useState(1);
  const CONTRACTS_PAGE_SIZE = 10;

  // Transactions oversight state
  const [transactions, setTransactions] = useState<AdminTransactionItem[]>([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [txStatusFilter, setTxStatusFilter] = useState<'All' | 'Completed' | 'PendingVerification' | 'Pending'>('All');
  const [txSearch, setTxSearch] = useState('');
  const [txPage, setTxPage] = useState(1);

  const loadTemplates = async () => {
    try {
      const res = await apiClient<ContractTemplate[]>('/contracttemplates');
      if (res.data) setTemplates(res.data);
    } catch {
      // ignore
    }
  };

  const loadCategories = async () => {
    try {
      const res = await apiClient<ContractCategory[]>('/contracttemplates/categories');
      if (res.data) {
        setCategories(res.data);
        if (res.data.length > 0 && !res.data.some((c) => c.name === category)) {
          setCategory(res.data[0].name);
        }
      }
    } catch {
      // ignore
    }
  };

  const loadContracts = async () => {
    setLoadingContracts(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (searchTerm.trim()) params.set('search', searchTerm.trim());
      const res = await apiClient<AdminContractItem[]>(`/work/admin/contracts?${params.toString()}`);
      if (res.data) setContracts(res.data);
    } catch {
      // ignore
    } finally {
      setLoadingContracts(false);
    }
  };

  const loadTransactions = async () => {
    setLoadingTransactions(true);
    try {
      const res = await apiClient<AdminTransactionItem[]>('/payments/admin/transactions');
      if (res.data) setTransactions(res.data);
    } catch {
      // ignore
    } finally {
      setLoadingTransactions(false);
    }
  };

  useEffect(() => {
    loadTemplates();
    loadCategories();
  }, []);

  useEffect(() => {
    if (activeTab === 'contracts') {
      loadContracts();
    } else if (activeTab === 'transactions') {
      loadTransactions();
    }
  }, [activeTab, statusFilter]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory('IT & Software');
    setContentHtml('<p>Hợp đồng dịch vụ cho dự án <strong>{{PROJECT_TITLE}}</strong>...</p>');
    setIsActive(true);
  };

  const handleEditTemplate = (tpl: ContractTemplate) => {
    setEditingId(tpl.id);
    setName(tpl.name);
    setCategory(tpl.category || 'IT & Software');
    setContentHtml(tpl.contentHtml || '');
    setIsActive(tpl.isActive);
    setFeedback(null);
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contentHtml.trim()) {
      setFeedback({ type: 'err', text: 'Vui lòng nhập tên mẫu và nội dung hợp đồng.' });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      const payload = { id: editingId ?? undefined, name: name.trim(), category, contentHtml, isActive };
      if (editingId) {
        await apiClient(`/contracttemplates/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
        setFeedback({ type: 'ok', text: 'Đã cập nhật mẫu hợp đồng.' });
      } else {
        await apiClient('/contracttemplates', { method: 'POST', body: JSON.stringify(payload) });
        setFeedback({ type: 'ok', text: 'Đã tạo mẫu hợp đồng mới.' });
      }
      resetForm();
      await loadTemplates();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'Lỗi lưu mẫu hợp đồng.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!confirm('Xóa mẫu hợp đồng này?')) return;
    try {
      await apiClient(`/contracttemplates/${id}`, { method: 'DELETE' });
      if (editingId === id) resetForm();
      await loadTemplates();
    } catch {
      // ignore
    }
  };

  const appendPlaceholder = (ph: string) => {
    setContentHtml((prev) => `${prev} <code>${ph}</code>`);
  };

  return (
    <AdminLayout requiredPermission="cms">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-text-main">Hợp đồng & Mẫu Hợp đồng (CMS)</h1>
            <p className="text-xs text-text-muted">Soạn thảo mẫu hợp đồng chuẩn cho Client/Freelancer và giám sát hợp đồng toàn sàn.</p>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab('templates')}
              className={`shrink-0 px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === 'templates' ? 'bg-primary text-white shadow-sm' : 'bg-white border border-border text-text-muted hover:text-text-main'
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Mẫu Hợp đồng ({templates.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={`shrink-0 px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === 'categories' ? 'bg-primary text-white shadow-sm' : 'bg-white border border-border text-text-muted hover:text-text-main'
              }`}
            >
              <FolderKanban className="w-3.5 h-3.5" /> Danh mục ({categories.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('contracts')}
              className={`shrink-0 px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === 'contracts' ? 'bg-primary text-white shadow-sm' : 'bg-white border border-border text-text-muted hover:text-text-main'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" /> Giám sát Hợp đồng
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('transactions')}
              className={`shrink-0 px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === 'transactions' ? 'bg-primary text-white shadow-sm' : 'bg-white border border-border text-text-muted hover:text-text-main'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" /> Giao dịch Thanh toán
            </button>
          </div>
        </div>

        {activeTab === 'templates' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <form onSubmit={handleSaveTemplate} className="lg:col-span-8 bg-white rounded-xl border border-border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-text-main">
                  {editingId ? 'Chỉnh sửa Mẫu Hợp đồng' : 'Tạo Mẫu Hợp đồng Mới'}
                </h2>
                {editingId && (
                  <button type="button" onClick={resetForm} className="text-xs text-primary hover:underline flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Tạo mới
                  </button>
                )}
              </div>

              {feedback && (
                <div className={`px-3 py-2 rounded-lg text-xs font-medium ${feedback.type === 'ok' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                  {feedback.text}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-text-main mb-1">Tên mẫu hợp đồng *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="VD: Hợp đồng phát triển phần mềm theo Milestone"
                    className="w-full px-3 py-2 text-xs border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-main mb-1">Danh mục</label>
                  <SelectField
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {categories.filter((c) => c.isActive || c.name === category).map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                    {categories.length === 0 && <option value="General">Chung (General)</option>}
                  </SelectField>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-text-main">Chèn thông tin tự động:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {PLACEHOLDERS.map((ph) => (
                      <button
                        key={ph.token}
                        type="button"
                        onClick={() => appendPlaceholder(ph.token)}
                        title={`Chèn ${ph.label.replace('+ ', '')}`}
                        className="px-2.5 py-1 text-xs font-medium bg-slate-100 hover:bg-primary/10 hover:text-primary text-text-main rounded-full border border-border transition"
                      >
                        {ph.label}
                      </button>
                    ))}
                  </div>
                </div>
                <RichTextEditor value={contentHtml} onChange={setContentHtml} />
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-xs font-medium text-text-main cursor-pointer">
                  <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="rounded border-border text-primary" />
                  Kích hoạt cho Client sử dụng
                </label>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary/90 disabled:opacity-50 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {saving ? 'Đang lưu...' : editingId ? 'Cập nhật mẫu' : 'Lưu mẫu mới'}
                </button>
              </div>
            </form>

            <div className="lg:col-span-4 bg-white rounded-xl border border-border p-4 space-y-2.5">
              <h2 className="text-sm font-bold text-text-main">Danh sách Mẫu ({templates.length})</h2>
              {templates.length === 0 ? (
                <p className="text-xs text-text-muted py-6 text-center">Chưa có mẫu hợp đồng nào.</p>
              ) : (
                <div className="space-y-2">
                  {paginateItems(templates, templatesPage, LIST_PAGE_SIZE).map((tpl) => (
                    <div
                      key={tpl.id}
                      className={`p-3 rounded-lg border transition ${
                        editingId === tpl.id ? 'border-primary bg-primary/5' : 'border-border hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-text-main truncate">{tpl.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[11px] px-1.5 py-0.5 rounded bg-slate-100 text-text-muted">{tpl.category}</span>
                            <span className={`text-[11px] px-1.5 py-0.5 rounded font-medium ${tpl.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                              {tpl.isActive ? 'Đang bật' : 'Đã ẩn'}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button type="button" onClick={() => handleEditTemplate(tpl)} className="p-1.5 text-text-muted hover:text-primary rounded">
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" onClick={() => handleDeleteTemplate(tpl.id)} className="p-1.5 text-text-muted hover:text-red-600 rounded">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <Pagination
                page={templatesPage}
                pageSize={LIST_PAGE_SIZE}
                total={templates.length}
                onPageChange={setTemplatesPage}
              />
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!catName.trim()) return;
                setSavingCat(true);
                try {
                  const payload = { id: editingCatId ?? '', name: catName.trim(), isActive: catActive };
                  if (editingCatId) {
                    await apiClient(`/contracttemplates/categories/${editingCatId}`, { method: 'PUT', body: JSON.stringify(payload) });
                  } else {
                    await apiClient('/contracttemplates/categories', { method: 'POST', body: JSON.stringify(payload) });
                  }
                  setEditingCatId(null);
                  setCatName('');
                  setCatActive(true);
                  await loadCategories();
                } finally {
                  setSavingCat(false);
                }
              }}
              className="lg:col-span-5 bg-white rounded-xl border border-border p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-text-main">{editingCatId ? 'Sửa Danh mục' : 'Thêm Danh mục Mới'}</h2>
                {editingCatId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCatId(null);
                      setCatName('');
                      setCatActive(true);
                    }}
                    className="text-xs text-primary hover:underline"
                  >
                    Tạo mới
                  </button>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-main mb-1">Tên danh mục *</label>
                <input
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="VD: Phát triển phần mềm, Thiết kế UI/UX..."
                  className="w-full px-3 py-2 text-xs border border-border rounded-lg"
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-xs font-medium text-text-main cursor-pointer">
                  <input type="checkbox" checked={catActive} onChange={(e) => setCatActive(e.target.checked)} className="rounded border-border text-primary" />
                  Đang hoạt động
                </label>
                <button
                  type="submit"
                  disabled={savingCat}
                  className="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary/90 disabled:opacity-50"
                >
                  {savingCat ? 'Đang lưu...' : editingCatId ? 'Cập nhật' : 'Thêm danh mục'}
                </button>
              </div>
            </form>

            <div className="lg:col-span-7 bg-white rounded-xl border border-border p-4 space-y-2.5">
              <h2 className="text-sm font-bold text-text-main">Danh sách Danh mục ({categories.length})</h2>
              <div className="space-y-2">
                {paginateItems(categories, categoriesPage, LIST_PAGE_SIZE).map((c) => (
                  <div key={c.id} className="p-3 rounded-lg border border-border flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-text-main">{c.name}</span>
                      <span className={`text-[11px] px-1.5 py-0.5 rounded ${c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                        {c.isActive ? 'Đang bật' : 'Đã ẩn'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCatId(c.id);
                          setCatName(c.name);
                          setCatActive(c.isActive);
                        }}
                        className="p-1.5 text-text-muted hover:text-primary rounded"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm('Xóa danh mục này?')) return;
                          await apiClient(`/contracttemplates/categories/${c.id}`, { method: 'DELETE' });
                          if (editingCatId === c.id) {
                            setEditingCatId(null);
                            setCatName('');
                          }
                          await loadCategories();
                        }}
                        className="p-1.5 text-text-muted hover:text-red-600 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <Pagination
                page={categoriesPage}
                pageSize={LIST_PAGE_SIZE}
                total={categories.length}
                onPageChange={setCategoriesPage}
              />
            </div>
          </div>
        )}

        {activeTab === 'contracts' && (
          <div className="bg-white rounded-xl border border-border p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadContracts()}
                  placeholder="Tìm theo tên dự án hoặc email khách hàng, freelancer..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-border rounded-lg"
                />
              </div>
              <div className="w-44">
                <SelectField
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">Tất cả trạng thái</option>
                  <option value="Active">Đang chạy (Active)</option>
                  <option value="Completed">Hoàn thành (Completed)</option>
                  <option value="Cancelled">Đã hủy (Cancelled)</option>
                </SelectField>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-[11px] font-semibold text-text-muted uppercase">
                    <th className="py-2 px-3">Dự án</th>
                    <th className="py-2 px-3">Client</th>
                    <th className="py-2 px-3">Freelancer</th>
                    <th className="py-2 px-3">Ngân sách</th>
                    <th className="py-2 px-3">Trạng thái</th>
                    <th className="py-2 px-3">Ngày tạo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs">
                  {loadingContracts ? (
                    <tr><td colSpan={6} className="py-6 text-center text-text-muted">Đang tải dữ liệu...</td></tr>
                  ) : contracts.length === 0 ? (
                    <tr><td colSpan={6} className="py-6 text-center text-text-muted">Không có hợp đồng nào.</td></tr>
                  ) : (
                    paginateItems(contracts, contractsPage, CONTRACTS_PAGE_SIZE).map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-3 font-semibold text-text-main">{c.projectTitle}</td>
                        <td className="py-2.5 px-3 text-text-muted">{c.clientEmail}</td>
                        <td className="py-2.5 px-3 text-text-muted">{c.freelancerEmail}</td>
                        <td className="py-2.5 px-3 font-medium text-text-main">{c.totalAmount?.toLocaleString('vi-VN')} đ</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            c.status === 'Active' ? 'bg-blue-50 text-blue-700' :
                            c.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-text-muted">{new Date(c.createdAt).toLocaleDateString('vi-VN')}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <Pagination
              page={contractsPage}
              pageSize={CONTRACTS_PAGE_SIZE}
              total={contracts.length}
              onPageChange={setContractsPage}
            />
          </div>
        )}

        {activeTab === 'transactions' && (() => {
          const completedTx = transactions.filter((t) => t.status === 'Completed');
          const totalVolume = completedTx.reduce((s, t) => s + (t.amount || 0), 0);
          const filteredTx = transactions.filter((t) => {
            if (txStatusFilter !== 'All' && t.status !== txStatusFilter) return false;
            const q = txSearch.trim().toLowerCase();
            if (!q) return true;
            return (
              t.transactionCode.toLowerCase().includes(q) ||
              t.projectTitle.toLowerCase().includes(q) ||
              t.payerName.toLowerCase().includes(q) ||
              t.payeeName.toLowerCase().includes(q)
            );
          });

          return (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white rounded-xl border border-border p-4">
                  <div className="text-xs text-text-muted">Tổng giá trị đã giải ngân</div>
                  <div className="mt-1 text-lg font-bold font-mono text-text-main">
                    {totalVolume.toLocaleString('vi-VN')} ₫
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-border p-4">
                  <div className="text-xs text-text-muted">Giao dịch hoàn tất</div>
                  <div className="mt-1 text-lg font-bold font-mono text-emerald-700">
                    {completedTx.length}
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-border p-4">
                  <div className="text-xs text-text-muted">Đang chờ đối soát</div>
                  <div className="mt-1 text-lg font-bold font-mono text-amber-600">
                    {transactions.filter((t) => t.status === 'Pending' || t.status === 'PendingVerification').length}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-border p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative flex-1 min-w-[220px] max-w-sm">
                    <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={txSearch}
                      onChange={(e) => {
                        setTxSearch(e.target.value);
                        setTxPage(1);
                      }}
                      placeholder="Tìm mã GD, dự án, Client, Freelancer..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs border border-border rounded-lg"
                    />
                  </div>
                  <div className="w-44">
                    <SelectField
                      value={txStatusFilter}
                      onChange={(e) => {
                        setTxStatusFilter(e.target.value as 'All' | 'Completed' | 'PendingVerification' | 'Pending');
                        setTxPage(1);
                      }}
                    >
                      <option value="All">Tất cả trạng thái</option>
                      <option value="Completed">Hoàn tất (Completed)</option>
                      <option value="PendingVerification">Chờ xác nhận (PendingVerification)</option>
                      <option value="Pending">Chờ thanh toán (Pending)</option>
                    </SelectField>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-border text-[11px] font-semibold text-text-muted uppercase">
                        <th className="py-2 px-3">Mã giao dịch</th>
                        <th className="py-2 px-3">Dự án &amp; Cột mốc</th>
                        <th className="py-2 px-3">Bên trả (Client)</th>
                        <th className="py-2 px-3">Bên nhận (Freelancer)</th>
                        <th className="py-2 px-3 text-right">Số tiền</th>
                        <th className="py-2 px-3">Trạng thái</th>
                        <th className="py-2 px-3">Thời gian</th>
                        <th className="py-2 px-3 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-xs">
                      {loadingTransactions ? (
                        <tr><td colSpan={8} className="py-6 text-center text-text-muted">Đang tải giao dịch...</td></tr>
                      ) : filteredTx.length === 0 ? (
                        <tr><td colSpan={8} className="py-6 text-center text-text-muted">Chưa có giao dịch nào.</td></tr>
                      ) : (
                        paginateItems(filteredTx, txPage, CONTRACTS_PAGE_SIZE).map((tx) => (
                            <tr key={tx.id} className="hover:bg-slate-50/70">
                              <td className="py-2.5 px-3 font-mono font-bold text-primary whitespace-nowrap">{tx.transactionCode}</td>
                              <td className="py-2.5 px-3">
                                <div className="font-semibold text-text-main line-clamp-1">{tx.projectTitle}</div>
                                <div className="text-[11px] text-text-muted line-clamp-1">{tx.milestoneTitle}</div>
                              </td>
                              <td className="py-2.5 px-3 text-text-main whitespace-nowrap">{tx.payerName || '—'}</td>
                              <td className="py-2.5 px-3 text-text-main whitespace-nowrap">{tx.payeeName || '—'}</td>
                              <td className="py-2.5 px-3 text-right font-mono font-bold text-text-main whitespace-nowrap">
                                {tx.amount?.toLocaleString('vi-VN')} ₫
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                  tx.status === 'Completed'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : tx.status === 'PendingVerification'
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'bg-amber-50 text-amber-700'
                                }`}>
                                  {tx.status === 'Completed' ? 'Hoàn tất' : tx.status === 'PendingVerification' ? 'Client đã báo CK' : 'Chờ thanh toán'}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-text-muted whitespace-nowrap">
                                {new Date(tx.completedAt || tx.createdAt).toLocaleDateString('vi-VN')}
                              </td>
                              <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                {tx.status === 'PendingVerification' && (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        if (!confirm(`Xác nhận đã nhận tiền cho mã ${tx.transactionCode} và nghiệm thu cột mốc?`)) return;
                                        try {
                                          await apiClient(`/payments/milestones/${tx.milestoneId}/confirm-receipt`, { method: 'POST' });
                                          await loadTransactions();
                                        } catch (err: unknown) {
                                          setFeedback({
                                            type: 'err',
                                            text: err instanceof ApiException ? err.error.message : 'Không thể duyệt nhận tiền.',
                                          });
                                        }
                                      }}
                                      className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700 cursor-pointer"
                                    >
                                      Duyệt nhận tiền
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        if (!confirm(`Từ chối đối soát cho mã ${tx.transactionCode}?`)) return;
                                        try {
                                          await apiClient(`/payments/milestones/${tx.milestoneId}/reject-receipt`, {
                                            method: 'POST',
                                            body: JSON.stringify({ reason: 'Admin từ chối đối soát giao dịch.' }),
                                          });
                                          await loadTransactions();
                                        } catch (err: unknown) {
                                          setFeedback({
                                            type: 'err',
                                            text: err instanceof ApiException ? err.error.message : 'Không thể từ chối đối soát.',
                                          });
                                        }
                                      }}
                                      className="px-2.5 py-1 rounded border border-rose-200 bg-rose-50 text-rose-700 text-[11px] font-semibold hover:bg-rose-100 cursor-pointer"
                                    >
                                      Từ chối
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>

                <Pagination
                  page={txPage}
                  pageSize={CONTRACTS_PAGE_SIZE}
                  total={filteredTx.length}
                  onPageChange={setTxPage}
                />
              </div>
            </div>
          );
        })()}
      </div>
    </AdminLayout>
  );
}
