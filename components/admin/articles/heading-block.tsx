'use client'

import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { HeadingBlock } from '@/lib/block-types'

interface HeadingBlockEditorProps {
  block: HeadingBlock
  onChange: (block: HeadingBlock) => void
}

export default function HeadingBlockEditor({ block, onChange }: HeadingBlockEditorProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Heading Level</label>
        <Select value={block.level} onValueChange={level => onChange({ ...block, level: level as 'h2' | 'h3' })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="h2">H2</SelectItem>
            <SelectItem value="h3">H3</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Text</label>
        <Input
          value={block.text}
          onChange={e => onChange({ ...block, text: e.target.value })}
          placeholder="Enter heading text"
        />
      </div>
    </div>
  )
}
