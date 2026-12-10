import * as React from 'react'
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

export interface StudentWelcomeProps {
  firstName?: string
  courses?: string[]
  code?: string
  link?: string
}

const text: React.CSSProperties = { fontSize: '16px', color: '#123524', lineHeight: '1.6', margin: '0 0 14px' }

export function StudentWelcomeEmail({ firstName, courses = [], code = '', link = '' }: StudentWelcomeProps) {
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>Your Clumber Academy access code and personal link</Preview>
      <Body style={{ backgroundColor: '#ffffff', fontFamily: 'Helvetica, Arial, sans-serif', margin: 0, padding: '24px 0' }}>
        <Container style={{ border: '1px solid #EFE3C2', borderRadius: '10px', padding: '32px', maxWidth: '560px' }}>
          <Heading style={{ margin: '0 0 16px', fontSize: '24px', color: '#123524' }}>
            {firstName ? `Welcome to Clumber Academy, ${firstName}` : 'Welcome to Clumber Academy'}
          </Heading>
          {courses.length > 0 && (
            <>
              <Text style={text}>You are now enrolled on:</Text>
              {courses.map((course) => (
                <Text key={course} style={{ ...text, fontWeight: 'bold', margin: '0 0 6px' }}>{course}</Text>
              ))}
            </>
          )}
          <Text style={{ ...text, marginTop: '18px' }}>
            Tap the button below once on each device you learn on. It will remember you, so there is no password to think about.
          </Text>
          {link && (
            <Button href={link} style={{ backgroundColor: '#BF5600', color: '#ffffff', borderRadius: '999px', padding: '14px 26px', fontSize: '16px', fontWeight: 'bold', textDecoration: 'none' }}>
              Open my Student Hub
            </Button>
          )}
          <Hr style={{ borderColor: '#EFE3C2', margin: '26px 0' }} />
          <Text style={{ ...text, margin: 0, fontSize: '14px', color: '#6b6355' }}>Your personal access code</Text>
          <Text style={{ ...text, fontSize: '26px', fontWeight: 'bold', margin: '4px 0 14px' }}>{code}</Text>
          <Text style={text}>
            If the button ever does not work, go to the Student Hub, choose "Have an access code? Enter it here" and type the code in.
          </Text>
          <Text style={text}>Keep this email somewhere safe so you can find your code and link again.</Text>
          <Text style={{ ...text, margin: 0 }}>Any questions, just reply to this email.</Text>
          <Text style={{ ...text, margin: '14px 0 0' }}>Nadia, Clumber Academy</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: StudentWelcomeEmail,
  displayName: 'Student welcome with access code',
  subject: 'Welcome to Clumber Academy, here is your access code',
  previewData: {
    firstName: 'Sam',
    courses: ['Pearson Edexcel iGCSE Human Biology, Module 1: Cells & Biological Molecules'],
    code: 'FOX-MAPLE-4821',
    link: 'https://clumberacademy.co.uk/student-hub?code=FOX-MAPLE-4821',
  },
} satisfies TemplateEntry
