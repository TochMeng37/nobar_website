'use client'

import { Textarea } from '@/components/ui/textarea'
import { ParagraphBlock } from '@/lib/block-types'

interface ParagraphBlockEditorProps {
  block: ParagraphBlock
  onChange: (block: ParagraphBlock) => void
}

export default function ParagraphBlockEditor({ block, onChange }: ParagraphBlockEditorProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">Paragraph Text</label>
      <Textarea
        value={block.text}
        onChange={e => onChange({ ...block, text: e.target.value })}
        placeholder="Enter paragraph text"
        rows={6}
      />
    </div>
  )
}
