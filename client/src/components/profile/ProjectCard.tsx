import type { ProjectDTO } from '@devconnect/shared';
import { ExternalLink, FolderGit2, Pencil, Trash2 } from 'lucide-react';

interface ProjectCardProps {
  project: ProjectDTO;
  isOwner: boolean;
  onEdit: (project: ProjectDTO) => void;
  onDelete: (project: ProjectDTO) => void;
}

export function ProjectCard({ project, isOwner, onEdit, onDelete }: ProjectCardProps) {
  return (
    <article className="glass-card group flex flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:border-indigo-500/40 dark:hover:border-indigo-400/40">
      {project.imageUrl ? (
        <div className="h-40 w-full overflow-hidden border-b border-zinc-200/70 dark:border-white/10">
          <img
            src={project.imageUrl}
            alt={project.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        </div>
      ) : (
        <div className="bg-grid-pattern flex h-24 items-center justify-between border-b border-zinc-200/70 bg-gradient-to-br from-indigo-500/10 via-cyan-500/5 to-transparent px-5 dark:border-white/10">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
            <FolderGit2 className="h-5 w-5" />
          </div>
          <span className="font-mono text-[11px] text-zinc-400">
            {new Date(project.createdAt).toLocaleDateString()}
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-white">
            {project.title}
          </h3>
          {isOwner && (
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(project)}
                title="Edit project"
                aria-label={`Edit ${project.title}`}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(project)}
                title="Delete project"
                aria-label={`Delete ${project.title}`}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-500"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {project.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.techStack.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300"
            >
              {tech}
            </span>
          ))}
        </div>

        {(project.liveUrl || project.repoUrl) && (
          <div className="mt-4 flex items-center gap-4 border-t border-zinc-200/70 pt-3.5 text-xs font-medium dark:border-white/10">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Live Demo
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
              >
                <FolderGit2 className="h-3.5 w-3.5" />
                Source Code
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
