'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { supabase } from '@/lib/supabase/client';
import { getCurrentUser } from '@/lib/auth';
import { ArrowLeft, Trash2 } from 'lucide-react';

type Phase = {
  id: string;
  name: string;
  order: number;
};

type BacklogItem = {
  id: string;
  phase_id: string;
  item_number: number;
  process_name: string;
  old_app_status: boolean;
  new_app_status: string;
  status: string;
  notes: string;
  priority: string;
};

export default function EditBacklogItemPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const itemId = params.itemId as string;

  const [phases, setPhases] = useState<Phase[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState<BacklogItem | null>(null);

  useEffect(() => {
    loadData();
  }, [projectId, itemId]);

  async function loadData() {
    const user = await getCurrentUser();
    if (!user) {
      router.push('/login');
      return;
    }

    const { data: phasesData } = await supabase
      .from('phases')
      .select('*')
      .eq('project_id', projectId)
      .order('order');

    if (phasesData) {
      setPhases(phasesData);
    }

    const { data: itemData } = await supabase
      .from('backlog_items')
      .select('*')
      .eq('id', itemId)
      .eq('project_id', projectId)
      .single();

    if (itemData) {
      setFormData(itemData);
    } else {
      router.push(`/projects/${projectId}/backlog`);
    }

    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData) return;

    setSaving(true);
    setError('');

    const { error: updateError } = await supabase
      .from('backlog_items')
      .update({
        phase_id: formData.phase_id,
        item_number: formData.item_number,
        process_name: formData.process_name,
        old_app_status: formData.old_app_status,
        new_app_status: formData.new_app_status,
        status: formData.status,
        notes: formData.notes,
        priority: formData.priority,
        updated_at: new Date().toISOString(),
      })
      .eq('id', itemId);

    if (updateError) {
      setError(updateError.message);
      setSaving(false);
      return;
    }

    router.push(`/projects/${projectId}/backlog`);
  }

  async function handleDelete() {
    setDeleting(true);

    const { error: deleteError } = await supabase
      .from('backlog_items')
      .delete()
      .eq('id', itemId);

    if (deleteError) {
      setError(deleteError.message);
      setDeleting(false);
      return;
    }

    router.push(`/projects/${projectId}/backlog`);
  }

  if (loading || !formData) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
          <div className="max-w-3xl mx-auto">
            <p>Loading...</p>
          </div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <Link href={`/projects/${projectId}/backlog`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Backlog
              </Button>
            </Link>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Edit Backlog Item</CardTitle>
                  <CardDescription>Update task details and status</CardDescription>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" disabled={deleting}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Backlog Item</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this backlog item? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-600">
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="phase">Phase *</Label>
                  <Select
                    value={formData.phase_id}
                    onValueChange={(value) => setFormData({ ...formData, phase_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a phase" />
                    </SelectTrigger>
                    <SelectContent>
                      {phases.map((phase) => (
                        <SelectItem key={phase.id} value={phase.id}>
                          {phase.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="item_number">Item Number</Label>
                    <Input
                      id="item_number"
                      type="number"
                      value={formData.item_number}
                      onChange={(e) => setFormData({ ...formData, item_number: parseInt(e.target.value) || 0 })}
                      placeholder="e.g., 1"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="priority">Priority</Label>
                    <Select
                      value={formData.priority}
                      onValueChange={(value) => setFormData({ ...formData, priority: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="HIGH">High</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="LOW">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="process_name">Process Name *</Label>
                  <Input
                    id="process_name"
                    value={formData.process_name}
                    onChange={(e) => setFormData({ ...formData, process_name: e.target.value })}
                    placeholder="e.g., Connect to Database"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="new_app_status">New App Status</Label>
                    <Select
                      value={formData.new_app_status}
                      onValueChange={(value) => setFormData({ ...formData, new_app_status: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DONE">Done</SelectItem>
                        <SelectItem value="PARTIAL">Partial</SelectItem>
                        <SelectItem value="ON_CHECK">On Check</SelectItem>
                        <SelectItem value="MISSING">Missing</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) => setFormData({ ...formData, status: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DONE">Done</SelectItem>
                        <SelectItem value="PARTIAL">Partial</SelectItem>
                        <SelectItem value="ON_CHECK">On Check</SelectItem>
                        <SelectItem value="MISSING">Missing</SelectItem>
                        <SelectItem value="SKIPPED">Skipped</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="old_app_status">
                    <input
                      type="checkbox"
                      id="old_app_status"
                      checked={formData.old_app_status}
                      onChange={(e) => setFormData({ ...formData, old_app_status: e.target.checked })}
                      className="mr-2"
                    />
                    Existed in Old App
                  </Label>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Additional notes or implementation details..."
                    rows={4}
                  />
                </div>

                <div className="flex gap-3">
                  <Button type="submit" disabled={saving} className="flex-1">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push(`/projects/${projectId}/backlog`)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthGuard>
  );
}
