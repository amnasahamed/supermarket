export const formatINR = (value: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
};

export const formatCompactINR = (value: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
};

export const normalizePhoneForWhatsApp = (phone: string): string => {
  return phone.replace(/\D/g, '');
};

export const formatOrderId = (id: string): string => {
  return id.slice(-6).toUpperCase();
};

export const paymentMethodLabels: Record<string, string> = {
  upi: 'UPI',
  cash: 'Cash on delivery',
  card: 'Card',
  pay_later: 'Khata / Pay later',
};

export const paymentStatusLabels: Record<string, string> = {
  pending: 'Pending',
  paid: 'Paid',
  partially_paid: 'Partially paid',
};

export const deliveryTypeLabels: Record<string, string> = {
  delivery: 'Home delivery',
  pickup: 'Store pickup',
};

export const orderStatusLabels: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  packed: 'Packed',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};
