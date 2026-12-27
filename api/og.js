import React from 'react'
import { ImageResponse } from '@vercel/og'

export const config = { runtime: 'edge' }

const h = React.createElement

function formatGuest(value = '') {
  return value
    .replace(/[-_+]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40)
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toLocaleUpperCase('id-ID') + word.slice(1).toLocaleLowerCase('id-ID'))
    .join(' ')
}

export default async function handler(request) {
  const { searchParams } = new URL(request.url)
  const guest = formatGuest(searchParams.get('to') || '')

  return new ImageResponse(
    h(
      'div',
      {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        padding: '56px',
        color: '#fff8f1',
        background: 'linear-gradient(145deg,#4a1024 0%,#7a1d38 55%,#531025 100%)',
        fontFamily: 'Georgia, serif',
      },
      h('div', {
        style: {
          position: 'absolute',
          top: '28px',
          left: '28px',
          right: '28px',
          bottom: '28px',
          border: '2px solid rgba(227,196,143,.55)',
          borderRadius: '28px',
        },
      }),
      h(
        'div',
        { style: { display: 'flex', fontSize: '26px', letterSpacing: '10px', color: '#e3c48f', textTransform: 'uppercase' } },
        'The Wedding Of',
      ),
      h(
        'div',
        { style: { display: 'flex', alignItems: 'center', gap: '26px', marginTop: '26px', fontSize: '104px', lineHeight: 1 } },
        h('span', null, 'Rahayu'),
        h('span', { style: { color: '#e3c48f', fontSize: '66px', fontStyle: 'italic' } }, '&'),
        h('span', null, 'Farhan'),
      ),
      h('div', {
        style: {
          width: '180px',
          height: '2px',
          marginTop: '30px',
          background: 'linear-gradient(90deg,rgba(227,196,143,0),#e3c48f,rgba(227,196,143,0))',
        },
      }),
      h('div', { style: { display: 'flex', marginTop: '26px', fontSize: '30px', letterSpacing: '4px', color: '#f4e3c8' } }, 'Sabtu, 30 Januari 2027'),
      h('div', { style: { display: 'flex', marginTop: '10px', fontSize: '28px', color: '#e3c48f' } }, 'Leuwi Asri · Garut'),
      guest
        ? h(
            'div',
            {
              style: {
                display: 'flex',
                marginTop: '34px',
                padding: '14px 36px',
                borderRadius: '999px',
                background: 'rgba(255,253,247,.12)',
                border: '1px solid rgba(227,196,143,.5)',
                fontSize: '26px',
                color: '#fff8f1',
              },
            },
            `Kepada Yth. ${guest}`,
          )
        : null,
    ),
    { width: 1200, height: 630 },
  )
}
