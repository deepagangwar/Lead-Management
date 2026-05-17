import type { Response } from 'express';
import type { FilterQuery } from 'mongoose';
import { Lead, type ILead } from '../models/Lead';
import type { AuthenticatedRequest } from '../types';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { leadsToCsv } from '../utils/csvExport';
import { buildPaginationMeta } from '../utils/pagination';
import type { LeadIdParams, LeadQueryInput } from '../validators/lead.validator';

function buildLeadFilter(query: {
  status?: string;
  source?: string;
  search?: string;
}): FilterQuery<ILead> {
  const filter: FilterQuery<ILead> = {};

  if (query.status) filter.status = query.status;
  if (query.source) filter.source = query.source;

  if (query.search) {
    const regex = new RegExp(query.search, 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  return filter;
}

function getValidatedQuery(req: AuthenticatedRequest): LeadQueryInput {
  const query = req.validated?.query as LeadQueryInput | undefined;
  if (!query) {
    throw new ApiError(500, 'Validated query missing');
  }
  return query;
}

function getValidatedParams(req: AuthenticatedRequest): LeadIdParams {
  const params = req.validated?.params as LeadIdParams | undefined;
  if (!params) {
    throw new ApiError(500, 'Validated params missing');
  }
  return params;
}

export const getLeads = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { status, source, search, sort, page, limit } = getValidatedQuery(req);

  const filter = buildLeadFilter({ status, source, search });
  const sortOrder = sort === 'oldest' ? 1 : -1;
  const skip = (page - 1) * limit;

  const [leads, total] = await Promise.all([
    Lead.find(filter).sort({ createdAt: sortOrder }).skip(skip).limit(limit).lean(),
    Lead.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: leads,
    pagination: buildPaginationMeta(page, limit, total),
  });
});

export const getLead = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = getValidatedParams(req);
  const lead = await Lead.findById(id).lean();
  if (!lead) {
    throw new ApiError(404, 'Lead not found');
  }

  res.json({ success: true, data: lead });
});

export const createLead = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const lead = await Lead.create({
    ...req.body,
    createdBy: req.user!.id,
  });

  res.status(201).json({ success: true, data: lead });
});

export const updateLead = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = getValidatedParams(req);
  const lead = await Lead.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  }).lean();

  if (!lead) {
    throw new ApiError(404, 'Lead not found');
  }

  res.json({ success: true, data: lead });
});

export const deleteLead = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = getValidatedParams(req);
  const lead = await Lead.findByIdAndDelete(id);
  if (!lead) {
    throw new ApiError(404, 'Lead not found');
  }

  res.json({ success: true, message: 'Lead deleted successfully' });
});

export const exportLeadsCsv = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { status, source, search, sort } = getValidatedQuery(req);

  const filter = buildLeadFilter({ status, source, search });
  const sortOrder = sort === 'oldest' ? 1 : -1;

  const leads = await Lead.find(filter).sort({ createdAt: sortOrder }).lean();
  const csv = leadsToCsv(leads);

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=leads-export-${Date.now()}.csv`);
  res.send(csv);
});
