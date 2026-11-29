/**
 * Part A has nowhere to keep an email address, so nothing is reported as saved.
 * Part B saves the sign-up in the backend and returns { saved: true }.
 */
export async function subscribe(_email: string): Promise<{ saved: boolean }> {
  return { saved: false }
}
