// React Query hook'lari (boshqa loyihalaringizdagi useGetQuery / usePostQuery uslubida)
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

async function request(url, { method = 'GET', body } = {}) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || `Xato: ${res.status}`);
  return data;
}

// const { data, isLoading } = useGetQuery({ key: ['lessons'], url: '/api/admin/lessons' })
export function useGetQuery({ key, url, enabled = true, ...opts }) {
  return useQuery({ queryKey: key, queryFn: () => request(url), enabled, ...opts });
}

// const save = usePostQuery({ invalidate: [['lessons']] }); save.mutate({ url, method: 'PUT', body })
export function usePostQuery({ invalidate = [], onSuccess, onError } = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ url, method = 'POST', body }) => request(url, { method, body }),
    onSuccess: (data, vars) => {
      invalidate.forEach((key) => qc.invalidateQueries({ queryKey: key }));
      onSuccess && onSuccess(data, vars);
    },
    onError,
  });
}
