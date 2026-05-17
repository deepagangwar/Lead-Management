interface LeadCsvRow {
  name: string;
  email: string;
  status: string;
  source: string;
  createdAt: Date;
}

export function leadsToCsv(leads: LeadCsvRow[]): string {
  const headers = ['Name', 'Email', 'Status', 'Source', 'Created At'];
  const rows = leads.map((lead) => [
    escapeCsv(lead.name),
    escapeCsv(lead.email),
    escapeCsv(lead.status),
    escapeCsv(lead.source),
    escapeCsv(new Date(lead.createdAt).toISOString()),
  ]);

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
}

function escapeCsv(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
