'use client'

import React, { JSX } from 'react'
import { useRouter } from 'next/navigation'

const LogoutButton: React.FC = (): JSX.Element => {
  const router = useRouter()

  const handleLogout = (): void => {
    router.push('/admin/logout')
  }

  return React.createElement(
    'button',
    {
      onClick: handleLogout,
      style: {
        display: 'flex',
        alignItems: 'center',
        padding: '8px 16px',
        margin: '4px 8px',
        backgroundColor: 'transparent',
        border: '1px solid #dc3545',
        borderRadius: '4px',
        color: '#dc3545',
        cursor: 'pointer',
        fontSize: '14px',
        width: 'calc(100% - 16px)',
      },
    },
    '🚪 Logout'
  )
}

export default LogoutButton