import { useState, type FormEvent } from "react"
import { isAxiosError } from "axios"
import { HousePanel } from "./HousePanel"
import {
  usePostContact,
  type ContactMessageTypes,
} from "../Hooks/usePostQueries"

const EMPTY: ContactMessageTypes = {
  name: "",
  email: "",
  message: "",
  website: "",
}

const fieldClass =
  "w-full rounded border-2 border-[#2b1a10] bg-[#fff8e8] px-3 py-2 text-base text-[#3a2416] placeholder:text-[#a08468] focus-visible:border-[#7a4a2a] focus-visible:ring-2 focus-visible:ring-[#f6c445] focus-visible:outline-none aria-invalid:border-[#b3261e]"

const fieldErrors = (
  error: unknown
): Partial<Record<keyof ContactMessageTypes, string>> => {
  if (!isAxiosError(error) || error.response?.status !== 422) return {}
  const errors: Record<string, string[]> = error.response.data?.errors ?? {}
  return Object.fromEntries(
    Object.entries(errors).map(([field, messages]) => [field, messages[0]])
  )
}

export function ContactPanel({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState<ContactMessageTypes>(EMPTY)
  const { mutate, isPending, isSuccess, isError, error, reset } =
    usePostContact()
  const errors = fieldErrors(error)
  const generalError = isError && Object.keys(errors).length === 0

  const update =
    (field: keyof ContactMessageTypes) =>
    (event: { target: { value: string } }) =>
      setForm((current) => ({ ...current, [field]: event.target.value }))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    mutate(form)
  }

  return (
    <HousePanel title="Contact me" onClose={onClose}>
      {isSuccess ? (
        <div className="flex flex-col items-center gap-4 px-6 py-10 text-center">
          <p className="font-pixel text-2xl font-medium">Message sent!</p>
          <p className="max-w-72 text-sm">
            Thanks for writing. I'll get back to you at the email you left.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setForm(EMPTY)
                reset()
              }}
              className={secondaryButton}
            >
              Send another
            </button>
            <button type="button" onClick={onClose} className={primaryButton}>
              Back to the house
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={submit}
          noValidate
          className="flex flex-col gap-4 p-4 sm:p-5"
        >
          <p className="text-sm">
            Have a project in mind or just want to say hi? Leave a message and
            I'll write back.
          </p>

          <label className="flex flex-col gap-1">
            <span className="font-pixel text-sm font-bold uppercase">
              Your name
            </span>
            <input
              autoFocus
              required
              maxLength={100}
              autoComplete="name"
              value={form.name}
              onChange={update("name")}
              aria-invalid={!!errors.name}
              className={fieldClass}
            />
            {errors.name && (
              <span className="text-xs text-[#b3261e]">{errors.name}</span>
            )}
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-pixel text-sm font-bold uppercase">
              Your email
            </span>
            <input
              required
              type="email"
              maxLength={255}
              autoComplete="email"
              value={form.email}
              onChange={update("email")}
              aria-invalid={!!errors.email}
              className={fieldClass}
            />
            {errors.email && (
              <span className="text-xs text-[#b3261e]">{errors.email}</span>
            )}
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-pixel text-sm font-bold uppercase">
              Message
            </span>
            <textarea
              required
              rows={5}
              maxLength={5000}
              value={form.message}
              onChange={update("message")}
              aria-invalid={!!errors.message}
              className={`${fieldClass} resize-y`}
            />
            {errors.message && (
              <span className="text-xs text-[#b3261e]">{errors.message}</span>
            )}
          </label>

          <input
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={form.website}
            onChange={update("website")}
            className="absolute -left-[9999px] h-0 w-0 opacity-0"
          />

          {generalError && (
            <p
              role="alert"
              className="rounded border-2 border-[#b3261e] bg-[#fbe3df] px-3 py-2 text-sm text-[#7a1712]"
            >
              The message didn't go through. Please try again in a moment.
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className={primaryButton}
            >
              {isPending ? "Sending…" : "Send message"}
            </button>
          </div>
        </form>
      )}
    </HousePanel>
  )
}

const buttonBase =
  "rounded border-2 border-[#2b1a10] px-4 py-2 font-pixel text-sm font-bold uppercase shadow-[0_3px_0_#2b1a10] focus-visible:ring-2 focus-visible:ring-[#f6c445] focus-visible:outline-none active:translate-y-px disabled:opacity-60"
const primaryButton = `${buttonBase} bg-[#4a8a57] text-[#f6e7c8] hover:bg-[#559863]`
const secondaryButton = `${buttonBase} bg-[#e2c99a] text-[#3a2416] hover:bg-[#ead5ac]`

export default ContactPanel
