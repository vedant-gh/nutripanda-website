'use client'

import { useRef, useState } from 'react'
import { validateEmail, validatePhone, validatePincode } from '@/lib/utils/validators'
import { trackCheckoutFieldCompleted, trackCheckoutFormError } from '@/lib/posthog/events'
import { formatPrice } from '@/lib/utils/format'
import { INDIAN_STATES } from '@/lib/utils/constants'
import { Loader2, Lock, Package } from 'lucide-react'

export interface CheckoutFormData {
  name: string
  email: string
  phone: string
  whatsappOptIn: boolean
  addressLine1: string
  addressLine2: string
  city: string
  state: string
  pincode: string
}

interface CheckoutFormProps {
  onSubmit: (data: CheckoutFormData) => void
  isLoading: boolean
  paymentMethod: 'prepaid' | 'cod'
  onPaymentMethodChange: (method: 'prepaid' | 'cod') => void
  codFee: number // in paise; ₹20 = 2000
  total: number // in paise, for the chosen payment method
}

type FormErrors = Partial<Record<keyof CheckoutFormData, string>>

export default function CheckoutForm({
  onSubmit,
  isLoading,
  paymentMethod,
  onPaymentMethodChange,
  codFee,
  total,
}: CheckoutFormProps) {
  const [form, setForm] = useState<CheckoutFormData>({
    name: '',
    email: '',
    phone: '',
    whatsappOptIn: false,
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const formRef = useRef<HTMLFormElement>(null)
  const trackedFields = useRef(new Set<string>())

  // Records that a field was filled, never its value.
  function handleBlur(e: React.FocusEvent<HTMLFormElement>) {
    const { name, value, type } = e.target as unknown as HTMLInputElement
    if (!name || type === 'checkbox' || !value.trim() || trackedFields.current.has(name)) return
    trackedFields.current.add(name)
    trackCheckoutFieldCompleted(name)
  }

  function validate(): FormErrors {
    const errs: FormErrors = {}
    if (!form.name.trim()) errs.name = 'Name is required'
    if (!form.email.trim()) errs.email = 'Email is required'
    else if (!validateEmail(form.email.trim())) errs.email = 'Enter a valid email'
    if (!form.phone.trim()) errs.phone = 'Phone number is required'
    else if (!validatePhone(form.phone.trim())) errs.phone = 'Enter a valid 10-digit phone number'
    if (!form.addressLine1.trim()) errs.addressLine1 = 'Address is required'
    if (!form.city.trim()) errs.city = 'City is required'
    if (!form.state) errs.state = 'State is required'
    if (!form.pincode.trim()) errs.pincode = 'Pincode is required'
    else if (!validatePincode(form.pincode.trim())) errs.pincode = 'Enter a valid 6-digit pincode'
    return errs
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length === 0) {
      onSubmit(form)
      return
    }
    const fields = Object.keys(errs)
    trackCheckoutFormError(fields)
    formRef.current?.querySelector<HTMLElement>(`[name="${fields[0]}"]`)?.focus()
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    if (errors[name as keyof CheckoutFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const inputClass =
    'w-full border-0 border-b-2 border-[#121212]/40 bg-transparent px-0 py-3 text-base text-[#121212] placeholder-[#777] outline-none transition-colors focus:border-[#121212] focus:ring-0'

  return (
    <form ref={formRef} onSubmit={handleSubmit} onBlur={handleBlur} className="space-y-5" noValidate>
      <h2 className="mb-3 text-[20px] font-extrabold uppercase tracking-[0.02em]">Customer Details</h2>

      {/* Name */}
      <div>
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Full Name *"
          aria-label="Full name"
          autoComplete="name"
          className={inputClass}
        />
        {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
      </div>

      {/* Email */}
      <div>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Email Address *"
          aria-label="Email address"
          autoComplete="email"
          className={inputClass}
        />
        {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
      </div>

      {/* Phone */}
      <div>
        <input
          type="tel"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="Phone Number (10 digits) *"
          aria-label="Phone number, 10 digits"
          autoComplete="tel-national"
          inputMode="numeric"
          maxLength={10}
          className={inputClass}
        />
        {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
      </div>

      {/* WhatsApp opt-in */}
      <label className="relative flex min-h-[44px] cursor-pointer items-center gap-3">
        {/* Toggle squash: a real checkbox, drawn as a switch whose knob stretches while pressed. */}
        <input
          type="checkbox"
          name="whatsappOptIn"
          checked={form.whatsappOptIn}
          onChange={handleChange}
          className="peer sr-only"
        />
        <span aria-hidden className="np-switch relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-[1.5px] border-[#121212] bg-white transition-colors peer-checked:bg-[#12BC00] peer-focus-visible:ring-2 peer-focus-visible:ring-[#121212] peer-focus-visible:ring-offset-2">
          <span className="np-switch-knob absolute left-[2px] h-[18px] w-[18px] rounded-full bg-[#121212] " />
        </span>
        <span className="text-sm text-[#3d3d3d]">Send order updates on WhatsApp</span>
      </label>

      <div className="pt-4">
        <h2 className="mb-3 text-[20px] font-extrabold uppercase tracking-[0.02em]">Shipping Address</h2>
      </div>

      {/* Address Line 1 */}
      <div>
        <input
          type="text"
          name="addressLine1"
          value={form.addressLine1}
          onChange={handleChange}
          placeholder="Address Line 1 *"
          aria-label="Address line 1"
          autoComplete="address-line1"
          className={inputClass}
        />
        {errors.addressLine1 && <p className="mt-1 text-xs text-red-500">{errors.addressLine1}</p>}
      </div>

      {/* Address Line 2 */}
      <div>
        <input
          type="text"
          name="addressLine2"
          value={form.addressLine2}
          onChange={handleChange}
          placeholder="Address Line 2 (optional)"
          aria-label="Address line 2, optional"
          autoComplete="address-line2"
          className={inputClass}
        />
      </div>

      {/* City + Pincode row */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <input
            type="text"
            name="city"
            value={form.city}
            onChange={handleChange}
            placeholder="City *"
            aria-label="City"
            autoComplete="address-level2"
            className={inputClass}
          />
          {errors.city && <p className="mt-1 text-xs text-red-500">{errors.city}</p>}
        </div>
        <div>
          <input
            type="text"
            name="pincode"
            value={form.pincode}
            onChange={handleChange}
            placeholder="Pincode *"
            aria-label="Pincode"
            autoComplete="postal-code"
            inputMode="numeric"
            maxLength={6}
            className={inputClass}
          />
          {errors.pincode && <p className="mt-1 text-xs text-red-500">{errors.pincode}</p>}
        </div>
      </div>

      {/* State dropdown */}
      <div>
        <select
          name="state"
          aria-label="State"
          autoComplete="address-level1"
          value={form.state}
          onChange={handleChange}
          className={`${inputClass} ${!form.state ? 'text-[#666]' : ''} cursor-pointer`}
        >
          <option value="" disabled>Select State *</option>
          {INDIAN_STATES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        {errors.state && <p className="mt-1 text-xs text-red-500">{errors.state}</p>}
      </div>

      {/* Payment Method */}
      <div className="pt-4">
        <h2 className="mb-3 text-[20px] font-extrabold uppercase tracking-[0.02em]">Payment Method</h2>
      </div>

      <div className="space-y-3">
        {/* Prepaid */}
        <button
          type="button"
          onClick={() => onPaymentMethodChange('prepaid')}
          aria-pressed={paymentMethod === 'prepaid'}
          className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
            paymentMethod === 'prepaid'
              ? 'border-[#12BC00] ring-1 ring-[#12BC00] bg-[#c8f25a]/30'
              : 'border-[#121212]/40 hover:border-gray-400'
          }`}
        >
          <span className="flex items-center gap-3">
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                paymentMethod === 'prepaid' ? 'border-[#12BC00]' : 'border-[#121212]/40'
              }`}
            >
              {paymentMethod === 'prepaid' && (
                <span className="h-2.5 w-2.5 rounded-full bg-[#12BC00]" />
              )}
            </span>
            <span>
              <span className="block text-sm font-semibold text-[#121212]">Pay Online</span>
              <span className="block text-xs text-[#555]">UPI · Cards · Net Banking via Razorpay</span>
            </span>
          </span>
        </button>

        {/* Cash on Delivery */}
        <button
          type="button"
          onClick={() => onPaymentMethodChange('cod')}
          aria-pressed={paymentMethod === 'cod'}
          className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
            paymentMethod === 'cod'
              ? 'border-[#12BC00] ring-1 ring-[#12BC00] bg-[#c8f25a]/30'
              : 'border-[#121212]/40 hover:border-gray-400'
          }`}
        >
          <span className="flex items-center gap-3">
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                paymentMethod === 'cod' ? 'border-[#12BC00]' : 'border-[#121212]/40'
              }`}
            >
              {paymentMethod === 'cod' && (
                <span className="h-2.5 w-2.5 rounded-full bg-[#12BC00]" />
              )}
            </span>
            <span>
              <span className="block text-sm font-semibold text-[#121212]">Cash on Delivery</span>
              <span className="block text-xs text-[#555]">Pay when your order arrives</span>
            </span>
          </span>
          <span className="shrink-0 rounded-full bg-[#c8f25a] px-2.5 py-1 text-xs font-semibold text-[#121212]">
            +₹{Math.round(codFee / 100)}
          </span>
        </button>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="mt-6 flex min-h-[56px] w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] font-extrabold uppercase tracking-[0.08em] text-[#121212] hover:bg-[#b5e43f] px-6 text-[15px] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            Processing...
          </>
        ) : paymentMethod === 'cod' ? (
          <>
            <Package size={15} />
            Place COD order · {formatPrice(total)}
          </>
        ) : (
          <>
            <Lock size={15} />
            Pay {formatPrice(total)}
          </>
        )}
      </button>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[#666]">
        <Lock size={12} />
        {paymentMethod === 'cod'
          ? 'Pay in cash when your order is delivered.'
          : 'Secure checkout powered by Razorpay'}
      </p>
    </form>
  )
}
