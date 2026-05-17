import { ArrowLeft, Pencil } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LeadForm } from '../components/leads/LeadForm';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { Spinner } from '../components/ui/Spinner';
import { getErrorMessage } from '../services/api';
import { leadService } from '../services/leadService';
import type { Lead, LeadFormData } from '../types';
import { SOURCE_COLORS, STATUS_COLORS } from '../utils/constants';

export function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [lead, setLead] = useState<Lead | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    leadService
      .getLead(id)
      .then(setLead)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleUpdate = async (data: LeadFormData) => {
    if (!id) return;
    setIsSubmitting(true);
    try {
      const updated = await leadService.updateLead(id, data);
      setLead(updated);
      setEditOpen(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <Spinner label="Loading lead details..." />;
  if (error && !lead) return <Alert message={error} />;
  if (!lead) return <Alert message="Lead not found" />;

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-500 hover:text-brand-600 dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to dashboard
      </Link>

      {error && <Alert message={error} />}

      <Card
        title={lead.name}
        action={
          <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
        }
      >
        <dl className="grid gap-6 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-slate-500 dark:text-slate-400">Email</dt>
            <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">{lead.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500 dark:text-slate-400">Status</dt>
            <dd className="mt-1">
              <Badge className={STATUS_COLORS[lead.status]}>{lead.status}</Badge>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500 dark:text-slate-400">Source</dt>
            <dd className="mt-1">
              <Badge className={SOURCE_COLORS[lead.source]}>{lead.source}</Badge>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500 dark:text-slate-400">Created At</dt>
            <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
              {new Date(lead.createdAt).toLocaleString('en-IN')}
            </dd>
          </div>
        </dl>
      </Card>

      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Lead">
        <LeadForm
          defaultValues={lead}
          onSubmit={handleUpdate}
          onCancel={() => setEditOpen(false)}
          isSubmitting={isSubmitting}
        />
      </Modal>
    </div>
  );
}
