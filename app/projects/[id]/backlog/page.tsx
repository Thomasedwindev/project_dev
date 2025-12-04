'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/lib/supabase/client';
import { getCurrentUser } from '@/lib/auth';
import { ArrowLeft, CheckCircle2, AlertCircle, XCircle, Clock, Plus, Edit } from 'lucide-react';

type Phase = {
  id: string;
  name: string;
  order: number;
  description: string;
};

type BacklogItem = {
  id: string;
  item_number: number;
  process_name: string;
  old_app_status: boolean;
  new_app_status: string;
  status: string;
  notes: string;
  priority: string;
};

type PhaseWithItems = Phase & {
  items: BacklogItem[];
  total: number;
  done: number;
  partial: number;
  missing: number;
  percentage: number;
};

export default function ProjectBacklogPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<any>(null);
  const [phases, setPhases] = useState<PhaseWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [overallStats, setOverallStats] = useState({
    total: 0,
    done: 0,
    partial: 0,
    missing: 0,
    percentage: 0,
  });

  useEffect(() => {
    loadBacklog();
  }, [projectId]);

  async function loadBacklog() {
    const user = await getCurrentUser();
    if (!user) {
      router.push('/login');
      return;
    }

    const { data: projectData } = await supabase
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .single();

    if (projectData) {
      setProject(projectData);
    }

    const { data: phasesData } = await supabase
      .from('phases')
      .select('*')
      .eq('project_id', projectId)
      .order('order');

    if (phasesData) {
      const phasesWithItems = await Promise.all(
        phasesData.map(async (phase) => {
          const { data: items } = await supabase
            .from('backlog_items')
            .select('*')
            .eq('phase_id', phase.id)
            .order('item_number');

          const total = items?.length || 0;
          const done = items?.filter((i) => i.status === 'DONE').length || 0;
          const partial = items?.filter((i) => i.status === 'PARTIAL').length || 0;
          const missing = items?.filter((i) => i.status === 'MISSING' || i.status === 'ON_CHECK').length || 0;
          const percentage = total > 0 ? Math.round((done / total) * 100) : 0;

          return {
            ...phase,
            items: items || [],
            total,
            done,
            partial,
            missing,
            percentage,
          };
        })
      );

      setPhases(phasesWithItems);

      const totalItems = phasesWithItems.reduce((sum, p) => sum + p.total, 0);
      const totalDone = phasesWithItems.reduce((sum, p) => sum + p.done, 0);
      const totalPartial = phasesWithItems.reduce((sum, p) => sum + p.partial, 0);
      const totalMissing = phasesWithItems.reduce((sum, p) => sum + p.missing, 0);
      const overallPercentage = totalItems > 0 ? Math.round((totalDone / totalItems) * 100) : 0;

      setOverallStats({
        total: totalItems,
        done: totalDone,
        partial: totalPartial,
        missing: totalMissing,
        percentage: overallPercentage,
      });
    }

    setLoading(false);
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case 'DONE':
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'PARTIAL':
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case 'ON_CHECK':
        return <Clock className="h-4 w-4 text-blue-600" />;
      default:
        return <XCircle className="h-4 w-4 text-red-600" />;
    }
  }

  function getStatusBadge(status: string) {
    const variants: Record<string, string> = {
      DONE: 'bg-green-100 text-green-800',
      PARTIAL: 'bg-yellow-100 text-yellow-800',
      ON_CHECK: 'bg-blue-100 text-blue-800',
      MISSING: 'bg-red-100 text-red-800',
      SKIPPED: 'bg-gray-100 text-gray-800',
    };

    return (
      <Badge className={variants[status] || variants.MISSING}>
        {status}
      </Badge>
    );
  }

  if (loading) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
          <div className="max-w-7xl mx-auto">
            <p>Loading backlog...</p>
          </div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={`/projects/${projectId}`}>
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Project
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Product Backlog</h1>
                {project && (
                  <p className="text-slate-600 mt-1">{project.name}</p>
                )}
              </div>
            </div>
            <Button onClick={() => router.push(`/projects/${projectId}/backlog/new`)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Overall Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{overallStats.percentage}%</span>
                  <div className="flex gap-4 text-sm">
                    <span className="text-green-600">✓ {overallStats.done} Done</span>
                    <span className="text-yellow-600">⚠ {overallStats.partial} Partial</span>
                    <span className="text-red-600">✗ {overallStats.missing} Missing</span>
                    <span className="text-slate-600">Total: {overallStats.total}</span>
                  </div>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div
                    className="bg-blue-600 h-3 rounded-full transition-all"
                    style={{ width: `${overallStats.percentage}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            {phases.map((phase) => (
              <Card key={phase.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl">{phase.name}</CardTitle>
                      {phase.description && (
                        <p className="text-sm text-slate-600 mt-1">{phase.description}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-slate-900">{phase.percentage}%</div>
                      <div className="text-sm text-slate-600">
                        {phase.done}/{phase.total} Complete
                      </div>
                    </div>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 mt-3">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${phase.percentage}%` }}
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {phase.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 bg-white rounded-lg border hover:border-slate-300 transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          {getStatusIcon(item.status)}
                          <span className="font-mono text-sm text-slate-500">#{item.item_number}</span>
                          <span className="font-medium text-slate-900">{item.process_name}</span>
                          {item.old_app_status && (
                            <Badge variant="outline" className="text-xs">Old App</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          {item.notes && (
                            <span className="text-sm text-slate-600 max-w-md truncate">{item.notes}</span>
                          )}
                          {getStatusBadge(item.status)}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push(`/projects/${projectId}/backlog/${item.id}/edit`)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    {phase.items.length === 0 && (
                      <p className="text-center text-slate-500 py-8">No items in this phase yet</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {phases.length === 0 && (
            <Card>
              <CardContent className="py-12">
                <div className="text-center">
                  <p className="text-slate-600 mb-4">No backlog phases created yet</p>
                  <Button onClick={() => router.push(`/projects/${projectId}/backlog/seed`)}>
                    Load Sample Data
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
