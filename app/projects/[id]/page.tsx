'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { NavBar } from '@/components/NavBar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getCurrentUser, User } from '@/lib/auth';
import { supabase } from '@/lib/supabase/client';
import { Database, DocStatus, DocType } from '@/lib/supabase/types';
import { Plus, FileText, ArrowLeft, Edit, Search, List } from 'lucide-react';
import { format } from 'date-fns';

type Project = Database['public']['Tables']['projects']['Row'];
type Doc = Database['public']['Tables']['docs']['Row'];

export default function ProjectDetailPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;

  const [user, setUser] = useState<User | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [filteredDocs, setFilteredDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterType, setFilterType] = useState<string>('ALL');

  useEffect(() => {
    async function loadData() {
      const currentUser = await getCurrentUser();

      if (!currentUser) {
        router.push('/login');
        return;
      }

      setUser(currentUser);

      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .maybeSingle();

      if (projectError || !projectData) {
        router.push('/projects');
        return;
      }

      setProject(projectData);

      const { data: docsData } = await supabase
        .from('docs')
        .select('*')
        .eq('project_id', projectId)
        .order('updated_at', { ascending: false });

      if (docsData) {
        setDocs(docsData);
        setFilteredDocs(docsData);
      }

      setLoading(false);
    }

    loadData();
  }, [router, projectId]);

  useEffect(() => {
    let filtered = docs;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (doc) =>
          doc.title.toLowerCase().includes(query) ||
          doc.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    }

    if (filterStatus !== 'ALL') {
      filtered = filtered.filter((doc) => doc.status === filterStatus);
    }

    if (filterType !== 'ALL') {
      filtered = filtered.filter((doc) => doc.type === filterType);
    }

    setFilteredDocs(filtered);
  }, [searchQuery, filterStatus, filterType, docs]);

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

  function getProjectStatusColor(status: string) {
    switch (status) {
      case 'PLANNING':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ACTIVE':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'PAUSED':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'DONE':
        return 'bg-slate-100 text-slate-800 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  }

  if (loading || !user || !project) {
    return null;
  }

  const statusCounts = {
    IDEA: docs.filter((d) => d.status === 'IDEA').length,
    IN_PROGRESS: docs.filter((d) => d.status === 'IN_PROGRESS').length,
    DONE: docs.filter((d) => d.status === 'DONE').length,
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-slate-50">
        <NavBar user={user} />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link href="/projects">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Projects
            </Button>
          </Link>

          <div className="mb-8">
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <h1 className="text-3xl font-bold text-slate-900">{project.name}</h1>
                  <Badge variant="outline" className={getProjectStatusColor(project.status)}>
                    {project.status}
                  </Badge>
                  <span className="text-sm text-slate-500 font-mono">{project.code}</span>
                </div>
                <p className="text-slate-600">{project.description || 'No description'}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => router.push(`/projects/${projectId}/backlog`)}>
                  <List className="h-4 w-4 mr-2" />
                  Backlog
                </Button>
                <Button onClick={() => router.push(`/projects/${projectId}/edit`)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Project
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-slate-600">Ideas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{statusCounts.IDEA}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-slate-600">In Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{statusCounts.IN_PROGRESS}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-slate-600">Done</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{statusCounts.DONE}</div>
                </CardContent>
              </Card>
            </div>
          </div>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Documentation</CardTitle>
                <Button onClick={() => router.push(`/docs/new?projectId=${projectId}`)}>
                  <Plus className="h-4 w-4 mr-2" />
                  New Doc
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Search by title or tags..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Status</SelectItem>
                    <SelectItem value="IDEA">Idea</SelectItem>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="DONE">Done</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Types</SelectItem>
                    <SelectItem value="SPEC">Spec</SelectItem>
                    <SelectItem value="ROADMAP">Roadmap</SelectItem>
                    <SelectItem value="NOTE">Note</SelectItem>
                    <SelectItem value="RETRO">Retro</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {filteredDocs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <FileText className="h-16 w-16 text-slate-300 mb-4" />
                  <h3 className="text-lg font-medium text-slate-900 mb-2">
                    {docs.length === 0 ? 'No documentation yet' : 'No matching documents'}
                  </h3>
                  <p className="text-slate-600 mb-4">
                    {docs.length === 0
                      ? 'Get started by creating your first document'
                      : 'Try adjusting your search or filters'}
                  </p>
                  {docs.length === 0 && (
                    <Button onClick={() => router.push(`/docs/new?projectId=${projectId}`)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Document
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredDocs.map((doc) => (
                    <Link key={doc.id} href={`/docs/${doc.id}`}>
                      <div className="border rounded-lg p-4 hover:bg-slate-50 transition-colors cursor-pointer">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-medium text-slate-900">{doc.title}</h3>
                          <div className="flex space-x-2">
                            <Badge variant="outline" className="text-xs">
                              {doc.type}
                            </Badge>
                            <Badge variant="outline" className={`text-xs ${getStatusColor(doc.status)}`}>
                              {doc.status.replace('_', ' ')}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <div className="flex flex-wrap gap-2">
                            {doc.tags.map((tag) => (
                              <span
                                key={tag}
                                className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <span className="text-xs text-slate-500">
                            {format(new Date(doc.updated_at), 'MMM d, yyyy')}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </AuthGuard>
  );
}
