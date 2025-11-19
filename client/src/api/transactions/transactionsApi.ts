import api from "../api";
import {
  CreateTransactionRequest,
  FilterTransactionsRequest,
  TransactionDto,
  UpdateTransactionRequest,
  TransactionsPageResponse,
  AttachmentDto,
} from "./transactionsModels";

const BASE = "/transactions";

export async function listTransactions(
  request: FilterTransactionsRequest
): Promise<TransactionsPageResponse<TransactionDto>> {
  const response = await api.get<TransactionsPageResponse<TransactionDto>>(BASE, {
    params: request,
  });
  return response.data;
}

export async function getTransaction(id: number): Promise<TransactionDto> {
  const response = await api.get<TransactionDto>(`${BASE}/${id}`);
  return response.data;
}

export async function createTransaction(
  request: CreateTransactionRequest
): Promise<TransactionDto> {
  const response = await api.post<TransactionDto>(BASE, request);
  return response.data;
}

export async function updateTransaction(
  id: number,
  request: UpdateTransactionRequest
): Promise<TransactionDto> {
  const response = await api.put<TransactionDto>(`${BASE}/${id}`, request);
  return response.data;
}

export async function deleteTransaction(id: number): Promise<void> {
  await api.delete(`${BASE}/${id}`);
}

export async function exportTransactionsExcel(
  request: Omit<FilterTransactionsRequest, "page" | "size">
): Promise<Blob> {
  const response = await api.get(`${BASE}/export`, {
    params: request,
    responseType: "blob",
  });
  return response.data as Blob;
}

export async function importTransactionsExcel(file: File): Promise<number> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post<{ imported: number }>(`${BASE}/import`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return (response.data && (response.data as any).imported) ?? 0;
}

export async function uploadTransactionAttachments(
  transactionId: number,
  files: File[]
): Promise<AttachmentDto[]> {
  const formData = new FormData();
  for (const f of files) formData.append("files", f);
  const response = await api.post<AttachmentDto[]>(`${BASE}/${transactionId}/attachments`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function deleteTransactionAttachment(
  transactionId: number,
  attachmentId: number
): Promise<void> {
  await api.delete(`${BASE}/${transactionId}/attachments/${attachmentId}`);
}

export async function downloadTransactionAttachment(
  transactionId: number,
  attachmentId: number
): Promise<Blob> {
  const response = await api.get(`${BASE}/${transactionId}/attachments/${attachmentId}`, {
    responseType: "blob",
  });
  return response.data as Blob;
}
