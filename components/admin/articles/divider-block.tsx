'use client'

import { Separator } from '@/components/ui/separator'
import { DividerBlock } from '@/lib/block-types'

interface DividerBlockEditorProps {
  block: DividerBlock
  onChange: (block: DividerBlock) => void
}

export default function DividerBlockEditor({ block, onChange }: DividerBlockEditorProps) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Divider block separates content sections</p>
      <Separator />
      <p className="text-xs text-muted-foreground text-center">Preview: ─────────────────</p>
    </div>
  )
}
