import { Dialog, Transition } from '@headlessui/react'
import { Fragment, useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'

import { useAuth } from './AuthProvider'

const loginSchema = z.object({
  email: z.string().email({ message: 'Enter a valid email' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters' })
})

type LoginValues = z.infer<typeof loginSchema>

const signupSchema = loginSchema.extend({
  name: z.string().min(2, { message: 'Tell us your name' })
})

type SignupValues = z.infer<typeof signupSchema>

interface AuthDialogProps {
  isOpen: boolean
  onClose: () => void
  defaultMode?: 'login' | 'signup'
}

const fieldClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/40'

export const AuthDialog = ({ isOpen, onClose, defaultMode = 'login' }: AuthDialogProps) => {
  const { login, signup } = useAuth()
  const [mode, setMode] = useState<'login' | 'signup'>(defaultMode)

  const loginForm = useForm<LoginValues>({
    defaultValues: { email: '', password: '' }
  })

  const signupForm = useForm<SignupValues>({
    defaultValues: { email: '', password: '', name: '' }
  })

  const handleLogin = async (values: LoginValues) => {
    try {
      const parsed = loginSchema.parse(values)
      await login(parsed)
      toast.success('Welcome back to KUKUKU EATS!')
      loginForm.reset()
      onClose()
    } catch (error) {
      if (error instanceof z.ZodError) {
        error.issues.forEach((issue) => toast.error(issue.message))
      } else {
        toast.error('Unable to sign you in. Please check your details and try again.')
      }
    }
  }

  const handleSignup = async (values: SignupValues) => {
    try {
      const parsed = signupSchema.parse(values)
      await signup(parsed)
      toast.success('Account created! Time to feast.')
      signupForm.reset()
      onClose()
    } catch (error) {
      if (error instanceof z.ZodError) {
        error.issues.forEach((issue) => toast.error(issue.message))
      } else {
        toast.error('We hit a snag setting up your account. Try again.')
      }
    }
  }

  const switchMode = () => {
    setMode((prev) => (prev === 'login' ? 'signup' : 'login'))
  }

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-charcoal/60 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center px-4 py-8">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform rounded-3xl bg-white p-8 text-left align-middle shadow-xl">
                <Dialog.Title as="h2" className="text-2xl font-semibold text-charcoal">
                  {mode === 'login' ? 'Welcome back' : 'Create your KUKUKU crew account'}
                </Dialog.Title>
                <p className="mt-1 text-sm text-slate-600">
                  {mode === 'login'
                    ? 'Sign in to track your cravings, deliveries, and rewards.'
                    : 'Share a few details to unlock personalised bites and faster checkout.'}
                </p>

                {mode === 'login' ? (
                  <form className="mt-6 space-y-4" onSubmit={loginForm.handleSubmit(handleLogin)}>
                    <label className="block text-sm font-medium text-slate-700">
                      Email
                      <input
                        type="email"
                        autoComplete="email"
                        className={fieldClass}
                        {...loginForm.register('email')}
                      />
                    </label>
                    <label className="block text-sm font-medium text-slate-700">
                      Password
                      <input
                        type="password"
                        autoComplete="current-password"
                        className={fieldClass}
                        {...loginForm.register('password')}
                      />
                    </label>
                    <button
                      type="submit"
                      className="w-full rounded-2xl bg-brand px-4 py-3 text-sm font-semibold text-white shadow-lifted transition hover:bg-brand-dark focus:outline-none focus:ring-2 focus:ring-brand/60"
                    >
                      Sign in
                    </button>
                  </form>
                ) : (
                  <form className="mt-6 space-y-4" onSubmit={signupForm.handleSubmit(handleSignup)}>
                    <label className="block text-sm font-medium text-slate-700">
                      Name
                      <input className={fieldClass} {...signupForm.register('name')} />
                    </label>
                    <label className="block text-sm font-medium text-slate-700">
                      Email
                      <input
                        type="email"
                        autoComplete="email"
                        className={fieldClass}
                        {...signupForm.register('email')}
                      />
                    </label>
                    <label className="block text-sm font-medium text-slate-700">
                      Password
                      <input
                        type="password"
                        autoComplete="new-password"
                        className={fieldClass}
                        {...signupForm.register('password')}
                      />
                    </label>
                    <button
                      type="submit"
                      className="w-full rounded-2xl bg-brand px-4 py-3 text-sm font-semibold text-white shadow-lifted transition hover:bg-brand-dark focus:outline-none focus:ring-2 focus:ring-brand/60"
                    >
                      Sign up
                    </button>
                  </form>
                )}

                <div className="mt-6 text-center text-sm text-slate-600">
                  {mode === 'login' ? (
                    <button className="font-semibold text-brand hover:text-brand-dark" onClick={switchMode}>
                      Need an account? Join the flavour squad.
                    </button>
                  ) : (
                    <button className="font-semibold text-brand hover:text-brand-dark" onClick={switchMode}>
                      Already a member? Sign in.
                    </button>
                  )}
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}
