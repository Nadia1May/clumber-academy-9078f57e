import * as React from 'react'
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components'
import type { TemplateEntry } from './registry'

export interface ConsultationEnquiryProps {
  name?: string
  email?: string
  phone?: string
  learnerStage?: string
  subjectFocus?: string
  preferredTimes?: string
  targetExamMonth?: string
  message?: string
}

const label: React.CSSProperties = {
  margin: '0',
  fontSize: '12px',
  color: '#6b6355',
}
const value: React.CSSProperties = {
  margin: '2px 0 14px',
  fontSize: '16px',
  color: '#123524',
  lineHeight: '1.5',
}

function Row({ title, text }: { title: string; text?: string | undefined }) {
  if (!text) return null
  return (
    <Section>
      <Text style={label}>{title}</Text>
      <Text style={value}>{text}</Text>
    </Section>
  )
}

export function ConsultationEnquiryEmail({
  name = 'A visitor',
  email = '',
  phone,
  learnerStage,
  subjectFocus,
  preferredTimes,
  targetExamMonth,
  message = '',
}: ConsultationEnquiryProps) {
  return (
    <Html>
      <Head />
      <Preview>{`New consultation enquiry from ${name}`}</Preview>
      <Body style={{ backgroundColor: '#EFE3C2', fontFamily: 'Helvetica, Arial, sans-serif', margin: 0, padding: '24px 0' }}>
        <Container style={{ backgroundColor: '#ffffff', borderRadius: '10px', padding: '32px', maxWidth: '560px' }}>
          <Heading style={{ margin: 0, fontSize: '22px', color: '#123524' }}>
            New consultation enquiry
          </Heading>
          <Text style={{ fontSize: '15px', color: '#6b6355', marginTop: '6px' }}>
            Sent from the Clumber Academy website.
          </Text>
          <Hr style={{ borderColor: '#EFE3C2', margin: '24px 0' }} />
          <Row title="Name" text={name} />
          <Row title="Email" text={email} />
          <Row title="Phone" text={phone} />
          <Row title="Year group or level" text={learnerStage} />
          <Row title="Subject or area of focus" text={subjectFocus} />
          <Row title="Days or times that usually work" text={preferredTimes} />
          <Row title="Target exam month and year" text={targetExamMonth} />
          <Row title="What they would like help with" text={message} />
          <Hr style={{ borderColor: '#EFE3C2', margin: '8px 0 24px' }} />
          <Text style={{ fontSize: '14px', color: '#BF5600', margin: 0 }}>
            Reply directly to this email to reach them.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: ConsultationEnquiryEmail,
  displayName: 'Consultation enquiry notification',
  subject: (data: Record<string, any>) =>
    `New consultation enquiry from ${data['name'] || 'the website'}`,
  to: 'clumberacademy@gmail.com',
  previewData: {
    name: 'Sam Patel',
    email: 'sam@example.com',
    phone: '07000 000000',
    learnerStage: 'Year 10',
    subjectFocus: 'GCSE Biology',
    preferredTimes: 'Weekday evenings',
    message: 'Sam finds revision hard to start and would like some structure.',
  },
} satisfies TemplateEntry
