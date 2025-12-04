'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/lib/supabase/client';
import { getCurrentUser } from '@/lib/auth';
import { ArrowLeft, Download } from 'lucide-react';

export default function SeedBacklogPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function seedBacklog() {
    setLoading(true);
    setError('');

    const user = await getCurrentUser();
    if (!user) {
      router.push('/login');
      return;
    }

    try {
      const phasesData = [
        { name: 'Phase 1: Preparation', order: 1, description: 'Initial setup and database connection' },
        { name: 'Phase 2: File Processing', order: 2, description: 'Processing DT3 files and CSV discovery' },
        { name: 'Phase 3: Table Backup', order: 3, description: 'Backup and transfer operations' },
        { name: 'Phase 4: Barang Transfer (CSV Files)', order: 4, description: 'CSV file transfers and processing' },
        { name: 'Phase 5: MPK, BCN & Prodmast, NHB', order: 5, description: 'MPK, BCN, and product master processing' },
        { name: 'Phase 6: Additional Transfers', order: 6, description: 'Additional transfer operations' },
        { name: 'Phase 7: PTAG Generation', order: 7, description: 'Price tag generation and processing' },
        { name: 'Phase 8: Backup & Export', order: 8, description: 'Final backup and API upload' },
      ];

      const backlogItemsData = [
        { phase: 1, items: [
          { num: 1, name: 'Connect to Database', oldApp: true, newApp: 'DONE', status: 'DONE', notes: 'ConnectionFactory' },
          { num: 2, name: 'Get Initial Date', oldApp: true, newApp: 'DONE', status: 'DONE', notes: 'DatabaseUtilityService.GetTglInitial' },
          { num: 3, name: 'Check CID', oldApp: true, newApp: 'DONE', status: 'DONE', notes: 'DatabaseUtilityService.IsTokoCID' },
          { num: 4, name: 'Check MainPassDT3', oldApp: true, newApp: 'DONE', status: 'DONE', notes: 'VirBacaProdService' },
          { num: 5, name: 'Get Lokasi Cabang', oldApp: true, newApp: 'PARTIAL', status: 'PARTIAL', notes: 'Need implementation(PERLU DIPASTIKAN)' },
        ]},
        { phase: 2, items: [
          { num: 6, name: 'Unzip DT3 Files', oldApp: true, newApp: 'DONE', status: 'DONE', notes: 'UnzipService + PasswordProtectedUnzipService' },
          { num: 7, name: 'Check DT3 Files Exist', oldApp: true, newApp: 'ON_CHECK', status: 'ON_CHECK', notes: 'ProcessingDirectoryService' },
          { num: 8, name: 'Discover CSV Files', oldApp: true, newApp: 'DONE', status: 'DONE', notes: 'FileService.DiscoverFiles' },
          { num: 9, name: 'Process DT3 Content', oldApp: true, newApp: 'DONE', status: 'DONE', notes: 'DT3ProcessorService' },
        ]},
        { phase: 3, items: [
          { num: 10, name: 'Transfer_Backup_Prodmast_rak_mp', oldApp: true, newApp: 'DONE', status: 'DONE', notes: 'TableBackupService (basic)' },
          { num: 11, name: 'TransferUpdateProdmastFileMU', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'MU file processing(SKIP)' },
          { num: 12, name: 'TransferBackupKondisiAwal', oldApp: true, newApp: 'DONE', status: 'DONE', notes: 'TableBackupService' },
          { num: 13, name: 'TransferPemutihanProdmast', oldApp: true, newApp: 'MISSING', status: 'SKIPPED', notes: 'Pemutihan (whitening) logic(SKIP, UDAH TIDAK DIPASANG)' },
        ]},
        { phase: 4, items: [
          { num: 14, name: 'Cek_Prodmast_Besok', oldApp: true, newApp: 'DONE', status: 'DONE', notes: 'Check tomorrow\'s data' },
          { num: 15, name: 'TransferFFA', oldApp: true, newApp: 'DONE', status: 'DONE', notes: 'FFA file' },
          { num: 16, name: 'TransferPDE', oldApp: true, newApp: 'MISSING', status: 'SKIPPED', notes: 'PDE file (SKIP)' },
          { num: 17, name: 'TransferPBE', oldApp: true, newApp: 'DONE', status: 'DONE', notes: 'BarangTransferService.ProcessPBEAsync' },
          { num: 18, name: 'TransferPFE', oldApp: true, newApp: 'DONE', status: 'DONE', notes: 'BarangTransferService.ProcessPFEAsync' },
          { num: 19, name: 'Transfer_FCB_FNS (FCB)', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'FCB file' },
          { num: 20, name: 'Transfer_FCB_FNS (FNS)', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'FNS file' },
          { num: 21, name: 'TransferGabunganNew', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Combined transfer new' },
          { num: 22, name: 'TransferGabungan', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Combined transfer' },
          { num: 23, name: 'TransferPFE_Besok', oldApp: true, newApp: 'MISSING', status: 'SKIPPED', notes: 'Tomorrow\'s PFE (SKIP)' },
          { num: 24, name: 'TRANSFER_BARCODE_NEW', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Barcode new' },
          { num: 25, name: 'TransferPBEChanged (ECO)', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'PBE ECO' },
        ]},
        { phase: 5, items: [
          { num: 26, name: 'TransferFileMPK', oldApp: true, newApp: 'MISSING', status: 'SKIPPED', notes: 'MPK file processing (SKIP)' },
          { num: 27, name: 'TransferFileBCN', oldApp: true, newApp: 'DONE', status: 'DONE', notes: 'BCNProcessorService' },
          { num: 28, name: 'UpdateFLAGPROD', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Flag product updates' },
          { num: 29, name: 'TransferPromosi (MPX)', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Promotion transfers' },
          { num: 30, name: 'TransferMPX', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'MPX file' },
          { num: 30, name: 'TransferNHB', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'NHB file' },
        ]},
        { phase: 6, items: [
          { num: 31, name: 'TransferBatasRetur', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Return limits' },
          { num: 32, name: 'TransferPromoMatriks', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Promotion matrix' },
          { num: 33, name: 'Isi_High_Impact', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'High impact items' },
          { num: 34, name: 'Transfer_Del_Rak', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Delete rak' },
          { num: 35, name: 'TransferRak (MPN, MPL)', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Shelf transfers' },
          { num: 36, name: 'TransferRakECO', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'ECO shelf' },
          { num: 37, name: 'TransferFilePMP', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Shadow shelf' },
          { num: 38, name: 'InsertDataRakBayanganKeRakDanProdmastV2', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Shadow → real shelf' },
          { num: 39, name: 'TransferItemTidakJual', oldApp: true, newApp: 'MISSING', status: 'SKIPPED', notes: 'Non-selling items (SKIP)' },
          { num: 40, name: 'Transfer_Plastik', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Plastic bags (yang csv ada)' },
        ]},
        { phase: 7, items: [
          { num: 42, name: 'ProsesPromosi', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Process promotions for PTAG' },
          { num: 43, name: 'UpdatePersenPtag', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Update percentages' },
          { num: 44, name: 'CetakHrg', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'PRCTAG & PTAG' },
          { num: 45, name: 'ProsesHarga', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Process prices' },
          { num: 46, name: 'TransferNHB', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'NHB transfer' },
          { num: 47, name: 'UpdateFLAGPROD_BPED', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'BPED flag update' },
          { num: 48, name: 'GeneratePosisiPTAG', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'PTAG position generation' },
          { num: 49, name: 'FilterPTAG', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Final PTAG filtering' },
          { num: 50, name: 'UpdateConstTMT', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Update const TMT' },
          { num: 51, name: 'InsertPtagHarga', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Insert PTAG price' },
        ]},
        { phase: 8, items: [
          { num: 52, name: 'ConvertAndBackup (JSON)', oldApp: true, newApp: 'PARTIAL', status: 'PARTIAL', notes: 'BackupService (basic)' },
          { num: 53, name: 'API Upload', oldApp: true, newApp: 'MISSING', status: 'MISSING', notes: 'Upload to API' },
        ]},
      ];

      for (const phaseData of phasesData) {
        const { data: phase } = await supabase
          .from('phases')
          .insert({
            project_id: projectId,
            name: phaseData.name,
            order: phaseData.order,
            description: phaseData.description,
          })
          .select()
          .single();

        if (phase) {
          const phaseItems = backlogItemsData.find(p => p.phase === phaseData.order);
          if (phaseItems) {
            const items = phaseItems.items.map(item => ({
              phase_id: phase.id,
              project_id: projectId,
              item_number: item.num,
              process_name: item.name,
              old_app_status: item.oldApp,
              new_app_status: item.newApp,
              status: item.status,
              notes: item.notes,
              priority: 'MEDIUM',
            }));

            await supabase.from('backlog_items').insert(items);
          }
        }
      }

      setSuccess(true);
      setTimeout(() => {
        router.push(`/projects/${projectId}/backlog`);
      }, 1500);
    } catch (err) {
      setError('Failed to seed backlog data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
        <div className="max-w-2xl mx-auto">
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
              <CardTitle>Load Product Backlog Data</CardTitle>
              <CardDescription>
                This will populate your project with the DEV V2 product backlog from the PDF, including all 8 phases and 53 tasks.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-600">
                  {error}
                </div>
              )}

              {success && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-md text-sm text-green-600">
                  Backlog data loaded successfully! Redirecting...
                </div>
              )}

              <div className="space-y-2 text-sm text-slate-600">
                <p>This will create:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>8 development phases</li>
                  <li>53 backlog items with status tracking</li>
                  <li>Progress metrics for each phase</li>
                </ul>
              </div>

              <Button
                onClick={seedBacklog}
                disabled={loading || success}
                className="w-full"
              >
                <Download className="h-4 w-4 mr-2" />
                {loading ? 'Loading Data...' : success ? 'Data Loaded!' : 'Load Backlog Data'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthGuard>
  );
}
