'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { DataTable, type Column } from '@/components/admin/DataTable'
import { useCategories, queryKeys } from '@/lib/queries'
import { categoriesApi } from '@/lib/api'
import type { Category } from '@/lib/types'

export default function AdminCategoriesPage() {
  const qc = useQueryClient()
  const { data, isLoading } = useCategories()
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    setError(null)
    try {
      await categoriesApi.create(name.trim())
      qc.invalidateQueries({ queryKey: queryKeys.categories })
      setName('')
    } catch {
      setError('Could not create category.')
    } finally {
      setBusy(false)
    }
  }

  async function onDelete(id: number) {
    if (!confirm('Delete this category?')) return
    await categoriesApi.remove(id)
    qc.invalidateQueries({ queryKey: queryKeys.categories })
  }

  const columns: Column<Category>[] = [
    { header: 'Name', cell: (c) => c.name },
    {
      header: '',
      cell: (c) => (
        <Button size="icon" variant="ghost" onClick={() => onDelete(c.id)} aria-label="Delete category">
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      ),
      className: 'text-right w-16',
    },
  ]

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl text-brand-dark mb-6">Categories</h1>

      <form onSubmit={onCreate} className="bg-white border border-brand-peach rounded-lg p-4 mb-6 flex items-end gap-3">
        <div className="flex-1">
          <Label htmlFor="cat-name">New category</Label>
          <Input id="cat-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Nightwear" />
        </div>
        <Button type="submit" disabled={busy} className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
          <Plus className="h-4 w-4 mr-1" /> Add
        </Button>
      </form>
      {error && <p className="text-destructive text-sm mb-4">{error}</p>}

      {isLoading ? (
        <Skeleton className="h-32 w-full" />
      ) : (
        <DataTable rows={data ?? []} columns={columns} rowKey={(c) => c.id} empty="No categories yet." />
      )}
    </div>
  )
}
