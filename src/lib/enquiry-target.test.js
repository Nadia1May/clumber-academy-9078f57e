import { expect, test } from 'bun:test'
import { targetExamMonthSchema, enquiryMessageWithTarget } from './enquiry-target'

test('target exam month and year is saved with the enquiry as June 2027', () => {
  const month = targetExamMonthSchema.parse('2027-06')
  expect(enquiryMessageWithTarget('Please help with pacing.', month)).toBe('Target exam month and year: June 2027\n\nPlease help with pacing.')
})

test('the exam date remains optional for enquiries', () => {
  expect(enquiryMessageWithTarget('No date yet.', targetExamMonthSchema.parse(undefined))).toBe('No date yet.')
})

test('an invalid exam month is rejected', () => {
  expect(targetExamMonthSchema.safeParse('2027-13').success).toBe(false)
})