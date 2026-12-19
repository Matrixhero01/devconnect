import '@testing-library/jest-dom/vitest';
import { MAX_IMAGE_UPLOAD_BYTES, type ProjectDTO } from '@devconnect/shared';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProjectCard } from '@/components/profile/ProjectCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { validateImageFile } from '@/utils/imageValidation';

describe('validateImageFile', () => {
  it('accepts PNG files under 2MB', () => {
    const file = new File([new Uint8Array(1024)], 'avatar.png', { type: 'image/png' });
    expect(validateImageFile(file)).toBeNull();
  });

  it('rejects files larger than 2MB', () => {
    const bigFile = new File(
      [new Uint8Array(MAX_IMAGE_UPLOAD_BYTES + 1)],
      'huge.png',
      { type: 'image/png' }
    );
    expect(validateImageFile(bigFile)).toBe('Image size must be 2MB or less.');
  });

  it('rejects non-image MIME types', () => {
    const textFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    expect(validateImageFile(textFile)).toBe(
      'Please choose a JPEG, PNG, WebP, or GIF image.'
    );
  });
});

describe('UI Components', () => {
  it('renders Button and handles click', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save Profile</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Save Profile' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders Badge text', () => {
    render(<Badge tone="cyan">Open to Collab</Badge>);
    expect(screen.getByText('Open to Collab')).toBeInTheDocument();
  });

  it('toggles password visibility in Input', () => {
    render(<Input label="Password" type="password" defaultValue="secret123" />);
    const input = screen.getByLabelText('Password') as HTMLInputElement;
    expect(input.type).toBe('password');

    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input.type).toBe('text');
  });

  it('shows owner edit/delete actions on ProjectCard only for owners', () => {
    const sampleProject: ProjectDTO = {
      id: 'proj_1',
      authorId: 'user_1',
      title: 'PulseMetrics',
      description: 'Real-time request tracing dashboard for Express APIs.',
      techStack: ['TypeScript', 'React'],
      liveUrl: 'https://demo.dev',
      repoUrl: 'https://github.com/demo/repo',
      imageUrl: null,
      createdAt: new Date().toISOString(),
    };

    const onEdit = vi.fn();
    const onDelete = vi.fn();

    const { rerender } = render(
      <ProjectCard
        project={sampleProject}
        isOwner={false}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
    expect(screen.queryByLabelText('Edit PulseMetrics')).not.toBeInTheDocument();

    rerender(
      <ProjectCard
        project={sampleProject}
        isOwner={true}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
    fireEvent.click(screen.getByLabelText('Edit PulseMetrics'));
    expect(onEdit).toHaveBeenCalledWith(sampleProject);
  });
});
