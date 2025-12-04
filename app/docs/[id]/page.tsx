'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { NavBar } from '@/components/NavBar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import { getCurrentUser, User } from '@/lib/auth';
import { supabase } from '@/lib/supabase/client';
import { Database } from '@/lib/supabase/types';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

type Doc = Database['public']['Tables']['docs']['Row'];
type Project = Database['public']['Tables']['projects']['Row'];

export default function DocDetailPage() {
  const router = useRouter();
  const params = useParams();
  const docId = params.id as string;

  const [user, setUser] = useState<User | null>(null);
  const [doc, setDoc] = useState<Doc | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const currentUser = await getCurrentUser();

      if (!currentUser) {
        router.push('/login');
        return;
      }

      setUser(currentUser);

      const { data: docData, error: docError } = await supabase
        .from('docs')
        .select('*')
        .eq('id', docId)
        .maybeSingle();

      if (docError || !docData) {
        router.push('/projects');
        return;
      }

      setDoc(docData);

      const { data: projectData } = await supabase
        .from('projects')
        .select('*')
        .eq('id', docData.project_id)
        .maybeSingle();

      if (projectData) {
        setProject(projectData);
      }

      setLoading(false);
    }

    loadData();
  }, [router, docId]);

  async function handleDelete() {
    if (!doc) return;

    const currentUser = await getCurrentUser();
    if (!currentUser) {
      router.push('/login');
      return;
    }

    await supabase.from('docs').delete().eq('id', docId);

    router.push(`/projects/${doc.project_id}`);
  }

  function getStatusColor(status: string) {
    switch (status) {
      case 'IDEA':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'IN_PROGRESS':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'DONE':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  }

  if (loading || !user || !doc || !project) {
    return null;
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-slate-50">
        <NavBar user={user} />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link href={`/projects/${project.id}`}>
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to {project.name}
            </Button>
          </Link>

          <div className="bg-white rounded-lg shadow-sm border p-8">
            <div className="flex justify-between items-start mb-6">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-slate-900 mb-3">{doc.title}</h1>
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge variant="outline" className="text-sm">
                    {doc.type}
                  </Badge>
                  <Badge variant="outline" className={`text-sm ${getStatusColor(doc.status)}`}>
                    {doc.status.replace('_', ' ')}
                  </Badge>
                  {doc.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-sm">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <div className="text-sm text-slate-600 space-y-1">
                  <p>Created {format(new Date(doc.created_at), 'MMMM d, yyyy')}</p>
                  <p>Last updated {format(new Date(doc.updated_at), 'MMMM d, yyyy')}</p>
                </div>
              </div>
              <div className="flex space-x-2 ml-4">
                <Button onClick={() => router.push(`/docs/${docId}/edit`)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete this document. This action cannot be undone.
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
            </div>

            <div className="border-t pt-6">
              <div className="prose max-w-none">
                {doc.content ? (
                  <div className="whitespace-pre-wrap text-slate-700">{doc.content}</div>
                ) : (
                  <p className="text-slate-400 italic">No content yet</p>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
