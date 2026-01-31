'use client'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Plus, Trash2 } from 'lucide-react'
import { ListBlock } from '@/lib/block-types'

interface ListBlockEditorProps {
  block: ListBlock
  onChange: (block: ListBlock) => void
}

export default function ListBlockEditor({ block, onChange }: ListBlockEditorProps) {
  const addItem = () => {
    onChange({ ...block, items: [...block.items, ''] })
  }

  const removeItem = (index: number) => {
    onChange({ ...block, items: block.items.filter((_, i) => i !== index) })
  }

  const updateItem = (index: number, text: string) => {
    const newItems = [...block.items]
    newItems[index] = text
    onChange({ ...block, items: newItems })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">List Type</label>
        <div className="flex items-center gap-2">
          <span className={`text-sm ${block.ordered ? 'text-muted-foreground' : 'font-medium'}`}>
            Unordered
          </span>
          <Switch
            checked={block.ordered}
            onCheckedChange={ordered => onChange({ ...block, ordered })}
          />
          <span className={`text-sm ${block.ordered ? 'font-medium' : 'text-muted-foreground'}`}>
            Ordered
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {block.items.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground min-w-6">
              {block.ordered ? `${index + 1}.` : '•'}
            </span>
            <Input
              value={item}
              onChange={e => updateItem(index, e.target.value)}
              placeholder={`Item ${index + 1}`}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeItem(index)}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ))}
      </div>

      <Button variant="outline" size="sm" onClick={addItem} className="w-full gap-2 bg-transparent">
        <Plus className="size-4" />
        Add Item
      </Button>
    </div>
  )
}
