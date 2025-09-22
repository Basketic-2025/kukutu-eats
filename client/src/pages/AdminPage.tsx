import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { OrderStatus } from '@kukuku/types'
import { ArrowUpRight, RefreshCcw } from 'lucide-react'

import { EmptyState } from '../components/ui/EmptyState'
import { useAuth } from '../features/auth/AuthProvider'
import { useAdminMetrics, useAdminOrders, useAdminUpdateOrderStatus } from '../hooks/useOrdersData'

const statuses: OrderStatus[] = ['PENDING_PAYMENT', 'PAID', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED']

export default function AdminPage() {
  const { user, isLoading: authLoading } = useAuth()
  const [statusFilter, setStatusFilter] = useState<OrderStatus | undefined>()
  const ordersQuery = useAdminOrders({ status: statusFilter })
  const metricsQuery = useAdminMetrics()
  const updateStatus = useAdminUpdateOrderStatus()

  const orders = ordersQuery.data ?? []
  const totals = useMemo(() => metricsQuery.data, [metricsQuery.data])

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <p className="text-lg text-slate-600">Loading...</p>
      </div>
    )
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Admins only"
          description="You need elevated permissions to access the kitchen dashboard."
          action={<Link to="/" className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white">Back home</Link>}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-charcoal sm:text-4xl">Kitchen control centre</h1>
          <p className="text-sm text-slate-500">Monitor prep flow, delivery statuses, and tasty revenue.</p>
        </div>
        <button
          onClick={() => {
            ordersQuery.refetch()
            metricsQuery.refetch()
          }}
          className="inline-flex items-center gap-2 rounded-full border border-brand/40 px-4 py-2 text-sm font-semibold text-brand hover:bg-brand/10"
        >
          <RefreshCcw className="h-4 w-4" /> Refresh
        </button>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="Total orders"
          value={totals?.totalOrders ?? '—'}
          description="Lifetime placed"
        />
        <MetricCard
          label="Paid orders"
          value={totals?.paidOrders ?? '—'}
          description="Awaiting prep/delivery"
        />
        <MetricCard
          label="Revenue (KES)"
          value={totals?.revenue ? totals.revenue.toLocaleString() : '—'}
          description="Includes paid & delivered"
        />
      </section>

      <section className="rounded-4xl bg-white p-6 shadow-lifted">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-charcoal">Live orders</h2>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setStatusFilter(undefined)}
              className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wide ${
                statusFilter ? 'bg-slate-100 text-slate-500' : 'bg-brand text-white shadow-lifted'
              }`}
            >
              All
            </button>
            {statuses.map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wide ${
                  statusFilter === status ? 'bg-brand text-white shadow-lifted' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {status.replaceAll('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {ordersQuery.isLoading && <p className="mt-6 text-sm text-slate-500">Loading orders…</p>}

        {!ordersQuery.isLoading && orders.length === 0 && (
          <div className="mt-6">
            <EmptyState
              title="No orders in this lane (for now)"
              description="As soon as new orders drop, they&apos;ll appear here."
            />
          </div>
        )}

        {!ordersQuery.isLoading && orders.length > 0 && (
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wider text-slate-500">
                  <th className="py-3">Order</th>
                  <th className="py-3">Customer</th>
                  <th className="py-3">Items</th>
                  <th className="py-3">Total</th>
                  <th className="py-3">Status</th>
                  <th className="py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-4 font-semibold text-charcoal">#{order.id.slice(-6)}</td>
                    <td className="py-4 text-slate-600">{order.address.line1}</td>
                    <td className="py-4 text-slate-600">{order.items.map((item) => `${item.qty}× ${item.name}`).join(', ')}</td>
                    <td className="py-4 font-semibold text-charcoal">KES {order.total.toLocaleString()}</td>
                    <td className="py-4">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
                        {order.status.replaceAll('_', ' ')}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        {nextStatuses(order.status).map((nextStatus) => (
                          <button
                            key={nextStatus}
                            onClick={() => updateStatus.mutate({ orderId: order.id, status: nextStatus })}
                            className="inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white hover:bg-brand-dark"
                          >
                            {nextStatus.replaceAll('_', ' ')} <ArrowUpRight className="h-3 w-3" />
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

const MetricCard = ({ label, value, description }: { label: string; value: number | string; description: string }) => (
  <div className="rounded-4xl bg-white p-6 shadow-lifted">
    <p className="text-xs uppercase tracking-wider text-slate-500">{label}</p>
    <p className="mt-3 text-3xl font-semibold text-charcoal">{value}</p>
    <p className="text-xs text-slate-400">{description}</p>
  </div>
)

const orderFlow: Record<OrderStatus, OrderStatus[]> = {
  PENDING_PAYMENT: ['PAID'],
  PAID: ['PREPARING'],
  PREPARING: ['OUT_FOR_DELIVERY'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: []
}

const nextStatuses = (status: OrderStatus) => orderFlow[status] ?? []
