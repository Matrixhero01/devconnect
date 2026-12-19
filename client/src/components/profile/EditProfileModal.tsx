import type { DeveloperProfileDTO } from '@devconnect/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Loader2, Plus, X } from 'lucide-react';
import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { AUTH_QUERY_KEY } from '@/context/AuthContext';
import { updateMyProfile } from '@/lib/api';

interface EditProfileModalProps {
  open: boolean;
  onClose: () => void;
  profile: DeveloperProfileDTO;
}

export function EditProfileModal({ open, onClose, profile }: EditProfileModalProps) {
  const queryClient = useQueryClient();

  const [name, setName] = useState(profile.name);
  const [headline, setHeadline] = useState(profile.headline ?? '');
  const [bio, setBio] = useState(profile.bio ?? '');
  const [location, setLocation] = useState(profile.location ?? '');
  const [githubUrl, setGithubUrl] = useState(profile.githubUrl ?? '');
  const [websiteUrl, setWebsiteUrl] = useState(profile.websiteUrl ?? '');
  const [skills, setSkills] = useState<string[]>(profile.skills.map((s) => s.name));
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    if (open) {
      setName(profile.name);
      setHeadline(profile.headline ?? '');
      setBio(profile.bio ?? '');
      setLocation(profile.location ?? '');
      setGithubUrl(profile.githubUrl ?? '');
      setWebsiteUrl(profile.websiteUrl ?? '');
      setSkills(profile.skills.map((s) => s.name));
      setSkillInput('');
    }
  }, [open, profile]);

  const mutation = useMutation({
    mutationFn: updateMyProfile,
    onSuccess: (updated) => {
      queryClient.setQueryData(
  ['profile', profile.username.toLowerCase()],
  updated
);
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      onClose();
    },
  });

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSkillInput('');
      return;
    }
    if (skills.length >= 20) return;
    setSkills((prev) => [...prev, trimmed]);
    setSkillInput('');
  };

  const handleSkillKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkill();
    }
  };

  const removeSkill = (target: string) => {
    setSkills((prev) => prev.filter((s) => s !== target));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      name,
      headline: headline || null,
      bio: bio || null,
      location: location || null,
      githubUrl: githubUrl || null,
      websiteUrl: websiteUrl || null,
      skills,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit Developer Profile"
      subtitle="Update your bio, links, and skills — existing endorsements are preserved"
    >
      {mutation.error instanceof Error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{mutation.error.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Location"
            placeholder="Bengaluru, IN"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        <Input
          label="Headline"
          placeholder="Full Stack Engineer • TypeScript & React"
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
        />

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Bio
          </label>
          <textarea
            rows={3}
            maxLength={600}
            placeholder="Tell other developers what you build and write about..."
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-zinc-950/80 dark:text-zinc-100"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="GitHub URL"
            type="url"
            placeholder="https://github.com/username"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
          />
          <Input
            label="Website / Portfolio URL"
            type="url"
            placeholder="https://yoursite.dev"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
          />
        </div>

        {/* Skills Tag Input */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Skills ({skills.length}/20)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Type a skill (e.g. TypeScript) and press Enter"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleSkillKeyDown}
              className="h-10 flex-1 rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-zinc-950/80 dark:text-zinc-100"
            />
            <Button type="button" variant="secondary" onClick={addSkill}>
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="rounded hover:text-rose-500"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-white/10">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
