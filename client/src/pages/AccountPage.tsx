import { Link } from 'react-router-dom'

import { EmptyState } from '../components/ui/EmptyState'
import { useAuth } from '../features/auth/AuthProvider'
import { useMyOrders } from '../hooks/useOrdersData'

const statusColor: Record<string, string> = {
  PENDING_PAYMENT: 'bg-slate-200 text-slate-600',
  PAID: 'bg-brand/10 text-brand',
  PREPARING: 'bg-amber-100 text-amber-700',
  OUT_FOR_DELIVERY: 'bg-blue-100 text-blue-700',
  DELIVERED: 'bg-emerald-100 text-emerald-700'
}

export default function AccountPage() {
  const { user, logout, isLoading: authLoading } = useAuth()
  const { data: orders, isLoading: ordersLoading, error } = useMyOrders()

  // Handle loading state
  if (authLoading || ordersLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <p className="text-lg text-slate-600">Loading...</p>
      </div>
    )
  }

  // Handle connection error
  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Unable to connect to server"
          description="Please check your internet connection and try again."
          action={<Link to="/" className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white">Return home</Link>}
        />
      </div>
    )
  }

  // Handle not logged in state
  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Sign in to view your account"
          description="Track orders, update delivery details, and manage saved addresses."
          action={<Link to="/" className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white">Go home</Link>}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <section className="flex flex-col gap-4 rounded-4xl bg-white p-6 shadow-lifted sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-charcoal">
            Hey {user?.name ? user.name.split(' ')[0] : 'there'} 👋
          </h1>
          <p className="text-sm text-slate-500">{user?.email}</p>
        </div>
        <button onClick={logout} className="rounded-full border border-brand/40 px-4 py-2 text-sm font-semibold text-brand hover:bg-brand/10">
          Sign out
        </button>
      </section>

      <section className="rounded-4xl bg-white p-6 shadow-lifted">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-charcoal">Recent orders</h2>
          <Link to="/menu" className="text-sm font-semibold text-brand hover:text-brand-dark">
            Order again
          </Link>
        </div>

        {ordersLoading && <p className="mt-6 text-sm text-slate-500">Loading your delicious history…</p>}

        {!ordersLoading && (!orders || orders.length === 0) && (
          <div className="mt-6">
            <EmptyState
              title="You haven&apos;t placed an order yet."
              description="Browse the menu to add your first feast."
              action={<Link to="/menu" className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white">Explore menu</Link>}
            />
          </div>
        )}

        {!ordersLoading && orders && orders.length > 0 && (
          <div className="mt-6 space-y-4">
            {orders.map((order) => (
              <article key={order.id} className="rounded-3xl border border-slate-200 p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-500">Order #{order.id.slice(-6)}</p>
                    <p className="text-sm text-slate-500">Placed {new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                  <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${statusColor[order.status] ?? 'bg-slate-100 text-slate-600'}`}>
                    {order.status.replaceAll('_', ' ')}
                  </span>
                </div>
                <div className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                  <ul className="space-y-1">
                    {order.items.map((item) => (
                      <li key={item.menuItemId}>
                        {item.qty}× {item.name} · KES {(item.unitPrice * item.qty).toLocaleString()}
                      </li>
                    ))}
                  </ul>
                  <div className="space-y-1">
                    <p><span className="font-semibold text-charcoal">Delivered to:</span> {order.address.line1}, {order.address.city}</p>
                    <p><span className="font-semibold text-charcoal">Total paid:</span> KES {order.total.toLocaleString()}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
