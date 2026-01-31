'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Plus, ChevronDown, Trash2, GripVertical } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Block, BLOCK_TYPES, createEmptyBlock, BlockType } from '@/lib/block-types'
import HeadingBlockEditor from './heading-block'
import ParagraphBlockEditor from './paragraph-block'
import ImageBlockEditor from './image-block'
import QuoteBlockEditor from './quote-block'
import ListBlockEditor from './list-block'
import DividerBlockEditor from './divider-block'

interface BlockEditorProps {
  blocks: Block[]
  onChange: (blocks: Block[]) => void
  language: string
  isUploading?: boolean
  onUploadStateChange?: (uploading: boolean) => void
}

export default function BlockEditor({ blocks, onChange, language, isUploading, onUploadStateChange }: BlockEditorProps) {
  const [expandedBlock, setExpandedBlock] = useState<number | null>(0)
  const [showJsonPreview, setShowJsonPreview] = useState(false)

  const addBlock = (type: BlockType) => {
    const newBlock = createEmptyBlock(type)
    const newBlocks = [...blocks, newBlock]
    onChange(newBlocks)
    setExpandedBlock(newBlocks.length - 1)
  }

  const updateBlock = (index: number, block: Block) => {
    const newBlocks = [...blocks]
    newBlocks[index] = block
    onChange(newBlocks)
  }

  const deleteBlock = (index: number) => {
    const newBlocks = blocks.filter((_, i) => i !== index)
    onChange(newBlocks)
    if (expandedBlock === index && expandedBlock > 0) {
      setExpandedBlock(expandedBlock - 1)
    }
  }

  const moveBlock = (fromIndex: number, toIndex: number) => {
    const newBlocks = [...blocks]
    const [movedBlock] = newBlocks.splice(fromIndex, 1)
    newBlocks.splice(toIndex, 0, movedBlock)
    onChange(newBlocks)
    setExpandedBlock(toIndex)
  }

  const renderBlockEditor = (block: Block, index: number) => {
    const commonProps = {
      block,
      onChange: (updated: Block) => updateBlock(index, updated),
    }

    switch (block.type) {
      case 'heading':
        return <HeadingBlockEditor {...commonProps} block={block as any} />
      case 'paragraph':
        return <ParagraphBlockEditor {...commonProps} block={block as any} />
      case 'image':
        return <ImageBlockEditor {...commonProps} block={block as any} onUploadStateChange={onUploadStateChange} />
      case 'quote':
        return <QuoteBlockEditor {...commonProps} block={block as any} />
      case 'list':
        return <ListBlockEditor {...commonProps} block={block as any} />
      case 'divider':
        return <DividerBlockEditor {...commonProps} block={block as any} />
      default:
        return null
    }
  }

  const getBlockLabel = (block: Block): string => {
    switch (block.type) {
      case 'heading':
        return `Heading (${(block as any).level}): ${(block as any).text.substring(0, 30)}`
      case 'paragraph':
        return `Paragraph: ${(block as any).text.substring(0, 30)}`
      case 'image':
        return `Image: ${(block as any).alt.substring(0, 30) || 'No alt text'}`
      case 'quote':
        return `Quote: ${(block as any).text.substring(0, 30)}`
      case 'list':
        return `List (${(block as any).ordered ? 'Ordered' : 'Unordered'}): ${(block as any).items.length} items`
      case 'divider':
        return 'Divider'
      default:
        return 'Block'
    }
  }

  return (
    <div className="space-y-4">
      {/* Add Block Button */}
      <div className="flex gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2 bg-transparent">
              <Plus className="size-4" />
              Add Block
              <ChevronDown className="size-4 ml-auto" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {BLOCK_TYPES.map(blockType => (
              <DropdownMenuItem key={blockType.value} onClick={() => addBlock(blockType.value)}>
                {blockType.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowJsonPreview(!showJsonPreview)}
          className="ml-auto"
        >
          {showJsonPreview ? 'Hide' : 'Show'} JSON
        </Button>
      </div>

      {/* Blocks List */}
      <div className="space-y-2">
        {blocks.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-sm text-muted-foreground">No blocks yet. Add one to get started.</p>
            </CardContent>
          </Card>
        ) : (
          blocks.map((block, index) => (
            <Collapsible
              key={index}
              open={expandedBlock === index}
              onOpenChange={open => setExpandedBlock(open ? index : null)}
            >
              <Card className="overflow-hidden">
                <CollapsibleTrigger asChild>
                  <div className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50 cursor-pointer transition-colors">
                    <GripVertical className="size-4 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{getBlockLabel(block)}</p>
                      <p className="text-xs text-muted-foreground">{block.type}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={e => {
                        e.stopPropagation()
                        deleteBlock(index)
                      }}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <div className="border-t px-4 py-4 bg-muted/30">
                    <div className="space-y-4">{renderBlockEditor(block, index)}</div>

                    {/* Move Controls */}
                    {blocks.length > 1 && (
                      <div className="flex gap-2 mt-4 pt-4 border-t">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={index === 0}
                          onClick={() => moveBlock(index, index - 1)}
                        >
                          Move Up
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={index === blocks.length - 1}
                          onClick={() => moveBlock(index, index + 1)}
                        >
                          Move Down
                        </Button>
                      </div>
                    )}
                  </div>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          ))
        )}
      </div>

      {/* JSON Preview */}
      {showJsonPreview && (
        <Card>
          <CardContent className="pt-6">
            <pre className="bg-muted p-3 rounded text-xs overflow-auto max-h-64">
              {JSON.stringify(blocks, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
