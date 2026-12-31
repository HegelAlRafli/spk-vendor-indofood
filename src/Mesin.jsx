import React from 'react'

// Ilustrasi vektor mesin pengemasan dan konveyor.
export default function Mesin() {
  const kaki = (x, y) => (
    <g key={x + '-' + y} transform={'translate(' + x + ' ' + y + ')'}>
      <path d="M-3 0H3V30L0 32L-3 30Z" />
      <path d="M-7 32l7 -3 7 3 -7 3z" />
    </g>
  )
  return (
    <svg className="mesin" viewBox="0 0 440 226" fill="none" aria-hidden="true">
      <defs>
        <pattern id="titik" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".85" fill="#d2f2ff" opacity=".35" />
        </pattern>
        <linearGradient id="papan">
          <stop stopColor="#438ce2" />
          <stop offset="1" stopColor="#1b62c6" />
        </linearGradient>
      </defs>
      <path d="M0 0H440V226H0Z" fill="url(#titik)" />
      <g stroke="#c2e5ff" strokeWidth=".75" opacity=".37">
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} d={'M' + (-60 + i * 52) + ' 241l345 -150M' + (50 + i * 52) + ' 240l-265 -115'} />
        ))}
        <path d="M48 55h92m152 16h105m-66 43h97M89 24v137m233-110v109m65-92v85" strokeDasharray="4 4" />
      </g>
      <g stroke="#bce6ff" fill="#1d64c0" strokeWidth="1.25" strokeLinejoin="round">
        <g transform="translate(0 -1)">
          {kaki(54, 142)}
          {kaki(97, 159)}
          {kaki(156, 134)}
          {kaki(338, 175)}
          {kaki(384, 153)}
          <path d="M44 132l127-55 52 23-127 55z" fill="url(#papan)" />
          <path d="M44 132v12l52 23 127-55v-12L96 155Z" />
          <path d="M96 155v12m5-17l120-52M51 129l51 23" />
          {Array.from({ length: 11 }, (_, i) => (
            <path
              key={i}
              d={'M' + (53 + i * 10) + ' ' + (128 - i * 4.35) + 'l50 22'}
              strokeWidth=".85"
            />
          ))}
          <path d="M147 68l79-34 66 29v100l-79 34-66-29z" fill="#185abc" />
          <path d="M147 68l66 29 79-34-66-29Z" fill="url(#papan)" />
          <path d="M213 97v100l79-34V63Z" fill="url(#papan)" />
          <path d="M153 78l54 24v86l-54-24zm27 12v86m-4-51v15m8-12v15" />
          <path d="M158 91l16 7m-16-3l16 7m-16-3l16 7m12 53 16 7m-16-3 16 7m-16-3 16 7" />
          <path d="M220 101l44-19v91l-44 19zm5 4 34-15v77l-34 15z" fill="#144c9c" />
          <path
            d="M230 109l23-10v32l-23 10Zm0 6 23-10m-12 4v21m-14 18 30-13v6l-30 13zm3 13 24-10v5l-24 10Z"
            fill="#3e91de"
          />
          <path d="M270 79l16-7v86l-16 7zM274 126l7-3m-7 7 7-3m-7 7 7-3" />
          <path d="M262 85l24-10 7 3v33l-24 10-7-3Z" fill="#1c57aa" />
          <path d="M269 121V88l24-10m-24 10-7-3m11 7 16-7v13l-16 7Z" fill="#61b1ed" />
          <path d="M274 111l1-.4m5-2 1-.4m5-2 1-.4" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M189 62V48h29v15l-14 6Z" />
          <path d="M166 24l38-16 36 16v10l-22 21-14 6-15-6-23-21Z" fill="url(#papan)" />
          <path d="M166 24l38 16 36-16m-74 9 38 16 36-16m-36 7v21m-32-37 32-13 30 13-30 13Z" />
          <path d="M246 61V31m-4 30V31" strokeWidth="2" />
          <path d="M241 34V21q3-5 7 0v13Z" fill="#92e2fa" />
          <path d="M227 153l47-20 119 52-47 20Z" fill="#2872cd" transform="translate(0 -22)" />
          <path d="M227 131v12l119 52 47-20v-12l-47 20Z" />
          <path d="M346 183v12m-110-68 119 52m-88-43 119 52" transform="translate(0 0)" opacity=".6" />
          {Array.from({ length: 11 }, (_, i) => (
            <path
              key={i}
              d={'M' + (236 + i * 10) + ' ' + (135 + i * 4.35) + 'l46-20'}
              strokeWidth=".8"
            />
          ))}
          {[0, 1, 2].map((i) => (
            <g key={i} transform={'translate(' + (259 + 35 * i) + ' ' + (130 + 15.25 * i) + ')'}>
              <path d="M0 1Q4-10 0-23l17 7 8-4q-3 12 0 24l-8 4Z" fill="#3e93e9" />
              <path d="M1-20l16 7 7-4m-22 15 15 7m0-21v24M0-23l8-4 17 7" />
            </g>
          ))}
        </g>
      </g>
    </svg>
  )
}
