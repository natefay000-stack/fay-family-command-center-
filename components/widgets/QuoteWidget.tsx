import React from 'react'
import { glass } from './widget-styles'

export default function QuoteWidget() {
  const containerStyle: React.CSSProperties = {
    ...glass,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    textAlign: 'center',
  }

  const headerStyle: React.CSSProperties = {
    fontSize: '14px',
    textTransform: 'uppercase',
    letterSpacing: '2px',
    opacity: 0.5,
    color: 'white',
    marginBottom: '16px',
  }

  const quoteStyle: React.CSSProperties = {
    fontSize: '20px',
    fontStyle: 'italic',
    opacity: 0.8,
    color: 'white',
    lineHeight: 1.5,
    flex: 1,
    display: 'flex',
    alignItems: 'center',
  }

  const authorStyle: React.CSSProperties = {
    fontSize: '16px',
    opacity: 0.4,
    color: 'white',
    marginTop: '16px',
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>✨ Daily Inspiration</div>
      <div style={quoteStyle}>
        “The only way to do great work is to love what you do.”
      </div>
      <div style={authorStyle}>— Steve Jobs</div>
    </div>
  )
}
