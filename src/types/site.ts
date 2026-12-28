// ---------------------------------------------------------------------
// What the database's site_* functions send back. The names match the
// database columns, so they are snake_case.
// (The functions are in the admin-panel repository:
//  supabase/migrations/20261226000100_customer_website.sql)
// ---------------------------------------------------------------------

export type CarCategory = "economy" | "compact" | "midsize" | "suv" | "van" | "luxury";
export type Transmission = "automatic" | "manual";
export type FuelType = "petrol" | "diesel" | "hybrid" | "electric";

// One day's opening hours. weekday: 1 = Monday ... 7 = Sunday.
// opens_at / closes_at are null when the branch is closed that day.
export interface BranchDay {
  weekday: number;
  opens_at: string | null;
  closes_at: string | null;
}

// site_branches()
export interface Branch {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string | null;
  email: string | null;
  // Free text the branch wrote, e.g. "Public holidays 9-3".
  opening_hours: string | null;
  // Can cars be returned when the branch is closed?
  after_hours_return: boolean;
  // Extra charge to return a car here when it was picked up elsewhere.
  one_way_fee: number;
  hours: BranchDay[];
  car_count: number;
}

// site_cars()
export interface CarSummary {
  id: string;
  make: string;
  model: string;
  year: number;
  color: string | null;
  seats: number;
  category: CarCategory;
  transmission: Transmission;
  fuel_type: FuelType;
  daily_rate: number;
  image_url: string | null;
  branch_id: string;
  branch_name: string;
  branch_city: string;
  insurance_cover: string | null;
  // What the customer pays at most if the car is damaged.
  insurance_excess: number | null;
}

// A time the car is already booked (no details about who booked it).
export interface BookedPeriod {
  from: string;
  to: string;
}

// site_car()
export interface CarDetails {
  id: string;
  make: string;
  model: string;
  year: number;
  color: string | null;
  seats: number;
  category: CarCategory;
  transmission: Transmission;
  fuel_type: FuelType;
  daily_rate: number;
  image_url: string | null;
  insurance_cover: string | null;
  insurance_excess: number | null;
  branch: {
    id: string;
    name: string;
    city: string;
    address: string;
    phone: string | null;
    after_hours_return: boolean;
  };
  booked: BookedPeriod[];
}

// site_quote(): the price before booking, and anything that stops it.
export interface Quote {
  rental_days: number;
  daily_rate: number;
  base_daily_rate: number;
  // Which pricing rules changed the price, e.g. "Weekend +10%".
  pricing_note: string | null;
  rental_total: number;
  one_way_fee: number;
  total: number;
  tax_included: number;
  // Why it can't be booked as it is (empty when it can).
  problems: string[];
  can_book: boolean;
}

// site_region(): where the business is (see lib/region.ts).
export interface Region {
  // ISO 3166, e.g. "GB".
  country_code: string;
  // ISO 4217, e.g. "GBP".
  currency_code: string;
  // IANA, e.g. "Europe/London".
  time_zone: string;
  distance_unit: "km" | "mi";
  // "GST", "VAT"... The rate is a percentage; 0 = no tax.
  tax_name: string;
  tax_rate: number;
  // "ABN", "VAT number"...
  tax_number_label: string;
  // Typical prices per day of the cars on the website, low to high.
  daily_rate_levels: number[];
}

// site_rental_terms()
export interface RentalTerms {
  agreement_version: string;
  agreement_text: string;
  minimum_driver_age: number;
  // In the business's distance unit; 0 = unlimited.
  daily_km_allowance: number;
  extra_km_fee: number;
  late_grace_minutes: number;
  cleaning_fee: number;
  refuel_fee_per_percent: number;
  tax_rate: number;
  business_name: string;
  business_tax_number: string | null;
  business_address: string | null;
  business_email: string | null;
  business_phone: string | null;
  // Named on the legal pages; null = not set.
  privacy_law_name: string | null;
  privacy_regulator_name: string | null;
  privacy_regulator_url: string | null;
  consumer_law_name: string | null;
  consumer_regulator_name: string | null;
  consumer_regulator_url: string | null;
}

// ---------------------------------------------------------------------
// The signed-in customer
// ---------------------------------------------------------------------

// active: can do everything. suspended: "on hold", can look and cancel.
// banned: the account is closed.
export type AccountStatus = "active" | "suspended" | "banned";
export type VerificationStatus = "unverified" | "pending" | "verified" | "rejected";
export type DocumentType = "driving_license" | "passport" | "national_id";

export interface LatestVerification {
  id: string;
  status: "pending" | "approved" | "rejected";
  document_type: DocumentType;
  rejection_reason: string | null;
  created_at: string;
  reviewed_at: string | null;
  file_count: number;
}

// site_my_profile()
export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  city: string | null;
  status: AccountStatus;
  verification_status: VerificationStatus;
  licence_number: string | null;
  licence_state: string | null;
  licence_expiry: string | null;
  date_of_birth: string | null;
  created_at: string;
  inbox_read_at: string | null;
  latest_verification: LatestVerification | null;
}

// ---------------------------------------------------------------------
// Bookings
// ---------------------------------------------------------------------
export type BookingStatus =
  | "pending"
  | "confirmed"
  | "active"
  | "completed"
  | "cancelled"
  | "no_show";

export interface BookingBranch {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string | null;
}

// Money of one booking, added up by the database.
export interface BookingMoney {
  rental_price: number;
  rental_paid: number;
  // More than 0: still to pay for the rental.
  rental_owed: number;
  charges_due: number;
  charges_paid: number;
  // More than 0: extra charges still to pay.
  charges_owed: number;
  deposit_taken: number;
  refunded: number;
}

// site_my_bookings() (one item) and the top of site_my_booking().
export interface BookingSummary {
  id: string;
  booking_number: string;
  status: BookingStatus;
  source: "desk" | "website";
  pickup_at: string;
  return_at: string;
  rental_days: number;
  daily_rate: number;
  base_daily_rate: number | null;
  pricing_note: string | null;
  discount_amount: number;
  total_amount: number;
  deposit_amount: number;
  cancel_reason: string | null;
  picked_up_at: string | null;
  returned_at: string | null;
  cancelled_at: string | null;
  agreement_version: string | null;
  agreement_signed_name: string | null;
  agreement_signed_at: string | null;
  created_at: string;
  can_cancel: boolean;
  car: {
    id: string;
    make: string;
    model: string;
    year: number;
    category: CarCategory;
    transmission: Transmission;
    seats: number;
    image_url: string | null;
    plate_number: string;
  };
  pickup_branch: BookingBranch;
  return_branch: BookingBranch;
  money: BookingMoney;
}

export interface BookingCharge {
  id: string;
  kind: string;
  description: string;
  amount: number;
  waived: boolean;
  created_at: string;
}

export interface BookingPayment {
  id: string;
  kind: "rental" | "deposit" | "extra_charge" | "refund";
  method: "card" | "cash" | "bank_transfer" | "deposit";
  amount: number;
  status: "pending" | "paid" | "failed";
  paid_at: string | null;
  receipt_number: string | null;
  created_at: string;
}

export interface BookingInvoice {
  id: string;
  invoice_number: string;
  status: "issued" | "void";
  issued_at: string;
  total: number;
  tax_name: string;
  tax_amount: number;
  // The currency it was issued in.
  currency_code: string;
  amount_paid: number;
}

export interface Fine {
  id: string;
  offence_at: string;
  offence_type: string;
  issuer: string;
  notice_number: string;
  amount: number;
  due_date: string | null;
  status: string;
}

// site_my_booking()
export interface BookingDetails extends BookingSummary {
  charges: BookingCharge[];
  payments: BookingPayment[];
  invoices: BookingInvoice[];
  fines: Fine[];
}

// One line on an invoice (as the admin panel issues them).
export interface InvoiceLine {
  description: string;
  amount: number;
}

// site_my_invoice()
export interface Invoice {
  id: string;
  invoice_number: string;
  status: "issued" | "void";
  issued_at: string;
  business_name: string;
  tax_number_label: string;
  business_tax_number: string | null;
  business_address: string | null;
  customer_name: string;
  customer_email: string;
  lines: InvoiceLine[];
  total: number;
  tax_name: string;
  tax_rate: number;
  tax_amount: number;
  // The currency it was issued in.
  currency_code: string;
  amount_paid: number;
  void_reason: string | null;
  voided_at: string | null;
  booking_id: string;
  booking_number: string;
}

// ---------------------------------------------------------------------
// Help, messages and fines
// ---------------------------------------------------------------------

// site_my_complaints()
export interface Complaint {
  id: string;
  title: string;
  description: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  resolution_note: string | null;
  resolved_at: string | null;
  created_at: string;
  car: { make: string; model: string };
  booking_number: string | null;
}

// site_my_questions()
export interface Question {
  id: string;
  subject: string;
  message: string;
  status: "open" | "answered" | "closed";
  answer: string | null;
  answered_at: string | null;
  created_at: string;
  car: { id: string; make: string; model: string } | null;
}

// site_my_inbox()
export interface InboxMessage {
  id: string;
  title: string;
  body: string;
  sent_at: string;
  is_new: boolean;
  // The booking the message is about. null for other messages, and
  // missing until the admin panel's booking_messages migration is applied.
  booking_id?: string | null;
}

// site_my_fines()
export interface MyFine extends Fine {
  booking_id: string | null;
  booking_number: string | null;
  car: { make: string; model: string; plate_number: string };
}
