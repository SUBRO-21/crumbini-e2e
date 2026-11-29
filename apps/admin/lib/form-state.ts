/** What an admin action reports back to its form. */
export interface FormState {
  error?: string
  fields?: Record<string, string>
  done?: string
}
