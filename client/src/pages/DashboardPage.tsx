import { Download, Plus, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LeadFiltersBar } from '../components/leads/LeadFilters';
import { LeadForm } from '../components/leads/LeadForm';
import { LeadTable } from '../components/leads/LeadTable';
import { Pagination } from '../components/leads/Pagination';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { Spinner } from '../components/ui/Spinner';
import { useDebounce } from '../hooks/useDebounce';
import { getErrorMessage } from '../services/api';
import { leadService } from '../services/leadService';
import type { Lead, LeadFilters, LeadFormData, PaginationMeta } from '../types';

export function DashboardPage() {
  const { isAdmin } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [filters, setFilters] = useState<LeadFilters>({ sort: 'latest', page: 1 });
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 400);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);

  const fetchLeads = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await leadService.getLeads({
        ...filters,
        search: debouncedSearch || undefined,
      });
      setLeads(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [filters, debouncedSearch]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleCreate = () => {
    setEditingLead(null);
    setModalOpen(true);
  };

  const handleEdit = (lead: Lead) => {
    setEditingLead(lead);
    setModalOpen(true);
  };

  const handleSubmit = async (data: LeadFormData) => {
    setIsSubmitting(true);
    try {
      if (editingLead) {
        await leadService.updateLead(editingLead._id, data);
      } else {
        await leadService.createLead(data);
      }
      setModalOpen(false);
      setEditingLead(null);
      await fetchLeads();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await leadService.deleteLead(deleteTarget._id);
      setDeleteTarget(null);
      await fetchLeads();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const blob = await leadService.exportCsv({
        ...filters,
        search: debouncedSearch || undefined,
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `leads-export-${Date.now()}.csv`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(getErrorMessage(err, 'Export failed'));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Leads Dashboard</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">
            Manage and track your sales leads
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={handleExport} isLoading={isExporting}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button onClick={handleCreate}>
            <Plus className="h-4 w-4" />
            Add Lead
          </Button>
        </div>
      </div>

      {isAdmin && (
        <Card className="!p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-brand-100 p-2 dark:bg-brand-900/40">
              <Users className="h-5 w-5 text-brand-600 dark:text-brand-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Admin access</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                You can create, edit, delete leads and export data
              </p>
            </div>
          </div>
        </Card>
      )}

      <Card title="Filters">
        <LeadFiltersBar
          filters={filters}
          onChange={setFilters}
          searchValue={searchInput}
          onSearchChange={setSearchInput}
        />
      </Card>

      {error && <Alert message={error} />}

      <Card>
        {isLoading ? (
          <Spinner label="Loading leads..." />
        ) : leads.length === 0 ? (
          <EmptyState
            title="No leads found"
            description="Try adjusting your filters or create a new lead."
            action={
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4" />
                Add Lead
              </Button>
            }
          />
        ) : (
          <>
            <LeadTable
              leads={leads}
              canDelete={isAdmin}
              onEdit={handleEdit}
              onDelete={setDeleteTarget}
            />
            {pagination && (
              <Pagination
                pagination={pagination}
                onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
              />
            )}
          </>
        )}
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingLead(null);
        }}
        title={editingLead ? 'Edit Lead' : 'Create Lead'}
      >
        <LeadForm
          defaultValues={editingLead || undefined}
          onSubmit={handleSubmit}
          onCancel={() => {
            setModalOpen(false);
            setEditingLead(null);
          }}
          isSubmitting={isSubmitting}
        />
      </Modal>

      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Lead"
        size="sm"
      >
        <p className="mb-6 text-sm text-slate-600 dark:text-slate-300">
          Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This action cannot
          be undone.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
