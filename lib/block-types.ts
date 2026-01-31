'use client'

export type BlockType = 'heading' | 'paragraph' | 'image' | 'quote' | 'list' | 'divider'

export interface HeadingBlock {
  type: 'heading'
  level: 'h2' | 'h3'
  text: string
}

export interface ParagraphBlock {
  type: 'paragraph'
  text: string
}

export interface ImageBlock {
  type: 'image'
  url: string
  alt: string
  caption: string
}

export interface QuoteBlock {
  type: 'quote'
  text: string
  author: string
}

export interface ListBlock {
  type: 'list'
  ordered: boolean
  items: string[]
}

export interface DividerBlock {
  type: 'divider'
}

export type Block =
  | HeadingBlock
  | ParagraphBlock
  | ImageBlock
  | QuoteBlock
  | ListBlock
  | DividerBlock

export const BLOCK_TYPES: { value: BlockType; label: string }[] = [
  { value: 'heading', label: 'Heading' },
  { value: 'paragraph', label: 'Paragraph' },
  { value: 'image', label: 'Image' },
  { value: 'quote', label: 'Quote' },
  { value: 'list', label: 'List' },
  { value: 'divider', label: 'Divider' },
]

export function createEmptyBlock(type: BlockType): Block {
  switch (type) {
    case 'heading':
      return { type, level: 'h2', text: '' }
    case 'paragraph':
      return { type, text: '' }
    case 'image':
      return { type, url: '', alt: '', caption: '' }
    case 'quote':
      return { type, text: '', author: '' }
    case 'list':
      return { type, ordered: false, items: [''] }
    case 'divider':
      return { type }
    default:
      return { type: 'paragraph', text: '' }
  }
}
