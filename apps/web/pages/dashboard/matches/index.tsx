import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { apiClient, ApiException } from '@/lib/api/client';
import { Pagination, paginateItems } from '@/components/ui/Pagination';
import { CurrencyInput } from '@/components/ui/CurrencyInput';
import { sanitizeHtml, escapeHtml } from '@/lib/sanitize';
import { useAuth } from '@/lib/auth/AuthContext';
import {
  Inbox,
  CheckCircle2,
  AlertCircle,
  History,
  X,
  RefreshCw,
  Handshake
} from 'lucide-react';

export interface ContractDraft {
  id: string;
  versionNumber: number;
  proposedBudget: number;
  proposedStartDate: string;
  proposedEndDate: string;
  contractContentHtml: string;
  createdById: string;
  createdByName: string;
  status: number;
  createdAt: string;
}

export interface Invitation {
  id: string;
  projectId: string;
  projectTitle: string;
  projectDescription: string;
  clientId: string;
  clientName: string;
  freelancerId: string;
  freelancerName: string;
  senderId: string;
  status: number; // 0: Draft, 1: Pending, 2: Viewed, 3: Accepted, 4: Countered, 5: Declined, 6: Expired
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
  contractDrafts: ContractDraft[];
}

const INVITATION_STATUS: Record<number, { label: string; color: string; bg: string; border: string }> = {
  0: { label: 'Bản nháp', color: 'text-text-muted', bg: 'bg-surface-subtle', border: 'border-border' },
  1: { label: 'Chờ bạn trả lời', color: 'text-primary', bg: 'bg-brand-50', border: 'border-brand-200' },
  2: { label: 'Đã xem', color: 'text-info', bg: 'bg-info-bg', border: 'border-sky-200' },
  3: { label: 'Đã chốt hợp đồng', color: 'text-success', bg: 'bg-success-bg', border: 'border-emerald-200' },
  4: { label: 'Đang thương lượng giá', color: 'text-warning', bg: 'bg-warning-bg', border: 'border-amber-200' },
  5: { label: 'Đã từ chối', color: 'text-danger', bg: 'bg-danger-bg', border: 'border-rose-200' },
  6: { label: 'Hết hạn phản hồi', color: 'text-text-muted', bg: 'bg-surface-subtle', border: 'border-border' },
};

export default function MatchesPage() {
  const router = useRouter();
  const { user } = useAuth();
  const isClient = user?.role === 'Client';
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const [bannerShowContractLink, setBannerShowContractLink] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [selectedInvitation, setSelectedInvitation] = useState<Invitation | null>(null);
  const [invitationsPage, setInvitationsPage] = useState(1);
  const INVITATIONS_PAGE_SIZE = 6;
  const detailRef = useRef<HTMLDivElement>(null);

  // Counter-offer modal state
  const [isCounterModalOpen, setIsCounterModalOpen] = useState(false);
  const [counterBudget, setCounterBudget] = useState<string>('');
  const [counterStartDate, setCounterStartDate] = useState<string>('');
  const [counterEndDate, setCounterEndDate] = useState<string>('');
  const [counterNotes, setCounterNotes] = useState<string>('');
  const [counterError, setCounterError] = useState<string | null>(null);
  const [counterLoading, setCounterLoading] = useState(false);

  // Pre-Acceptance & Decline Confirmation Modal State
  const [isAcceptModalOpen, setIsAcceptModalOpen] = useState(false);
  const [acceptConfirmed, setAcceptConfirmed] = useState(false);
  const [isDeclineModalOpen, setIsDeclineModalOpen] = useState(false);

  const fetchInvitations = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiClient<Invitation[]>('/handshake/invitations', {
        headers: { 'Cache-Control': 'no-cache' },
      });
      if (res.success && res.data) {
        setInvitations(res.data);
        const queryId = typeof router.query.id === 'string' ? router.query.id : null;
        if (queryId) {
          const fromQuery = res.data.find((i) => i.id === queryId);
          if (fromQuery) {
            setSelectedInvitation(fromQuery);
            return;
          }
        }
        if (selectedInvitation) {
          const updated = res.data.find((i) => i.id === selectedInvitation.id);
          if (updated) setSelectedInvitation(updated);
        } else if (res.data.length > 0) {
          setSelectedInvitation(res.data[0]);
        }
      }
    } catch (err: unknown) {
      if (err instanceof ApiException) {
        setError(err.error?.message || 'Không thể tải danh sách lời mời.');
      } else {
        setError('Đã xảy ra lỗi khi kết nối với máy chủ.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (router.isReady) {
      fetchInvitations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, router.query.id]);

  const handleAction = async (id: string, action: 'accept' | 'decline') => {
    try {
      setProcessingId(id);
      setError(null);
      setActionBanner(null);

      let fetchOptions: RequestInit = { method: 'POST' };
      if (action === 'accept') {
        const inv = invitations.find((i) => i.id === id) || selectedInvitation;
        const latest = inv ? getLatestDraft(inv) : null;
        if (latest) {
          fetchOptions = {
            method: 'POST',
            body: JSON.stringify({
              expectedDraftId: latest.id,
              expectedVersionNumber: latest.versionNumber,
            }),
          };
        }
      }

      const res = await apiClient(`/handshake/invitations/${id}/${action}`, fetchOptions);
      if (res.success) {
        setBannerShowContractLink(action === 'accept');
        setActionBanner(
          action === 'accept'
            ? 'Đã chốt điều khoản và kích hoạt hợp đồng thành công! Bạn có thể theo dõi tiến độ tại mục Hợp đồng.'
            : 'Đã từ chối lời mời hợp tác.'
        );
        await fetchInvitations();
      }
    } catch (err: unknown) {
      if (err instanceof ApiException) {
        setError(err.error?.message || `Không thể ${action === 'accept' ? 'chấp nhận' : 'từ chối'} lời mời.`);
      } else {
        setError('Đã xảy ra lỗi khi kết nối với máy chủ.');
      }
    } finally {
      setProcessingId(null);
    }
  };

  const getLatestDraft = (inv: Invitation) => {
    if (!inv.contractDrafts || inv.contractDrafts.length === 0) return null;
    return [...inv.contractDrafts].sort((a, b) => b.versionNumber - a.versionNumber)[0];
  };

  const openCounterModal = (inv: Invitation) => {
    const latest = getLatestDraft(inv);
    if (latest) {
      setCounterBudget(latest.proposedBudget?.toString() || '');
      setCounterStartDate(latest.proposedStartDate ? latest.proposedStartDate.substring(0, 10) : '');
      setCounterEndDate(latest.proposedEndDate ? latest.proposedEndDate.substring(0, 10) : '');
      setCounterNotes('');
      setCounterError(null);
      setIsCounterModalOpen(true);
    }
  };

  const handleSendCounterOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvitation) return;

    const budgetNum = parseFloat(counterBudget);
    if (isNaN(budgetNum) || budgetNum <= 0) {
      setCounterError('Vui lòng nhập số ngân sách hợp lệ.');
      return;
    }

    if (!counterStartDate || !counterEndDate) {
      setCounterError('Vui lòng chọn thời gian bắt đầu và kết thúc.');
      return;
    }

    if (new Date(counterEndDate) < new Date(counterStartDate)) {
      setCounterError('Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.');
      return;
    }

    try {
      setCounterLoading(true);
      setCounterError(null);

      const latestDraft = getLatestDraft(selectedInvitation);
      const nextVersion = (latestDraft?.versionNumber || 1) + 1;
      let baseHtml = latestDraft?.contractContentHtml || '<p>Đề xuất thỏa thuận phiên bản mới.</p>';
      if (latestDraft) {
        const oldBudgetFormatted = formatCurrency(latestDraft.proposedBudget);
        const newBudgetFormatted = formatCurrency(budgetNum);
        const oldStartFormatted = formatDate(latestDraft.proposedStartDate);
        const newStartFormatted = formatDate(counterStartDate);
        const oldEndFormatted = formatDate(latestDraft.proposedEndDate);
        const newEndFormatted = formatDate(counterEndDate);
        if (oldBudgetFormatted) {
          baseHtml = baseHtml.replaceAll(escapeHtml(oldBudgetFormatted), escapeHtml(newBudgetFormatted));
          baseHtml = baseHtml.replaceAll(oldBudgetFormatted, escapeHtml(newBudgetFormatted));
        }
        if (oldStartFormatted && newStartFormatted) {
          baseHtml = baseHtml.replaceAll(escapeHtml(oldStartFormatted), escapeHtml(newStartFormatted));
        }
        if (oldEndFormatted && newEndFormatted) {
          baseHtml = baseHtml.replaceAll(escapeHtml(oldEndFormatted), escapeHtml(newEndFormatted));
        }
      }
      const noteBlock = counterNotes.trim()
        ? ` — Ghi chú: ${escapeHtml(counterNotes.trim()).replace(/\n/g, '<br/>')}`
        : '';
      const updatedHtml = `${baseHtml}<p><strong>[Cập nhật bản thảo v${nextVersion}]:</strong> Ngân sách ${escapeHtml(formatCurrency(budgetNum))} (${escapeHtml(formatDate(counterStartDate))} – ${escapeHtml(formatDate(counterEndDate))})${noteBlock}</p>`;

      const payload = {
        proposedBudget: budgetNum,
        proposedStartDate: new Date(counterStartDate).toISOString(),
        proposedEndDate: new Date(counterEndDate).toISOString(),
        contractContentHtml: updatedHtml,
        contractContentJson: JSON.stringify({ notes: counterNotes }),
      };

      const res = await apiClient(`/handshake/invitations/${selectedInvitation.id}/counter`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (res.success) {
        setIsCounterModalOpen(false);
        setBannerShowContractLink(false);
        setActionBanner('Đã gửi đề xuất thương lượng phiên bản mới thành công.');
        await fetchInvitations();
      }
    } catch (err: unknown) {
      if (err instanceof ApiException) {
        setCounterError(err.error?.message || 'Không thể gửi đề xuất thương lượng.');
      } else {
        setCounterError('Lỗi kết nối khi gửi dữ liệu.');
      }
    } finally {
      setCounterLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount || 0);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const latestDraft = selectedInvitation ? getLatestDraft(selectedInvitation) : null;
  const previousDraft =
    selectedInvitation && latestDraft
      ? selectedInvitation.contractDrafts.find(
          (d) => d.versionNumber === latestDraft.versionNumber - 1
        ) || null
      : null;

  const isCreatedByMe = Boolean(
    latestDraft &&
      user &&
      (user.userId && latestDraft.createdById
        ? latestDraft.createdById === user.userId
        : latestDraft.createdByName
            ?.toLowerCase()
            .includes(`${user.firstName} ${user.lastName}`.trim().toLowerCase()))
  );
  const isInvitationExpired = Boolean(
    selectedInvitation?.expiresAt && new Date(selectedInvitation.expiresAt) <= new Date()
  );
  const isActionable =
    selectedInvitation &&
    !isInvitationExpired &&
    (selectedInvitation.status === 1 || selectedInvitation.status === 2 || selectedInvitation.status === 4) &&
    !isCreatedByMe;

  useEffect(() => {
    if (!selectedInvitation || isClient) return;
    if (selectedInvitation.status === 1) {
      apiClient(`/handshake/invitations/${selectedInvitation.id}`).catch(() => {});
    }
  }, [selectedInvitation, isClient]);

  const getInvitationStatusMeta = (status: number) => {
    if (status === 1 && isClient) {
      return {
        label: 'Đã gửi • Chờ ứng viên',
        color: 'text-primary',
        bg: 'bg-brand-50',
        border: 'border-brand-200',
      };
    }
    return INVITATION_STATUS[status] || INVITATION_STATUS[0];
  };

  return (
    <DashboardLayout>
      <Head>
        <title>Lời mời & Thương lượng hợp đồng | NASH</title>
      </Head>

      <div className="mx-auto max-w-6xl space-y-6 pb-12">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {isClient ? 'Lời mời & Trao đổi hợp đồng với người làm' : 'Lời mời hợp tác & Trao đổi hợp đồng'}
            </h1>
            <p className="mt-0.5 text-xs sm:text-sm text-text-secondary">
              {isClient
                ? 'Theo dõi phản hồi từ ứng viên bạn đã mời, trao đổi mức ngân sách và chốt điều khoản để tạo hợp đồng.'
                : 'Xem các dự án khách hàng mời bạn làm việc. Bạn có thể đồng ý ngay để ký hợp đồng hoặc đề xuất lại mức giá và thời gian.'}
            </p>
          </div>

          <button
            onClick={fetchInvitations}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary hover:text-foreground hover:bg-surface-subtle transition-colors cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-primary' : ''}`} />
            Làm mới
          </button>
        </div>

        {error && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-danger-bg p-4 text-xs text-danger">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError(null)} className="text-danger hover:opacity-70 cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {actionBanner && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{actionBanner}</span>
            </div>
            <div className="flex items-center gap-3">
              {bannerShowContractLink && (
                <Link href="/dashboard/work" className="text-primary underline hover:text-primary-hover">
                  Xem hợp đồng →
                </Link>
              )}
              <button onClick={() => setActionBanner(null)} className="text-emerald-700 hover:text-emerald-900 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Master-Detail Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column: Invitations List (4 cols) */}
          <div className="lg:col-span-4 rounded-xl border border-border bg-surface p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                Hộp thư ({invitations.length})
              </span>
            </div>

            {loading ? (
              <div className="p-8 text-center text-xs text-text-muted">
                Đang tải lời mời...
              </div>
            ) : invitations.length === 0 ? (
              <div className="p-8 text-center">
                <Inbox className="mx-auto h-8 w-8 text-text-muted opacity-40 mb-2" />
                <p className="text-xs text-text-secondary">Chưa có lời mời nào</p>
              </div>
            ) : (
              <div className="space-y-2">
                {paginateItems(invitations, invitationsPage, INVITATIONS_PAGE_SIZE).map((inv) => {
                  const status = getInvitationStatusMeta(inv.status);
                  const isSelected = selectedInvitation?.id === inv.id;
                  const draft = getLatestDraft(inv);

                  return (
                    <div
                      key={inv.id}
                      onClick={() => {
                        setSelectedInvitation(inv);
                        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                          setTimeout(() => {
                            detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }, 50);
                        }
                      }}
                      className={`p-3.5 rounded-lg border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-primary bg-primary-soft shadow-2xs'
                          : 'border-border bg-surface hover:bg-surface-subtle'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-xs font-bold text-foreground line-clamp-1">
                          {inv.projectTitle}
                        </h3>
                        <span className={`text-2xs font-semibold px-2 py-0.5 rounded border ${status.bg} ${status.color} ${status.border} shrink-0`}>
                          {status.label}
                        </span>
                      </div>

                      <div className="mt-1.5 text-2xs text-text-muted">
                        {isClient ? (
                          <>Gửi tới: <strong className="text-foreground">{inv.freelancerName}</strong></>
                        ) : (
                          <>Từ: <strong className="text-foreground">{inv.clientName}</strong></>
                        )}
                      </div>

                      <div className="mt-2.5 flex items-center justify-between text-2xs pt-2 border-t border-border">
                        <span className="text-text-muted font-mono">{formatDate(inv.createdAt)}</span>
                        {draft && (
                          <span className="font-bold text-foreground font-mono">
                            {formatCurrency(draft.proposedBudget)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
                <Pagination
                  page={invitationsPage}
                  total={invitations.length}
                  pageSize={INVITATIONS_PAGE_SIZE}
                  onPageChange={setInvitationsPage}
                />
              </div>
            )}
          </div>

          {/* Right Column: Selected Invitation & Contract Draft Details (8 cols) */}
          <div ref={detailRef} className="lg:col-span-8">
            {selectedInvitation ? (
              <div className="rounded-xl border border-border bg-surface shadow-2xs overflow-hidden">
                
                {/* Header */}
                <div className="p-6 border-b border-border space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-2xs font-semibold text-primary uppercase tracking-wider">
                          Dự Án Ghép Nối
                        </span>
                        <span className={`text-2xs font-semibold px-2 py-0.5 rounded border ${getInvitationStatusMeta(selectedInvitation.status).bg} ${getInvitationStatusMeta(selectedInvitation.status).color} ${getInvitationStatusMeta(selectedInvitation.status).border}`}>
                          {getInvitationStatusMeta(selectedInvitation.status).label}
                        </span>
                        {selectedInvitation.expiresAt && (
                          <span className="text-2xs text-text-muted">
                            • Hạn phản hồi: {formatDate(selectedInvitation.expiresAt)}
                          </span>
                        )}
                      </div>
                      <h2 className="text-lg font-bold text-foreground mt-1">
                        {selectedInvitation.projectTitle}
                      </h2>
                    </div>

                    {/* Action Buttons */}
                    {selectedInvitation.status === 3 ? (
                      <Link
                        href="/dashboard/work"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors shrink-0"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Đi tới Hợp đồng &amp; Mốc nghiệm thu →
                      </Link>
                    ) : isActionable ? (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          onClick={() => setIsDeclineModalOpen(true)}
                          disabled={processingId === selectedInvitation.id}
                          className="rounded-lg border border-border bg-surface hover:bg-danger-bg hover:text-danger hover:border-rose-200 px-3 py-1.5 text-xs font-semibold text-text-secondary transition-colors cursor-pointer"
                        >
                          Từ chối
                        </button>
                        <button
                          onClick={() => openCounterModal(selectedInvitation)}
                          disabled={processingId === selectedInvitation.id}
                          className="rounded-lg border border-border bg-surface hover:bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-foreground transition-colors cursor-pointer"
                        >
                          Thương lượng
                        </button>
                        <button
                          onClick={() => {
                            setAcceptConfirmed(false);
                            setIsAcceptModalOpen(true);
                          }}
                          disabled={processingId === selectedInvitation.id}
                          className="rounded-lg bg-primary hover:bg-primary-hover px-4 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors cursor-pointer"
                        >
                          Chấp nhận & Ký hợp đồng
                        </button>
                      </div>
                    ) : null}
                  </div>

                  {isCreatedByMe && selectedInvitation.status === 4 && (
                    <div className="rounded-lg bg-brand-50 p-3 text-xs text-primary border border-brand-200">
                      {isClient
                        ? 'Bạn đã gửi đề xuất thương lượng mới nhất. Đang chờ ứng viên xem xét và phản hồi.'
                        : 'Bạn đã gửi đề xuất thương lượng mới nhất. Đang chờ khách hàng xem xét và phản hồi.'}
                    </div>
                  )}

                  <p className="text-xs text-text-secondary leading-relaxed">
                    {selectedInvitation.projectDescription || 'Khách hàng chưa nhập mô tả chi tiết dự án.'}
                  </p>
                </div>

                {/* Latest Draft Overview */}
                {latestDraft && (
                  <div className="p-6 border-b border-border bg-surface-subtle/50">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                        Điều khoản hiện tại (Bản thảo v{latestDraft.versionNumber})
                      </span>
                      <span className="text-2xs text-text-muted">
                        Đề xuất bởi: <strong className="text-foreground">{latestDraft.createdByName}</strong> lúc {formatDate(latestDraft.createdAt)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className={`p-3 rounded-lg border bg-surface ${previousDraft && previousDraft.proposedBudget !== latestDraft.proposedBudget ? 'border-amber-300 ring-1 ring-amber-200' : 'border-border'}`}>
                        <div className="flex items-center justify-between">
                          <span className="text-2xs text-text-muted block">Ngân sách đề xuất</span>
                          {previousDraft && previousDraft.proposedBudget !== latestDraft.proposedBudget && (
                            <span className="text-4xs font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">Đã thay đổi</span>
                          )}
                        </div>
                        <span className="text-sm font-bold text-foreground font-mono mt-0.5 block">
                          {formatCurrency(latestDraft.proposedBudget)}
                        </span>
                        {previousDraft && previousDraft.proposedBudget !== latestDraft.proposedBudget && (
                          <span className="text-3xs text-text-muted line-through font-mono block mt-0.5">
                            Trước đó: {formatCurrency(previousDraft.proposedBudget)}
                          </span>
                        )}
                      </div>
                      <div className={`p-3 rounded-lg border bg-surface ${previousDraft && formatDate(previousDraft.proposedStartDate) !== formatDate(latestDraft.proposedStartDate) ? 'border-amber-300 ring-1 ring-amber-200' : 'border-border'}`}>
                        <div className="flex items-center justify-between">
                          <span className="text-2xs text-text-muted block">Ngày bắt đầu dự kiến</span>
                          {previousDraft && formatDate(previousDraft.proposedStartDate) !== formatDate(latestDraft.proposedStartDate) && (
                            <span className="text-4xs font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">Đã thay đổi</span>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-foreground mt-0.5 block">
                          {formatDate(latestDraft.proposedStartDate)}
                        </span>
                        {previousDraft && formatDate(previousDraft.proposedStartDate) !== formatDate(latestDraft.proposedStartDate) && (
                          <span className="text-3xs text-text-muted line-through block mt-0.5">
                            Trước đó: {formatDate(previousDraft.proposedStartDate)}
                          </span>
                        )}
                      </div>
                      <div className={`p-3 rounded-lg border bg-surface ${previousDraft && formatDate(previousDraft.proposedEndDate) !== formatDate(latestDraft.proposedEndDate) ? 'border-amber-300 ring-1 ring-amber-200' : 'border-border'}`}>
                        <div className="flex items-center justify-between">
                          <span className="text-2xs text-text-muted block">Ngày hoàn thành dự kiến</span>
                          {previousDraft && formatDate(previousDraft.proposedEndDate) !== formatDate(latestDraft.proposedEndDate) && (
                            <span className="text-4xs font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">Đã thay đổi</span>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-foreground mt-0.5 block">
                          {formatDate(latestDraft.proposedEndDate)}
                        </span>
                        {previousDraft && formatDate(previousDraft.proposedEndDate) !== formatDate(latestDraft.proposedEndDate) && (
                          <span className="text-3xs text-text-muted line-through block mt-0.5">
                            Trước đó: {formatDate(previousDraft.proposedEndDate)}
                          </span>
                        )}
                      </div>
                    </div>

                    {latestDraft.contractContentHtml && (
                      <div className="mt-4 p-4 rounded-lg border border-border bg-surface text-xs text-text-secondary leading-relaxed space-y-2">
                        <div className="text-2xs font-bold uppercase tracking-wider text-text-muted">
                          Nội dung thỏa thuận
                        </div>
                        <div
                          className="prose prose-xs max-w-none text-xs text-text-secondary"
                          dangerouslySetInnerHTML={{ __html: sanitizeHtml(latestDraft.contractContentHtml) }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Draft History Timeline */}
                <div className="p-6">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-text-muted mb-4">
                    <History className="h-4 w-4" />
                    Lịch sử các phiên bản thương lượng bất biến
                  </div>

                  <div className="space-y-3">
                    {[...selectedInvitation.contractDrafts]
                      .sort((a, b) => b.versionNumber - a.versionNumber)
                      .map((draft) => (
                        <div
                          key={draft.id}
                          className="p-3.5 rounded-lg border border-border bg-surface flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <span className="font-bold text-foreground">Bản thảo v{draft.versionNumber}</span>
                            <span className="text-text-muted ml-2">bởi {draft.createdByName}</span>
                            <div className="text-2xs text-text-muted mt-0.5">
                              Thời gian thực hiện: {formatDate(draft.proposedStartDate)} – {formatDate(draft.proposedEndDate)}
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="font-bold text-foreground font-mono">
                              {formatCurrency(draft.proposedBudget)}
                            </span>
                            <span className="text-2xs text-text-muted">
                              {formatDate(draft.createdAt)}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-surface p-12 text-center space-y-3">
                <Handshake className="h-9 w-9 text-text-muted opacity-40 mx-auto" />
                <h3 className="text-sm font-bold text-foreground">
                  {isClient ? 'Chưa có lời mời nào được gửi' : 'Hộp thư chưa có lời mời mới'}
                </h3>
                <p className="text-xs text-text-secondary max-w-sm mx-auto">
                  {isClient
                    ? 'Hãy truy cập trang Quản lý dự án để xem Top 3 Smart Match và gửi lời mời hợp tác tới ứng viên phù hợp.'
                    : 'Khi khách hàng chọn bạn từ danh sách đề xuất, thông báo và điều khoản thỏa thuận sẽ hiển thị đầy đủ tại đây.'}
                </p>
                <div className="pt-1">
                  {isClient ? (
                    <Link
                      href="/dashboard/client/projects"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary hover:bg-primary-hover px-4 py-2 text-xs font-semibold text-white transition-colors"
                    >
                      Xem các dự án & Top 3 đề xuất →
                    </Link>
                  ) : (
                    <Link
                      href="/dashboard/skills"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary hover:bg-primary-hover px-4 py-2 text-xs font-semibold text-white transition-colors"
                    >
                      Làm bài thi kỹ năng để nhận lời mời →
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Counter Offer Modal */}
      {isCounterModalOpen && selectedInvitation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="text-sm font-bold text-foreground">Thương lượng điều khoản mới</h3>
                <p className="text-xs text-text-muted mt-0.5">Tạo bản thảo hợp đồng phiên bản mới</p>
              </div>
              <button
                onClick={() => setIsCounterModalOpen(false)}
                className="rounded-lg p-1 text-text-muted hover:text-foreground hover:bg-surface-subtle cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSendCounterOffer} className="mt-4 space-y-4">
              {counterError && (
                <div className="rounded-lg bg-danger-bg p-3 text-xs text-danger border border-rose-200">
                  {counterError}
                </div>
              )}

              <CurrencyInput
                label="Ngân sách đề xuất (VND)"
                required
                value={counterBudget}
                onChange={setCounterBudget}
                placeholder="Ví dụ: 30.000.000"
                suffix="₫"
                wordUnit="đồng"
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    Ngày bắt đầu
                  </label>
                  <input
                    type="date"
                    value={counterStartDate}
                    onChange={(e) => setCounterStartDate(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface p-2 text-xs text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    Ngày hoàn thành
                  </label>
                  <input
                    type="date"
                    min={counterStartDate || undefined}
                    value={counterEndDate}
                    onChange={(e) => setCounterEndDate(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface p-2 text-xs text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  {isClient ? 'Ghi chú đề xuất gửi ứng viên' : 'Ghi chú đề xuất gửi khách hàng'}
                </label>
                <textarea
                  rows={3}
                  value={counterNotes}
                  onChange={(e) => setCounterNotes(e.target.value)}
                  placeholder="Lý do điều chỉnh thời gian hoặc ngân sách..."
                  className="w-full rounded-lg border border-border bg-surface p-2.5 text-xs text-foreground placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsCounterModalOpen(false)}
                  className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-medium text-foreground hover:bg-surface-subtle cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={counterLoading}
                  className="rounded-lg bg-primary hover:bg-primary-hover px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
                >
                  {counterLoading ? 'Đang gửi...' : 'Gửi đề xuất thương lượng'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pre-Acceptance Confirmation Modal */}
      {isAcceptModalOpen && selectedInvitation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Handshake className="h-5 w-5 text-primary" />
                <h3 className="text-sm font-bold text-foreground">Xác Nhận Điều Khoản & Ký Hợp Đồng</h3>
              </div>
              <button
                onClick={() => setIsAcceptModalOpen(false)}
                className="rounded-lg p-1 text-text-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl border border-border bg-surface-subtle p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-2xs font-bold text-text-muted uppercase">Dự án áp dụng</span>
                <span className="rounded bg-brand-50 border border-brand-200 px-2 py-0.5 text-3xs font-bold text-primary">
                  Bản thảo v{getLatestDraft(selectedInvitation)?.versionNumber || 1}
                </span>
              </div>
              <div className="font-bold text-foreground text-sm">{selectedInvitation.projectTitle}</div>

              <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-border/60">
                <div>
                  <span className="text-3xs text-text-muted block">Ngân sách chốt</span>
                  <span className="font-bold text-foreground font-mono text-xs">
                    {formatCurrency(getLatestDraft(selectedInvitation)?.proposedBudget || 0)}
                  </span>
                </div>
                <div>
                  <span className="text-3xs text-text-muted block">Ngày bắt đầu</span>
                  <span className="font-bold text-foreground text-xs">
                    {formatDate(getLatestDraft(selectedInvitation)?.proposedStartDate || '')}
                  </span>
                </div>
                <div>
                  <span className="text-3xs text-text-muted block">Ngày hoàn thành</span>
                  <span className="font-bold text-foreground text-xs">
                    {formatDate(getLatestDraft(selectedInvitation)?.proposedEndDate || '')}
                  </span>
                </div>
              </div>

              {getLatestDraft(selectedInvitation)?.contractContentHtml && (
                <div className="max-h-36 overflow-y-auto rounded-lg border border-border bg-surface p-2.5 text-2xs text-text-secondary">
                  <div
                    className="prose prose-xs max-w-none"
                    dangerouslySetInnerHTML={{
                      __html: sanitizeHtml(getLatestDraft(selectedInvitation)?.contractContentHtml || ''),
                    }}
                  />
                </div>
              )}

              <div className="pt-1 text-3xs text-text-secondary">
                • Hệ thống sẽ tự động kích hoạt hợp đồng chính thức và khởi tạo cột mốc triển khai đầu tiên.<br />
                • Các lời mời khác liên quan đến dự án này sẽ tự động đóng.
              </div>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl border border-primary/40 bg-primary-soft/10 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={acceptConfirmed}
                onChange={(e) => setAcceptConfirmed(e.target.checked)}
                className="mt-0.5 rounded border-border text-primary focus:ring-0"
              />
              <span className="text-foreground leading-relaxed">
                Tôi xác nhận đã đọc, hiểu rõ và đồng ý toàn bộ với các điều khoản, thời gian và ngân sách đã thỏa thuận.
              </span>
            </label>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setIsAcceptModalOpen(false)}
                className="rounded-lg border border-border px-4 py-2 text-xs font-medium text-foreground hover:bg-surface-subtle"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={!acceptConfirmed || processingId === selectedInvitation.id}
                onClick={async () => {
                  setIsAcceptModalOpen(false);
                  await handleAction(selectedInvitation.id, 'accept');
                }}
                className="rounded-lg bg-primary hover:bg-primary-hover px-5 py-2 text-xs font-bold text-white shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {processingId === selectedInvitation.id ? 'Đang kích hoạt...' : 'Xác nhận Ký Hợp Đồng'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Decline Confirmation Modal */}
      {isDeclineModalOpen && selectedInvitation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-danger" />
                <h3 className="text-sm font-bold text-foreground">Xác Nhận Từ Chối Lời Mời</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsDeclineModalOpen(false)}
                className="rounded-lg p-1 text-text-muted hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-text-secondary leading-relaxed">
              Bạn có chắc chắn muốn từ chối lời mời hợp tác cho dự án{' '}
              <strong className="text-foreground">{selectedInvitation.projectTitle}</strong>? Thao tác này không thể hoàn tác.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setIsDeclineModalOpen(false)}
                className="rounded-lg border border-border px-4 py-2 text-xs font-medium text-foreground hover:bg-surface-subtle cursor-pointer"
              >
                Quay lại
              </button>
              <button
                type="button"
                disabled={processingId === selectedInvitation.id}
                onClick={async () => {
                  setIsDeclineModalOpen(false);
                  await handleAction(selectedInvitation.id, 'decline');
                }}
                className="rounded-lg bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {processingId === selectedInvitation.id ? 'Đang xử lý...' : 'Xác nhận từ chối'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
