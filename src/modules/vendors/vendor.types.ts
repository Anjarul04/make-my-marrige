export type VendorPaymentSummary = {
  id: string;
  amountMinor: number;
  paidOn: string;
  paymentMethod?: "upi_bank_transfer" | "cheque" | "card" | "cash";
  note: string;
};

export type VendorSummary = {
  id: string;
  name: string;
  category: string;
  contactPerson: string;
  phone: string;
  email: string;
  bookingStatus: "pending" | "confirmed" | "cancelled";
  allEvents: boolean;
  eventIds: string[];
  eventNames: string;
  bookingDate: string;
  serviceDate: string;
  agreedAmountMinor: number;
  amountPaidMinor: number;
  balanceMinor: number;
  payments: VendorPaymentSummary[];
  address: string;
  notes: string;
  createdAt: string;
};
