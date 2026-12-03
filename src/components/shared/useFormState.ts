import { useEffect, useState } from 'react'
import { useForm, type DefaultValues, type FieldValues } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { ZodType } from 'zod'

/** Form RHF + zod yang direset tiap dialog dibuka. */
export function useDialogForm<T extends FieldValues>(schema: ZodType<T>, open: boolean, values: DefaultValues<T>, key: unknown) {
  const [error, setError] = useState('')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const form = useForm<T>({ resolver: zodResolver(schema as any), defaultValues: values })
  useEffect(() => {
    if (open) {
      setError('')
      form.reset(values)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, key])
  return { form, error, setError }
}
