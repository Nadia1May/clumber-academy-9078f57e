import * as React from 'react'
import { Body, Container, Head, Heading, Html, Preview, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface ListSignupProps {
  email?: string
  list?: string
}

function ListSignupEmail({ email = '', list = 'a list' }: ListSignupProps) {
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>{`New sign-up: ${list}`}</Preview>
      <Body style={{ backgroundColor: '#ffffff', fontFamily: 'Helvetica, Arial, sans-serif', margin: 0, padding: '24px 0' }}>
        <Container style={{ backgroundColor: '#EFE3C2', borderRadius: '10px', padding: '32px', maxWidth: '560px' }}>
          <Heading style={{ margin: 0, fontSize: '22px', color: '#123524' }}>New sign-up</Heading>
          <Text style={{ fontSize: '16px', color: '#123524', lineHeight: '1.5' }}>{list}</Text>
          <Text style={{ fontSize: '16px', color: '#123524', lineHeight: '1.5' }}>{email}</Text>
          <Text style={{ fontSize: '14px', color: '#6b6355', margin: 0 }}>Sent from the Clumber Academy website. This address is also saved in your enquiries.</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: ListSignupEmail,
  displayName: 'Waiting list or mailing list sign-up',
  subject: (data: Record<string, any>) => `New sign-up: ${data['list'] || 'website list'}`,
  to: 'clumberacademy@gmail.com',
  previewData: { email: 'sam@example.com', list: 'Waiting list: Pearson Edexcel iGCSE Biology (4BI1)' },
} satisfies TemplateEntry
