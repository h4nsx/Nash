import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { SelectField } from '../../components/ui/SelectField';
import { Pagination, paginateItems } from '../../components/ui/Pagination';
import { apiClient } from '@/lib/api/client';
import { Award, Plus, Edit3, Trash2, CheckCircle2, ClipboardList, History, AlertTriangle } from 'lucide-react';

interface SkillItem {
  id: string;
  name: string;
  category: string;
  description: string;
  isActive: boolean;
}

interface QuestionItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

interface SkillTestVersion {
  id: string;
  skillId: string;
  title: string;
  version: number;
  passingScore: number;
  timeLimitMinutes: number;
  tasksJson: string;
  status: string;
  attemptCount: number;
  createdAt: string;
}

interface AdminAttemptItem {
  id: string;
  userEmail: string;
  skillName: string;
  testVersion: number;
  score: number;
  passed: boolean;
  status: string;
  startedAt: string;
  submittedAt?: string;
}

export default function AdminSkillsPage() {
  const [activeTab, setActiveTab] = useState<'skills' | 'tests' | 'attempts'>('skills');

  // Skills CRUD
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [skillsPage, setSkillsPage] = useState(1);
  const LIST_PAGE_SIZE = 6;
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [skillName, setSkillName] = useState('');
  const [skillCategory, setSkillCategory] = useState('IT & Software');
  const [skillDesc, setSkillDesc] = useState('');
  const [skillActive, setSkillActive] = useState(true);
  const [savingSkill, setSavingSkill] = useState(false);

  // SkillTest Builder
  const [selectedSkillId, setSelectedSkillId] = useState<string>('');
  const [testVersions, setTestVersions] = useState<SkillTestVersion[]>([]);
  const [testsPage, setTestsPage] = useState(1);
  const [editingTestId, setEditingTestId] = useState<string | null>(null);
  const [editingTestAttempts, setEditingTestAttempts] = useState<number>(0);
  const [testTitle, setTestTitle] = useState('');
  const [passingScore, setPassingScore] = useState(70);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(15);
  const [testIsActive, setTestIsActive] = useState(true);
  const [questions, setQuestions] = useState<QuestionItem[]>([
    { id: 'q1', question: '', options: ['', '', '', ''], correctIndex: 0 },
  ]);
  const [savingTest, setSavingTest] = useState(false);
  const [testFeedback, setTestFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Attempts Audit
  const [attempts, setAttempts] = useState<AdminAttemptItem[]>([]);
  const [loadingAttempts, setLoadingAttempts] = useState(false);
  const [attemptsPage, setAttemptsPage] = useState(1);
  const ATTEMPTS_PAGE_SIZE = 10;

  const loadSkills = async () => {
    try {
      const res = await apiClient<SkillItem[]>('/skills/all');
      if (res.data) {
        setSkills(res.data);
        if (!selectedSkillId && res.data.length > 0) {
          setSelectedSkillId(res.data[0].id);
        }
      }
    } catch {
      // ignore
    }
  };

  const loadTestsForSkill = async (skillId: string) => {
    if (!skillId) return;
    try {
      const res = await apiClient<SkillTestVersion[]>(`/skills/${skillId}/tests`);
      if (res.data) setTestVersions(res.data);
    } catch {
      setTestVersions([]);
    }
  };

  const loadAttempts = async () => {
    setLoadingAttempts(true);
    try {
      const res = await apiClient<AdminAttemptItem[]>('/skills/admin/attempts');
      if (res.data) setAttempts(res.data);
    } catch {
      // ignore
    } finally {
      setLoadingAttempts(false);
    }
  };

  useEffect(() => {
    loadSkills();
  }, []);

  useEffect(() => {
    if (activeTab === 'tests' && selectedSkillId) {
      loadTestsForSkill(selectedSkillId);
    } else if (activeTab === 'attempts') {
      loadAttempts();
    }
  }, [activeTab, selectedSkillId]);

  const resetSkillForm = () => {
    setEditingSkillId(null);
    setSkillName('');
    setSkillCategory('IT & Software');
    setSkillDesc('');
    setSkillActive(true);
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim()) return;
    setSavingSkill(true);
    try {
      const payload = { name: skillName.trim(), category: skillCategory, description: skillDesc.trim(), isActive: skillActive };
      if (editingSkillId) {
        await apiClient(`/skills/${editingSkillId}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await apiClient('/skills', { method: 'POST', body: JSON.stringify(payload) });
      }
      resetSkillForm();
      await loadSkills();
    } catch {
      // ignore
    } finally {
      setSavingSkill(false);
    }
  };

  const handleDeleteSkill = async (id: string) => {
    if (!confirm('Xóa kỹ năng này?')) return;
    try {
      await apiClient(`/skills/${id}`, { method: 'DELETE' });
      if (editingSkillId === id) resetSkillForm();
      await loadSkills();
    } catch {
      // ignore
    }
  };

  const resetTestForm = () => {
    setEditingTestId(null);
    setEditingTestAttempts(0);
    setTestTitle('');
    setPassingScore(70);
    setTimeLimitMinutes(15);
    setTestIsActive(true);
    setQuestions([{ id: `q-${Date.now()}`, question: '', options: ['', '', '', ''], correctIndex: 0 }]);
    setTestFeedback(null);
  };

  const handleEditTest = (t: SkillTestVersion) => {
    setEditingTestId(t.id);
    setEditingTestAttempts(t.attemptCount);
    setTestTitle(t.title);
    setPassingScore(t.passingScore);
    setTimeLimitMinutes(t.timeLimitMinutes);
    setTestIsActive(t.status === 'Active');
    try {
      const parsed = JSON.parse(t.tasksJson || '[]');
      if (Array.isArray(parsed) && parsed.length > 0) {
        setQuestions(
          parsed.map((item: { id?: string; question?: string; options?: string[]; answer?: number; correctIndex?: number }, idx: number) => ({
            id: item.id || `q-${idx + 1}`,
            question: item.question || '',
            options: Array.isArray(item.options) && item.options.length === 4 ? item.options : ['', '', '', ''],
            correctIndex: typeof item.answer === 'number' ? item.answer : typeof item.correctIndex === 'number' ? item.correctIndex : 0,
          }))
        );
      } else {
        setQuestions([{ id: 'q1', question: '', options: ['', '', '', ''], correctIndex: 0 }]);
      }
    } catch {
      setQuestions([{ id: 'q1', question: '', options: ['', '', '', ''], correctIndex: 0 }]);
    }
    setTestFeedback(null);
  };

  const handleSaveTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSkillId) return;
    const validQuestions = questions
      .filter((q) => q.question.trim() && q.options.every((o) => o.trim()))
      .map((q) => ({
        id: q.id,
        question: q.question.trim(),
        options: q.options.map((o) => o.trim()),
        answer: q.correctIndex,
      }));
    if (validQuestions.length === 0) {
      setTestFeedback({ type: 'err', text: 'Vui lòng nhập ít nhất 1 câu hỏi đầy đủ 4 đáp án.' });
      return;
    }

    setSavingTest(true);
    setTestFeedback(null);
    try {
      const payload = {
        title: testTitle.trim(),
        passingScore: Number(passingScore),
        timeLimitMinutes: Number(timeLimitMinutes),
        tasksJson: JSON.stringify(validQuestions),
        isActive: testIsActive,
      };

      if (editingTestId) {
        const res = await apiClient<{ clonedNewVersion?: boolean; version?: number; message?: string }>(`/skills/tests/${editingTestId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setTestFeedback({ type: 'ok', text: res.data?.message || 'Đã cập nhật bài kiểm tra.' });
      } else {
        await apiClient(`/skills/${selectedSkillId}/tests`, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setTestFeedback({ type: 'ok', text: 'Đã tạo bài kiểm tra mới.' });
      }
      resetTestForm();
      await loadTestsForSkill(selectedSkillId);
    } catch (err: any) {
      setTestFeedback({ type: 'err', text: err?.message || 'Lỗi lưu bài kiểm tra.' });
    } finally {
      setSavingTest(false);
    }
  };

  const handleDeleteTest = async (testId: string) => {
    if (!confirm('Xóa hoặc lưu trữ bài kiểm tra này?')) return;
    try {
      await apiClient(`/skills/tests/${testId}`, { method: 'DELETE' });
      if (editingTestId === testId) resetTestForm();
      await loadTestsForSkill(selectedSkillId);
    } catch {
      // ignore
    }
  };

  return (
    <AdminLayout requiredPermission="cms">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-text-main">Kỹ năng & Khảo thí (Skill Tests)</h1>
            <p className="text-xs text-text-muted">Quản lý danh mục kỹ năng, bộ đề trắc nghiệm theo phiên bản và lịch sử thi Freelancer.</p>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab('skills')}
              className={`shrink-0 px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === 'skills' ? 'bg-primary text-white shadow-sm' : 'bg-white border border-border text-text-muted hover:text-text-main'
              }`}
            >
              <Award className="w-3.5 h-3.5" /> Kỹ năng ({skills.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tests')}
              className={`shrink-0 px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === 'tests' ? 'bg-primary text-white shadow-sm' : 'bg-white border border-border text-text-muted hover:text-text-main'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" /> Bộ đề & Câu hỏi
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('attempts')}
              className={`shrink-0 px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === 'attempts' ? 'bg-primary text-white shadow-sm' : 'bg-white border border-border text-text-muted hover:text-text-main'
              }`}
            >
              <History className="w-3.5 h-3.5" /> Lịch sử Thi
            </button>
          </div>
        </div>

        {activeTab === 'skills' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <form onSubmit={handleSaveSkill} className="lg:col-span-5 bg-white rounded-xl border border-border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-text-main">{editingSkillId ? 'Sửa Kỹ năng' : 'Thêm Kỹ năng Mới'}</h2>
                {editingSkillId && (
                  <button type="button" onClick={resetSkillForm} className="text-xs text-primary hover:underline">Tạo mới</button>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-main mb-1">Tên kỹ năng *</label>
                <input
                  type="text"
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                  placeholder="VD: React / Next.js, .NET Core, UI/UX..."
                  className="w-full px-3 py-2 text-xs border border-border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-main mb-1">Danh mục</label>
                <SelectField
                  value={skillCategory}
                  onChange={(e) => setSkillCategory(e.target.value)}
                >
                  <option value="IT & Software">IT & Software</option>
                  <option value="Design & Creative">Design & Creative</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Data & AI">Data & AI</option>
                </SelectField>
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-main mb-1">Mô tả ngắn</label>
                <textarea
                  rows={3}
                  value={skillDesc}
                  onChange={(e) => setSkillDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-border rounded-lg"
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-xs font-medium text-text-main cursor-pointer">
                  <input type="checkbox" checked={skillActive} onChange={(e) => setSkillActive(e.target.checked)} className="rounded border-border text-primary" />
                  Đang hoạt động
                </label>
                <button type="submit" disabled={savingSkill} className="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary/90 disabled:opacity-50">
                  {savingSkill ? 'Đang lưu...' : editingSkillId ? 'Cập nhật' : 'Thêm kỹ năng'}
                </button>
              </div>
            </form>

            <div className="lg:col-span-7 bg-white rounded-xl border border-border p-4 space-y-2.5">
              <h2 className="text-sm font-bold text-text-main">Danh sách Kỹ năng ({skills.length})</h2>
              <div className="space-y-2">
                {paginateItems(skills, skillsPage, LIST_PAGE_SIZE).map((sk) => (
                  <div key={sk.id} className="p-3 rounded-lg border border-border flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-text-main">{sk.name}</span>
                        <span className="text-[11px] px-1.5 py-0.5 rounded bg-slate-100 text-text-muted">{sk.category}</span>
                        <span className={`text-[11px] px-1.5 py-0.5 rounded ${sk.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          {sk.isActive ? 'Active' : 'Hidden'}
                        </span>
                      </div>
                      {sk.description && <p className="text-[11px] text-text-muted truncate mt-0.5">{sk.description}</p>}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSkillId(sk.id);
                          setSkillName(sk.name);
                          setSkillCategory(sk.category || 'IT & Software');
                          setSkillDesc(sk.description || '');
                          setSkillActive(sk.isActive);
                        }}
                        className="p-1.5 text-text-muted hover:text-primary rounded"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => handleDeleteSkill(sk.id)} className="p-1.5 text-text-muted hover:text-red-600 rounded">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <Pagination
                page={skillsPage}
                pageSize={LIST_PAGE_SIZE}
                total={skills.length}
                onPageChange={setSkillsPage}
              />
            </div>
          </div>
        )}

        {activeTab === 'tests' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <form onSubmit={handleSaveTest} className="lg:col-span-8 bg-white rounded-xl border border-border p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-text-main">
                  {editingTestId ? 'Chỉnh sửa Bài kiểm tra' : 'Tạo Bài kiểm tra Mới'}
                </h2>
                <div className="w-56">
                  <SelectField
                    value={selectedSkillId}
                    onChange={(e) => {
                      setSelectedSkillId(e.target.value);
                      resetTestForm();
                    }}
                  >
                    {skills.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </SelectField>
                </div>
              </div>

              {editingTestId && editingTestAttempts > 0 && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Bài test này đã có {editingTestAttempts} lượt thi. Khi lưu sẽ tự động tạo <strong>Phiên bản mới</strong> để bảo toàn lịch sử.</span>
                </div>
              )}

              {testFeedback && (
                <div className={`px-3 py-2 rounded-lg text-xs font-medium ${testFeedback.type === 'ok' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                  {testFeedback.text}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-text-main mb-1">Tiêu đề bài test</label>
                  <input
                    type="text"
                    value={testTitle}
                    onChange={(e) => setTestTitle(e.target.value)}
                    placeholder="Nhập tiêu đề bài đánh giá năng lực"
                    className="w-full px-3 py-1.5 text-xs border border-border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-main mb-1">Điểm đạt (%)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={passingScore}
                    onChange={(e) => setPassingScore(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs border border-border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-main mb-1">Thời gian (phút)</label>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={timeLimitMinutes}
                    onChange={(e) => setTimeLimitMinutes(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs border border-border rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                {questions.map((q, qIdx) => (
                  <div key={q.id} className="p-3 rounded-lg border border-border bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-text-main">Câu {qIdx + 1}</span>
                      {questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setQuestions(questions.filter((_, i) => i !== qIdx))}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Xóa câu
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={q.question}
                      onChange={(e) => {
                        const next = [...questions];
                        next[qIdx].question = e.target.value;
                        setQuestions(next);
                      }}
                      placeholder="Nhập nội dung câu hỏi..."
                      className="w-full px-3 py-1.5 text-xs border border-border rounded-lg bg-white"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-1.5">
                          <input
                            type="radio"
                            name={`correct-${q.id}`}
                            checked={q.correctIndex === oIdx}
                            onChange={() => {
                              const next = [...questions];
                              next[qIdx].correctIndex = oIdx;
                              setQuestions(next);
                            }}
                          />
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const next = [...questions];
                              next[qIdx].options[oIdx] = e.target.value;
                              setQuestions(next);
                            }}
                            placeholder={`Đáp án ${oIdx + 1}`}
                            className="flex-1 px-2.5 py-1 text-xs border border-border rounded bg-white"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setQuestions([...questions, { id: `q-${Date.now()}`, question: '', options: ['', '', '', ''], correctIndex: 0 }])}
                  className="px-3 py-1.5 text-xs font-semibold border border-border rounded-lg hover:bg-slate-50 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Thêm câu hỏi
                </button>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                    <input type="checkbox" checked={testIsActive} onChange={(e) => setTestIsActive(e.target.checked)} />
                    Kích hoạt (Active)
                  </label>
                  <button
                    type="submit"
                    disabled={savingTest}
                    className="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary/90 disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {savingTest ? 'Đang lưu...' : editingTestId ? 'Lưu cập nhật' : 'Tạo bài test'}
                  </button>
                </div>
              </div>
            </form>

            <div className="lg:col-span-4 bg-white rounded-xl border border-border p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-text-main">Các phiên bản ({testVersions.length})</h2>
                {editingTestId && (
                  <button type="button" onClick={resetTestForm} className="text-xs text-primary hover:underline">+ Tạo mới</button>
                )}
              </div>
              {testVersions.length === 0 ? (
                <p className="text-xs text-text-muted py-6 text-center">Chưa có bài test nào cho kỹ năng này.</p>
              ) : (
                <div className="space-y-2">
                  {paginateItems(testVersions, testsPage, LIST_PAGE_SIZE).map((t) => (
                    <div key={t.id} className={`p-3 rounded-lg border ${editingTestId === t.id ? 'border-primary bg-primary/5' : 'border-border'}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-text-main">{t.title} <span className="text-primary">(v{t.version})</span></p>
                          <p className="text-[11px] text-text-muted mt-0.5">
                            Đạt: {t.passingScore}% · {t.timeLimitMinutes}p · {t.attemptCount} lượt thi
                          </p>
                          <span className={`inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                            t.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {t.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => handleEditTest(t)} className="p-1.5 text-text-muted hover:text-primary">
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" onClick={() => handleDeleteTest(t.id)} className="p-1.5 text-text-muted hover:text-red-600">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <Pagination
                page={testsPage}
                pageSize={LIST_PAGE_SIZE}
                total={testVersions.length}
                onPageChange={setTestsPage}
              />
            </div>
          </div>
        )}

        {activeTab === 'attempts' && (
          <div className="bg-white rounded-xl border border-border p-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-[11px] font-semibold text-text-muted uppercase">
                    <th className="py-2 px-3">Freelancer</th>
                    <th className="py-2 px-3">Kỹ năng</th>
                    <th className="py-2 px-3">Phiên bản</th>
                    <th className="py-2 px-3">Điểm</th>
                    <th className="py-2 px-3">Kết quả</th>
                    <th className="py-2 px-3">Thời gian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs">
                  {loadingAttempts ? (
                    <tr><td colSpan={6} className="py-6 text-center text-text-muted">Đang tải...</td></tr>
                  ) : attempts.length === 0 ? (
                    <tr><td colSpan={6} className="py-6 text-center text-text-muted">Chưa có lượt thi nào.</td></tr>
                  ) : (
                    paginateItems(attempts, attemptsPage, ATTEMPTS_PAGE_SIZE).map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-3 font-medium text-text-main">{a.userEmail}</td>
                        <td className="py-2.5 px-3 text-text-main">{a.skillName}</td>
                        <td className="py-2.5 px-3 text-text-muted">v{a.testVersion}</td>
                        <td className="py-2.5 px-3 font-semibold">{a.score}%</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            a.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                          }`}>
                            {a.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-text-muted">{new Date(a.startedAt).toLocaleString('vi-VN')}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <Pagination
              page={attemptsPage}
              pageSize={ATTEMPTS_PAGE_SIZE}
              total={attempts.length}
              onPageChange={setAttemptsPage}
            />
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
