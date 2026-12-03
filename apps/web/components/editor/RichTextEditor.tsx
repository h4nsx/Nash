import { useRef, useState, useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import { apiUploadFile } from '@/lib/api/client';
import { escapeHtml, isSafeHttpUrl } from '@/lib/sanitize';
import { toast } from '@/components/ui/ToastProvider';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Link2,
  ImagePlus,
  Paperclip,
  Loader2,
} from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string, json?: string) => void;
  placeholder?: string;
  minHeight?: string;
}

export function RichTextEditor({
  value,
  onChange,
  minHeight = '240px',
}: RichTextEditorProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Image.configure({ HTMLAttributes: { class: 'rounded-lg max-w-full my-3' } }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { class: 'text-primary underline font-medium' },
      }),
    ],
    content: value || '',
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML(), JSON.stringify(ed.getJSON()));
    },
    editorProps: {
      attributes: {
        class:
          'prose prose-sm max-w-none p-4 focus:outline-none text-foreground',
        style: `min-height: ${minHeight}`,
      },
    },
  });

  useEffect(() => {
    if (editor && value !== undefined && value !== editor.getHTML()) {
      editor.commands.setContent(value || '', { emitUpdate: false });
    }
  }, [value, editor]);

  if (!editor) {
    return (
      <div className="rounded-lg border border-border bg-surface-subtle p-4 text-xs text-text-muted">
        Đang tải trình soạn thảo...
      </div>
    );
  }

  const handleSetLink = () => {
    const previousUrl = editor.getAttributes('link').href || '';
    const url = window.prompt('Nhập đường dẫn URL:', previousUrl);
    if (url === null) return;
    const trimmed = url.trim();
    if (trimmed === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    if (!isSafeHttpUrl(trimmed)) {
      toast.warning('Chỉ chấp nhận đường dẫn bắt đầu bằng http:// hoặc https://.');
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: trimmed }).run();
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiUploadFile<{ url: string; fileName: string }>('/media/upload', fd);
      if (res.success && res.data?.url) {
        const rawUrl = res.data.url.startsWith('/') ? res.data.url : res.data.url;
        editor.chain().focus().setImage({ src: rawUrl, alt: res.data.fileName }).run();
      }
    } catch (err) {
      console.error(err);
      toast.error('Tải ảnh lên thất bại.');
    } finally {
      setUploading(false);
      if (imageInputRef.current) imageInputRef.current.value = '';
    }
  };

  const handleUploadDocument = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiUploadFile<{ url: string; fileName: string }>('/media/upload', fd);
      if (res.success && res.data?.url) {
        const safeUrl = escapeHtml(res.data.url);
        const safeLabel = escapeHtml(`📎 ${res.data.fileName || file.name}`);
        editor
          .chain()
          .focus()
          .insertContent(`<p><a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeLabel}</a></p>`)
          .run();
      }
    } catch (err) {
      console.error(err);
      toast.error('Đính kèm tài liệu thất bại.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const btnClass = (active: boolean) =>
    `rounded p-1.5 text-xs transition-colors cursor-pointer ${
      active
        ? 'bg-primary text-white'
        : 'text-text-secondary hover:bg-surface-subtle hover:text-foreground'
    }`;

  return (
    <div className="rounded-lg border border-border bg-surface overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-surface-subtle/60 px-2.5 py-2">
        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={btnClass(editor.isActive('bold'))} title="In đậm">
          <Bold className="h-3.5 w-3.5" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={btnClass(editor.isActive('italic'))} title="In nghiêng">
          <Italic className="h-3.5 w-3.5" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleUnderline().run()} className={btnClass(editor.isActive('underline'))} title="Gạch chân">
          <UnderlineIcon className="h-3.5 w-3.5" />
        </button>

        <div className="mx-1 h-4 w-px bg-border" />

        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={btnClass(editor.isActive('heading', { level: 2 }))} title="Tiêu đề H2">
          <Heading2 className="h-3.5 w-3.5" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={btnClass(editor.isActive('heading', { level: 3 }))} title="Tiêu đề H3">
          <Heading3 className="h-3.5 w-3.5" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className={btnClass(editor.isActive('bulletList'))} title="Danh sách">
          <List className="h-3.5 w-3.5" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={btnClass(editor.isActive('orderedList'))} title="Danh sách số">
          <ListOrdered className="h-3.5 w-3.5" />
        </button>
        <button type="button" onClick={handleSetLink} className={btnClass(editor.isActive('link'))} title="Chèn liên kết">
          <Link2 className="h-3.5 w-3.5" />
        </button>

        <div className="mx-1 h-4 w-px bg-border" />

        <button type="button" onClick={() => imageInputRef.current?.click()} disabled={uploading} className={btnClass(false)} title="Chèn hình ảnh">
          <ImagePlus className="h-3.5 w-3.5" />
        </button>
        <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading} className="inline-flex items-center gap-1 rounded px-2 py-1 text-2xs font-medium text-text-secondary hover:bg-surface-subtle hover:text-foreground cursor-pointer" title="Đính kèm tài liệu (PDF, DOCX, XLSX, ZIP)">
          <Paperclip className="h-3.5 w-3.5" />
          <span>Đính kèm file</span>
        </button>

        {uploading && <Loader2 className="ml-2 h-3.5 w-3.5 animate-spin text-primary" />}

        <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleUploadImage} />
        <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.zip,.txt" className="hidden" onChange={handleUploadDocument} />
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}
