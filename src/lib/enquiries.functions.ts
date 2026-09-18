import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

const optionalText = z.string().trim().max(500).optional()

const enquirySchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  phone: optionalText,
  learnerStage: optionalText,
  subjectFocus: optionalText,
  preferredTimes: optionalText,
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
        message: data.message,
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
