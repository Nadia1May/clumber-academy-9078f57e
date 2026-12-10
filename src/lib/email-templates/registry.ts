import type { ComponentType } from 'react'
import { template as consultationEnquiryTemplate } from './consultation-enquiry'
import { template as enrolmentRequestTemplate } from './enrolment-request'
import { template as listSignupTemplate } from './list-signup'
import { template as studentWelcomeTemplate } from './student-welcome'

export interface TemplateEntry {
  component: ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  displayName?: string
  previewData?: Record<string, any>
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string
}

/**
 * Template registry — maps template names to their React Email components.
 * Import and register new templates here after creating them in this directory.
 *
 * Example:
 *   import { template as welcomeTemplate } from './welcome'
 *   // then add to TEMPLATES: 'welcome': welcomeTemplate
 */
export const TEMPLATES: Record<string, TemplateEntry> = {
  'consultation-enquiry': consultationEnquiryTemplate,
  'enrolment-request': enrolmentRequestTemplate,
  'list-signup': listSignupTemplate,
  'student-welcome': studentWelcomeTemplate,
}
