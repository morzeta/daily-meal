'use client'

import React from 'react'
import Link from 'next/link'
import { useAuth } from '@payloadcms/ui'

const KitchenDashboardLink: React.FC = () => {
  const { user } = useAuth()

  // Only show for admin and kitchen roles
  if (!user || (user.role !== 'admin' && user.role !== 'kitchen')) {
    return null
  }

  return (
    <Link
      href="/admin/kitchen-dashboard"
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '8px 16px',
        color: 'inherit',
        textDecoration: 'none',
        borderRadius: '4px',
        margin: '4px 8px',
      }}
    >
      🍳 Kitchen Dashboard
    </Link>
  )
}

export default KitchenDashboardLink