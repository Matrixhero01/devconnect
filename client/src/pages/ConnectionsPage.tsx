import type { ConnectionDTO } from '@devconnect/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Clock, MapPin, Trash2, UserCheck, UserPlus, Users, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import {
  fetchConnectionsOverview,
  removeConnection,
  respondToConnection,
} from '@/lib/api';

type ConnectionsTab = 'accepted' | 'incoming' | 'outgoing';

export function ConnectionsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<ConnectionsTab>('accepted');

  const { data, isLoading } = useQuery({
    queryKey: ['connections'],
    queryFn: fetchConnectionsOverview,
  });

  const respondMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'accept' | 'reject' }) =>
      respondToConnection(id, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections'] });
      queryClient.invalidateQueries({ queryKey: ['developers'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: removeConnection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections'] });
      queryClient.invalidateQueries({ queryKey: ['developers'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const accepted = data?.accepted ?? [];
  const incoming = data?.incoming ?? [];
  const outgoing = data?.outgoing ?? [];

  const activeList: ConnectionDTO[] =
    tab === 'accepted' ? accepted : tab === 'incoming' ? incoming : outgoing;

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-500">
            Developer Network
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Your Connections
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Accept incoming requests, endorse connected peers&apos; skills, and manage your circle.
          </p>
        </div>

        <Link to="/discover">
          <Button size="sm">
            <UserPlus className="h-4 w-4" />
            Find Developers
          </Button>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('accepted')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            tab === 'accepted'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300'
          }`}
        >
          <UserCheck className="h-4 w-4" />
          Connected ({accepted.length})
        </button>

        <button
          type="button"
          onClick={() => setTab('incoming')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            tab === 'incoming'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300'
          }`}
        >
          <Users className="h-4 w-4" />
          Incoming Requests ({incoming.length})
        </button>

        <button
          type="button"
          onClick={() => setTab('outgoing')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            tab === 'outgoing'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300'
          }`}
        >
          <Clock className="h-4 w-4" />
          Sent ({outgoing.length})
        </button>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="glass-card h-24 animate-pulse p-5" />
          ))}
        </div>
      ) : activeList.length === 0 ? (
        <div className="glass-card p-10 text-center">
          <Users className="mx-auto h-10 w-10 text-zinc-400" />
          <h2 className="mt-3 text-base font-semibold text-zinc-900 dark:text-white">
            {tab === 'accepted'
              ? 'No connections yet'
              : tab === 'incoming'
                ? 'No pending incoming requests'
                : 'No pending sent requests'}
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Browse the developer directory to discover engineers to connect with.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {activeList.map((conn) => {
            const initials = conn.peer.name
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();

            return (
              <div
                key={conn.id}
                className="glass-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <Link to={`/u/${conn.peer.username}`} className="flex items-center gap-4">
                  {conn.peer.avatarUrl ? (
                    <img
                      src={conn.peer.avatarUrl}
                      alt={conn.peer.name}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-sm font-bold text-white">
                      {initials}
                    </div>
                  )}
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 hover:text-indigo-500 dark:text-white">
                      {conn.peer.name}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      @{conn.peer.username}
                      {conn.peer.headline ? ` • ${conn.peer.headline}` : ''}
                    </p>
                    {conn.peer.location && (
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-zinc-400">
                        <MapPin className="h-3 w-3" />
                        {conn.peer.location}
                      </p>
                    )}
                  </div>
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                  {tab === 'incoming' && (
                    <>
                      <Button
                        size="sm"
                        disabled={respondMutation.isPending}
                        onClick={() => respondMutation.mutate({ id: conn.id, action: 'accept' })}
                      >
                        <Check className="h-4 w-4" />
                        Accept
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={respondMutation.isPending}
                        onClick={() => respondMutation.mutate({ id: conn.id, action: 'reject' })}
                      >
                        <X className="h-4 w-4" />
                        Decline
                      </Button>
                    </>
                  )}

                  {tab === 'outgoing' && (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={removeMutation.isPending}
                      onClick={() => removeMutation.mutate(conn.id)}
                    >
                      <X className="h-4 w-4" />
                      Cancel Request
                    </Button>
                  )}

                  {tab === 'accepted' && (
                    <>
                      <Link to={`/u/${conn.peer.username}`}>
                        <Button variant="secondary" size="sm">
                          View &amp; Endorse
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-500 hover:bg-rose-500/10"
                        disabled={removeMutation.isPending}
                        onClick={() => removeMutation.mutate(conn.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </Button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
