'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { DataTable, type Column } from '@/components/admin/DataTable'
import { useColors, queryKeys } from '@/lib/queries'
import { colorsApi } from '@/lib/api'
import type { Color } from '@/lib/types'

export default function AdminColorsPage() {
  const qc = useQueryClient()
  const { data, isLoading } = useColors()
  const [name, setName] = useState('')
  const [hex, setHex] = useState('#FFDCDC')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    setError(null)
    try {
      await colorsApi.create(name.trim(), hex)
      qc.invalidateQueries({ queryKey: queryKeys.colors })
      setName('')
    } catch {
      setError('Could not create colour.')
    } finally {
      setBusy(false)
    }
  }

  async function onDelete(id: number) {
    if (!confirm('Delete this colour?')) return
    await colorsApi.remove(id)
    qc.invalidateQueries({ queryKey: queryKeys.colors })
  }

  const columns: Column<Color>[] = [
    {
      header: 'Swatch',
      cell: (c) => (
        <span
          className="inline-block h-6 w-6 rounded-full border border-brand-peach"
          style={{ backgroundColor: c.colorCode }}
          title={c.colorCode}
        />
      ),
      className: 'w-16',
    },
    { header: 'Name', cell: (c) => c.name },
    { header: 'Hex', cell: (c) => <code className="text-xs">{c.colorCode}</code> },
    {
      header: '',
      cell: (c) => (
        <Button size="icon" variant="ghost" onClick={() => onDelete(c.id)} aria-label="Delete colour">
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      ),
      className: 'text-right w-16',
    },
  ]

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl text-brand-dark mb-6">Colours</h1>

      <form onSubmit={onCreate} className="bg-white border border-brand-peach rounded-lg p-4 mb-6 grid grid-cols-[1fr_140px_auto] items-end gap-3">
        <div>
          <Label htmlFor="col-name">Name</Label>
          <Input id="col-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Rose Gold" />
        </div>
        <div>
          <Label htmlFor="col-hex">Hex</Label>
          <Input id="col-hex" type="color" value={hex} onChange={(e) => setHex(e.target.value)} />
        </div>
        <Button type="submit" disabled={busy} className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
          <Plus className="h-4 w-4 mr-1" /> Add
        </Button>
      </form>
      {error && <p className="text-destructive text-sm mb-4">{error}</p>}

      {isLoading ? (
        <Skeleton className="h-32 w-full" />
      ) : (
        <DataTable rows={data ?? []} columns={columns} rowKey={(c) => c.id} empty="No colours yet." />
      )}
    </div>
  )
}
