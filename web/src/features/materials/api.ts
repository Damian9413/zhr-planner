import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { saveBlob } from '../../shared/api/saveBlob'
import type { MaterialRequest, MaterialResponse } from '../../shared/api/types'
import { useApi, useApiBlob } from '../../shared/auth/useApi'
import { workPlanKeys } from '../workplans/api'

function materialsPath(planId: number) {
  return `/api/workplans/${planId}/materials`
}

export function materialFilePath(planId: number, materialId: number) {
  return `${materialsPath(planId)}/${materialId}/file`
}

export function useMaterials(planId: number) {
  const api = useApi()
  return useQuery({
    queryKey: workPlanKeys.materials(planId),
    queryFn: () => api<MaterialResponse[]>(materialsPath(planId)),
  })
}

function useRefreshMaterials(planId: number) {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: workPlanKeys.materials(planId) })
}

export function useSaveMaterial(planId: number, materialId?: number) {
  const api = useApi()
  const refresh = useRefreshMaterials(planId)
  return useMutation({
    mutationFn: (request: MaterialRequest) =>
      materialId === undefined
        ? api<MaterialResponse>(materialsPath(planId), { method: 'POST', body: request })
        : api<MaterialResponse>(`${materialsPath(planId)}/${materialId}`, { method: 'PUT', body: request }),
    onSuccess: refresh,
  })
}

export function useUploadMaterial(planId: number) {
  const api = useApi()
  const refresh = useRefreshMaterials(planId)
  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData()
      form.append('file', file)
      return api<MaterialResponse>(`${materialsPath(planId)}/files`, { method: 'POST', body: form })
    },
    onSuccess: refresh,
  })
}

export function useDeleteMaterial(planId: number) {
  const api = useApi()
  const refresh = useRefreshMaterials(planId)
  return useMutation({
    mutationFn: (materialId: number) => api<void>(`${materialsPath(planId)}/${materialId}`, { method: 'DELETE' }),
    onSuccess: refresh,
  })
}

export function useDownloadMaterial(planId: number) {
  const download = useApiBlob()
  return useMutation({
    mutationFn: async (material: MaterialResponse) =>
      saveBlob(await download(materialFilePath(planId, material.id)), material.fileName ?? material.title),
  })
}
