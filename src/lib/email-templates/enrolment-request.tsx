import * as React from 'react'
import { Body, Container, Head, Heading, Hr, Html, Preview, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

export interface EnrolmentRequestProps {
  name?: string
  email?: string
  studentName?: string
  course?: string
  targetExamMonth?: string
  message?: string
}

const label: React.CSSProperties = { margin: '0', fontSize: '14px', color: '#6b6355' }
const value: React.CSSProperties = { margin: '2px 0 14px', fontSize: '16px', color: '#123524', lineHeight: '1.5' }

function Row({ title, text }: { title: string; text?: string | undefined }) {
  if (!text) return null
  return (
    <>
      <Text style={label}>{title}</Text>
      <Text style={value}>{text}</Text>
    </>
  )
}

export function EnrolmentRequestEmail({ name = 'A visitor', email = '', studentName, course = '', message, targetExamMonth }: EnrolmentRequestProps) {
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>{`${name} would like to enrol on ${course}`}</Preview>
      <Body style={{ backgroundColor: '#ffffff', fontFamily: 'Helvetica, Arial, sans-serif', margin: 0, padding: '24px 0' }}>
        <Container style={{ border: '1px solid #EFE3C2', borderRadius: '10px', padding: '32px', maxWidth: '560px' }}>
          <Heading style={{ margin: 0, fontSize: '22px', color: '#123524' }}>New request to enrol</Heading>
          <Hr style={{ borderColor: '#EFE3C2', margin: '20px 0' }} />
          <Row title="Course or module" text={course} />
          <Row title="Name" text={name} />
          <Row title="Email" text={email} />
          <Row title="Student's name" text={studentName} />
          <Row title="Target exam month and year" text={targetExamMonth} />
          <Row title="Message" text={message} />
          <Hr style={{ borderColor: '#EFE3C2', margin: '8px 0 20px' }} />
          <Text style={{ fontSize: '14px', color: '#BF5600', margin: 0 }}>
            Reply to this email to send payment details. Nothing is unlocked yet: once they have paid, add them in the admin Students tab and their welcome email with the code goes out.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: EnrolmentRequestEmail,
  displayName: 'Enrolment request notification',
  subject: (data: Record<string, any>) => `Enrolment request from ${data['name'] || 'the website'}`,
  to: 'clumberacademy@gmail.com',
  previewData: {
    name: 'Alex Patel',
    email: 'alex@example.com',
    studentName: 'Sam',
    course: 'Pearson Edexcel iGCSE Human Biology, Module 1: Cells & Biological Molecules',
    message: 'Sam loved the first lesson and would like to carry on.',
  },
} satisfies TemplateEntry
