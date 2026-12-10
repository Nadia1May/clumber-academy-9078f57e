import { z } from 'zod'

export const targetExamMonthSchema = z.string().trim().refine(
  (value) => value === '' || /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value),
  'Choose an exam month and year',
).default('')

export function formatTargetExamMonth(value: string): string {
  if (!value) return ''
  const [year, month] = value.split('-')
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  const name = months[Number(month) - 1]
  return name ? `${name} ${year}` : ''
}

export function enquiryMessageWithTarget(message: string, target: string): string {
  const formatted = formatTargetExamMonth(target)
  return formatted ? `Target exam month and year: ${formatted}\n\n${message}` : message
}