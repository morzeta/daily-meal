'use client'

import React, { useState } from 'react'

const KitchenDashboard: React.FC = () => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [mealType, setMealType] = useState('breakfast')
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/aggregate-meals?date=${date}&mealType=${mealType}`)
      const result = await response.json()

      if (response.ok) {
        setData(result)
      } else {
        setError(result.error || 'Failed to fetch data')
      }
    } catch (err) {
      setError('Network error')
    } finally {
      setLoading(false)
    }
  }

  const formatLabel = (key: string): string => {
    return key
      .replace(/_/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase())
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1 style={{ marginBottom: '20px', color: '#111' }}>Kitchen Dashboard</h1>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontWeight: 'bold', color: '#888' }}>
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: '4px',
              border: '1px solid #ccc',
              fontSize: '14px',
              color: '#555',
              backgroundColor: '#fff',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontWeight: 'bold', color: '#888' }}>
            Meal Type
          </label>
          <select
            value={mealType}
            onChange={(e) => setMealType(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: '4px',
              border: '1px solid #ccc',
              fontSize: '14px',
              color: '#555',
              backgroundColor: '#fff',
            }}
          >
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button
            onClick={fetchData}
            disabled={loading}
            style={{
              padding: '8px 24px',
              borderRadius: '4px',
              border: 'none',
              backgroundColor: '#0070f3',
              color: 'white',
              fontSize: '14px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Loading...' : 'Generate Report'}
          </button>
        </div>
      </div>

      {error && (
        <div style={{ padding: '12px', backgroundColor: '#fee', color: '#c00', borderRadius: '4px', marginBottom: '16px' }}>
          {error}
        </div>
      )}

      {data && (
        <div>
          <div style={{
            padding: '16px',
            backgroundColor: '#f5f5f5',
            borderRadius: '8px',
            marginBottom: '24px',
          }}>
            <h2 style={{ margin: '0 0 8px 0', color: '#111' }}>
              {mealType.charAt(0).toUpperCase() + mealType.slice(1)} - {date}
            </h2>
            <p style={{ margin: 0, fontSize: '18px', color: '#333' }}>
              <strong>Total Orders:</strong> {data.totalOrders}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
            
            {Object.keys(data.aggregation).length > 0 && (
              <div style={{ flex: '1', minWidth: '300px' }}>
                <h3 style={{ color: '#111' }}>Ingredient Summary</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#333' }}>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #222', color: '#fff' }}>
                        Item
                      </th>
                      <th style={{ padding: '12px', textAlign: 'right', borderBottom: '2px solid #222', color: '#fff' }}>
                        Quantity
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(data.aggregation)
                      .sort(([, a], [, b]) => (b as number) - (a as number))
                      .map(([key, value]) => (
                        <tr key={key} style={{ backgroundColor: '#fff' }}>
                          <td style={{ padding: '10px 12px', borderBottom: '1px solid #eee', color: '#555' }}>
                            {formatLabel(key)}
                          </td>
                          <td style={{ padding: '10px 12px', textAlign: 'right', borderBottom: '1px solid #eee', fontWeight: 'bold', color: '#333' }}>
                            {value as number}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}

            {data.orders.length > 0 && (
              <div style={{ flex: '2', minWidth: '400px' }}>
                <h3 style={{ color: '#111' }}>Individual Orders</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#333' }}>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #222', color: '#fff' }}>
                        Resident
                      </th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #222', color: '#fff' }}>
                        Room
                      </th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #222', color: '#fff' }}>
                        Station
                      </th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #222', color: '#fff' }}>
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.orders.map((order: any) => (
                      <tr key={order.id} style={{ backgroundColor: '#fff' }}>
                        <td style={{ padding: '10px 12px', borderBottom: '1px solid #eee', color: '#555' }}>
                          {order.resident?.name || 'Unknown'}
                        </td>
                        <td style={{ padding: '10px 12px', borderBottom: '1px solid #eee', color: '#555' }}>
                          {order.resident?.room || '-'}
                        </td>
                        <td style={{ padding: '10px 12px', borderBottom: '1px solid #eee', color: '#555' }}>
                          {order.resident?.station || '-'}
                        </td>
                        <td style={{ padding: '10px 12px', borderBottom: '1px solid #eee' }}>
                          <span style={{
                            padding: '4px 8px',
                            borderRadius: '4px',
                            backgroundColor: order.status === 'prepared' ? '#d4edda' : '#fff3cd',
                            color: order.status === 'prepared' ? '#155724' : '#856404',
                          }}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </div>

          {data.totalOrders === 0 && (
            <p style={{ color: '#666' }}>No orders found for this date and meal type.</p>
          )}
        </div>
      )}
    </div>
  )
}

export default KitchenDashboard