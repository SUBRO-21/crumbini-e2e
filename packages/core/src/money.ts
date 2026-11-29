const whole = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0,
})
const exact = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2,
})

/** Formats integer paise as rupees; paise are shown only when there are some. */
export function formatMoney(paise: number): string {
  return (paise % 100 === 0 ? whole : exact).format(paise / 100)
}
