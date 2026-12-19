import type { ProjectDTO } from '@devconnect/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, ImagePlus, Loader2, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { createProject, updateProject, uploadProjectImage } from '@/lib/api';
import { validateImageFile } from '@/utils/imageValidation';

interface ProjectFormModalProps {
  open: boolean;
  onClose: () => void;
  username: string;
  editingProject?: ProjectDTO | null;
}

export function ProjectFormModal({
  open,
  onClose,
  username,
  editingProject,
}: ProjectFormModalProps) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techStack, setTechStack] = useState<string[]>([]);
  const [techInput, setTechInput] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingProject) {
      setTitle(editingProject.title);
      setDescription(editingProject.description);
      setTechStack(editingProject.techStack);
      setLiveUrl(editingProject.liveUrl ?? '');
      setRepoUrl(editingProject.repoUrl ?? '');
      setImageUrl(editingProject.imageUrl ?? '');
    } else {
      setTitle('');
      setDescription('');
      setTechStack([]);
      setLiveUrl('');
      setRepoUrl('');
      setImageUrl('');
    }
    setTechInput('');
    setUploadError(null);
  }, [open, editingProject]);

  const uploadMutation = useMutation({
    mutationFn: uploadProjectImage,
    onSuccess: (res) => {
      setImageUrl(res.imageUrl);
      setUploadError(null);
    },
    onError: (err) => {
      setUploadError(err instanceof Error ? err.message : 'Image upload failed');
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        title,
        description,
        techStack,
        liveUrl: liveUrl || null,
        repoUrl: repoUrl || null,
        imageUrl: imageUrl || null,
      };
      if (editingProject) {
        return updateProject(editingProject.id, payload);
      }
      return createProject(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
  queryKey: ['profile', username.toLowerCase()],
});
      onClose();
    },
  });

  const addTech = () => {
    const trimmed = techInput.trim();
    if (!trimmed) return;
    if (techStack.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      setTechInput('');
      return;
    }
    if (techStack.length >= 12) return;
    setTechStack((prev) => [...prev, trimmed]);
    setTechInput('');
  };

  const handleTechKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTech();
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      setUploadError(err);
      return;
    }
    setUploadError(null);
    uploadMutation.mutate(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (techStack.length === 0) return;
    saveMutation.mutate();
  };

  const formError =
    saveMutation.error instanceof Error ? saveMutation.error.message : uploadError;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingProject ? 'Edit Project' : 'Add Project to Showcase'}
      subtitle="Highlight what you built, the stack you used, and links to code or live demo"
    >
      {formError && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Project Title"
          required
          placeholder="PulseMetrics — Real-Time API Observatory"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Description
          </label>
          <textarea
            required
            rows={3}
            minLength={10}
            maxLength={1500}
            placeholder="Describe the problem you solved, architecture, and impact..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-zinc-950/80 dark:text-zinc-100"
          />
        </div>

        {/* Tech Stack Tags */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Tech Stack ({techStack.length}/12)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add technology (e.g. React, PostgreSQL) & press Enter"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              onKeyDown={handleTechKeyDown}
              className="h-10 flex-1 rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-zinc-950/80 dark:text-zinc-100"
            />
            <Button type="button" variant="secondary" onClick={addTech}>
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
          {techStack.length === 0 ? (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              Add at least one technology tag.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {techStack.map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-700 dark:text-cyan-300"
                >
                  {tech}
                  <button
                    type="button"
                    onClick={() => setTechStack((prev) => prev.filter((t) => t !== tech))}
                    className="rounded hover:text-rose-500"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Live Demo URL"
            type="url"
            placeholder="https://myproject.vercel.app"
            value={liveUrl}
            onChange={(e) => setLiveUrl(e.target.value)}
          />
          <Input
            label="GitHub Repo URL"
            type="url"
            placeholder="https://github.com/user/repo"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
          />
        </div>

        {/* Cover Image Upload */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Cover Image (optional, max 2MB)
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFileChange}
          />
          {imageUrl ? (
            <div className="relative overflow-hidden rounded-xl border border-zinc-200 dark:border-white/10">
              <img src={imageUrl} alt="Project cover" className="h-36 w-full object-cover" />
              <button
                type="button"
                onClick={() => setImageUrl('')}
                className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg bg-zinc-950/75 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadMutation.isPending}
              className="flex h-24 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-300 text-xs font-medium text-zinc-500 transition hover:border-indigo-500 hover:text-indigo-500 dark:border-white/15 dark:text-zinc-400"
            >
              {uploadMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading optimized image to Cloudinary...
                </>
              ) : (
                <>
                  <ImagePlus className="h-4 w-4" />
                  Click to upload project screenshot (JPEG/PNG/WebP, max 2MB)
                </>
              )}
            </button>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-white/10">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={saveMutation.isPending || uploadMutation.isPending || techStack.length === 0}
          >
            {saveMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : editingProject ? (
              'Update Project'
            ) : (
              'Publish Project'
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
