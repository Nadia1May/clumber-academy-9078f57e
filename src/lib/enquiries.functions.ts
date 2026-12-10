import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { listLabel, signupLists } from './course-catalogue'
import { enquiryMessageWithTarget, formatTargetExamMonth, targetExamMonthSchema } from './enquiry-target'

const optionalText = z.string().trim().max(500).optional()

const enquirySchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  phone: optionalText,
  learnerStage: optionalText,
  subjectFocus: optionalText,
  preferredTimes: optionalText,
  targetExamMonth: targetExamMonthSchema,
  message: z.string().trim().min(1).max(4000),
})

export type EnquiryInput = z.infer<typeof enquirySchema>

export const submitConsultationEnquiry = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => enquirySchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')

    const { data: row, error } = await supabaseAdmin
      .from('consultation_enquiries')
      .insert({
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        learner_stage: data.learnerStage || null,
        subject_focus: data.subjectFocus || null,
        preferred_times: data.preferredTimes || null,
        message: enquiryMessageWithTarget(data.message, data.targetExamMonth),
      })
      .select('id')
      .single()

    if (error) throw new Error('Could not save enquiry')

    try {
      const { sendTemplateEmail } = await import('@/lib/email-templates/send-email')
      const result = await sendTemplateEmail('consultation-enquiry', 'clumberacademy@gmail.com', {
        templateData: {
          name: data.name,
          email: data.email,
          phone: data.phone,
          learnerStage: data.learnerStage,
          subjectFocus: data.subjectFocus,
          preferredTimes: data.preferredTimes,
          targetExamMonth: formatTargetExamMonth(data.targetExamMonth),
          message: data.message,
        },
        idempotencyKey: `consultation-enquiry-${row.id}`,
        replyTo: data.email,
      })
      if (result.sent) {
        await supabaseAdmin
          .from('consultation_enquiries')
          .update({ emailed: true })
          .eq('id', row.id)
      }
    } catch (err) {
      console.error('Consultation enquiry notification failed', err)
    }

    return { ok: true as const }
  })

const enrolmentRequestSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  studentName: z.string().trim().max(120).default(''),
  enrolment: z.string().trim().min(1).max(80),
  targetExamMonth: targetExamMonthSchema,
  message: z.string().trim().max(2000).default(''),
})

/** A family asking to join a course or module. It only tells Nadia: nothing unlocks until she adds the student. */
export const submitEnrolmentRequest = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => enrolmentRequestSchema.parse(data))
  .handler(async ({ data }) => {
    const { ENROLMENT_OPTIONS } = await import('@/lib/student-codes')
    const course = ENROLMENT_OPTIONS.find((option) => option.id === data.enrolment)?.label
    if (!course) throw new Error('Unknown course')
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')

    const { data: row, error } = await supabaseAdmin
      .from('consultation_enquiries')
      .insert({
        name: data.name,
        email: data.email,
        learner_stage: data.studentName ? `Student: ${data.studentName}` : null,
        subject_focus: `Enrolment request: ${course}`,
        message: enquiryMessageWithTarget(data.message || `Would like to enrol on ${course}.`, data.targetExamMonth),
      })
      .select('id')
      .single()
    if (error) throw new Error('Could not save request')

    try {
      const { sendTemplateEmail } = await import('@/lib/email-templates/send-email')
      const result = await sendTemplateEmail('enrolment-request', 'clumberacademy@gmail.com', {
        templateData: { name: data.name, email: data.email, studentName: data.studentName, course, message: data.message, targetExamMonth: formatTargetExamMonth(data.targetExamMonth) },
        idempotencyKey: `enrolment-request-${row.id}`,
        replyTo: data.email,
      })
      if (result.sent) await supabaseAdmin.from('consultation_enquiries').update({ emailed: true }).eq('id', row.id)
    } catch (err) {
      console.error('Enrolment request notification failed', err)
    }

    return { ok: true as const }
  })

const listSignupSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  list: z.string().trim().min(1).max(60),
  alsoUpdates: z.boolean().optional(),
})

/** Someone leaving their email for a coming-soon course or the mailing list. Saved once per email and list, then Nadia is told. */
export const joinList = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => listSignupSchema.parse(data))
  .handler(async ({ data }) => {
    const lists = signupLists(data.list, data.alsoUpdates)
    if (!lists.length) throw new Error('Unknown list')
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')

    for (const list of lists) {
      const label = listLabel(list)
      if (!label) continue
      const { data: existing } = await supabaseAdmin
        .from('consultation_enquiries')
        .select('id')
        .eq('email', data.email)
        .eq('subject_focus', label)
        .limit(1)
      if (existing && existing.length > 0) continue

      const { data: row, error } = await supabaseAdmin
        .from('consultation_enquiries')
        .insert({ name: 'List sign-up', email: data.email, subject_focus: label, message: `Asked to join: ${label}.` })
        .select('id')
        .single()
      if (error) throw new Error('Could not save sign-up')

      try {
        const { sendTemplateEmail } = await import('@/lib/email-templates/send-email')
        const result = await sendTemplateEmail('list-signup', 'clumberacademy@gmail.com', {
          templateData: { email: data.email, list: label },
          idempotencyKey: `list-signup-${row.id}`,
        })
        if (result.sent) await supabaseAdmin.from('consultation_enquiries').update({ emailed: true }).eq('id', row.id)
      } catch (err) {
        console.error('List sign-up notification failed', err)
      }
    }

    return { ok: true as const }
  })
