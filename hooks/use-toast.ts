'use client'

import { useMemo } from 'react'
import { toast as hotToast } from 'react-hot-toast'

export function useToast() {
  return useMemo(() => ({ toast: hotToast }), [])
}
