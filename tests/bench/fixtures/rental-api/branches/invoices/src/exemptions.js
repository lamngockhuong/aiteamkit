// Customers who pay no VAT: schools, churches, the municipality. Each has a certificate.

export function isExempt(customer, day) {
  return customer.vatExempt === true && day <= customer.exemptUntil;
}
