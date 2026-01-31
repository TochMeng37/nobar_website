export function generateSlug(value: string) {
  if (!value) return ''

  return (
    value
      .toLowerCase()
      // Normalize diacritics
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      // Replace invalid characters
      .replace(/[^a-z0-9\s-]/g, '')
      // Collapse whitespace into single dash
      .replace(/\s+/g, '-')
      // Collapse multiple dashes
      .replace(/-+/g, '-')
  )
}
