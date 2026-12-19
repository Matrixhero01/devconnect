import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  Columns2,
  Eye,
  FileEdit,
  Loader2,
  Plus,
  Send,
  X,
} from 'lucide-react';
import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MarkdownContent } from '@/components/blog/MarkdownContent';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { createBlog, fetchBlogBySlug, updateBlog } from '@/lib/api';

const STARTER_MARKDOWN = `# Getting Started

Share an architecture decision, tutorial, or engineering insight.

\`\`\`ts
export function greet(dev: string): string {
  return \`Hello, \${dev}!\`;
}
\`\`\`
`;

export function BlogEditorPage() {
  const { slug } = useParams<{ slug?: string }>();
  const isEditing = Boolean(slug);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState(isEditing ? '' : STARTER_MARKDOWN);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [published, setPublished] = useState(true);
  const [viewMode, setViewMode] = useState<'write' | 'split' | 'preview'>('split');

  const existingQuery = useQuery({
    queryKey: ['blog', slug],
    queryFn: () => fetchBlogBySlug(slug!),
    enabled: isEditing,
  });

  useEffect(() => {
    if (existingQuery.data) {
      setTitle(existingQuery.data.title);
      setExcerpt(existingQuery.data.excerpt);
      setContent(existingQuery.data.content);
      setTags(existingQuery.data.tags);
      setPublished(existingQuery.data.published);
    }
  }, [existingQuery.data]);

  const saveMutation = useMutation({
    mutationFn: async (publishState: boolean) => {
      const payload = {
        title,
        content,
        ...(excerpt.trim() ? { excerpt: excerpt.trim() } : {}),
        tags,
        published: publishState,
      };
      if (isEditing && existingQuery.data) {
        return updateBlog(existingQuery.data.id, payload);
      }
      return createBlog(payload);
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['blogs'] });
      queryClient.setQueryData(['blog', saved.slug], saved);
      navigate(`/blog/${saved.slug}`);
    },
  });

  const addTag = () => {
    const trimmed = tagInput.trim();
    if (!trimmed) return;
    if (tags.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      setTagInput('');
      return;
    }
    if (tags.length >= 8) return;
    setTags((prev) => [...prev, trimmed]);
    setTagInput('');
  };

  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag();
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(published);
  };

  if (isEditing && existingQuery.isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="glass-card h-96 animate-pulse p-8" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-indigo-500 dark:text-zinc-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Blog
        </Link>

        <div className="inline-flex rounded-xl border border-zinc-200 bg-white p-1 dark:border-white/10 dark:bg-zinc-900">
          <button
            type="button"
            onClick={() => setViewMode('write')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium ${
              viewMode === 'write'
                ? 'bg-indigo-600 text-white'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <FileEdit className="h-3.5 w-3.5" />
            Write
          </button>
          <button
            type="button"
            onClick={() => setViewMode('split')}
            className={`hidden items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium md:inline-flex ${
              viewMode === 'split'
                ? 'bg-indigo-600 text-white'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            Split
          </button>
          <button
            type="button"
            onClick={() => setViewMode('preview')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium ${
              viewMode === 'preview'
                ? 'bg-indigo-600 text-white'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass-card space-y-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
            {isEditing ? 'Edit Technical Article' : 'Write a Technical Article'}
          </h1>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
            />
            Publish immediately
          </label>
        </div>

        {saveMutation.error instanceof Error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{saveMutation.error.message}</span>
          </div>
        )}

        <Input
          label="Article Title"
          required
          minLength={5}
          placeholder="How We Scaled Real-Time Notifications with Socket.io & Prisma"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Short Excerpt (optional — auto-generated if empty)"
            maxLength={250}
            placeholder="A concise summary shown on blog cards..."
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Tags ({tags.length}/8)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="TypeScript, React, Postgres..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                className="h-10 flex-1 rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none dark:border-white/10 dark:bg-zinc-950/80 dark:text-zinc-100"
              />
              <Button type="button" variant="secondary" onClick={addTag}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-600 dark:text-indigo-300"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Markdown Editor + Live Preview */}
        <div
          className={`grid gap-4 ${
            viewMode === 'split' ? 'md:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {viewMode !== 'preview' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Markdown Content (minimum 50 characters)
              </label>
              <textarea
                required
                minLength={50}
                rows={16}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white p-4 font-mono text-xs leading-6 text-zinc-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-zinc-950/90 dark:text-zinc-100"
              />
            </div>
          )}

          {viewMode !== 'write' && (
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Live Preview
              </span>
              <div className="min-h-[24rem] max-h-[28rem] overflow-y-auto rounded-xl border border-zinc-200 bg-zinc-50/70 p-5 dark:border-white/10 dark:bg-zinc-950/60">
                <MarkdownContent content={content || '*Start typing Markdown...*'} />
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2.5 border-t border-zinc-200 pt-4 dark:border-white/10">
          <Button
            type="button"
            variant="secondary"
            disabled={saveMutation.isPending}
            onClick={() => saveMutation.mutate(false)}
          >
            Save as Draft
          </Button>
          <Button type="submit" disabled={saveMutation.isPending}>
            {saveMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                {published ? 'Publish Article' : 'Save Article'}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
