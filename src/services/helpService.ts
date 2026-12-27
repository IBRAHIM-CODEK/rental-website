// ---------------------------------------------------------------------
// Getting help: complaints about a booking, questions, messages from
// Flux, and traffic fines.
// ---------------------------------------------------------------------
import { callSite } from "./callSite";
import { sharedRequest } from "./sharedRequest";
import type { Complaint, InboxMessage, MyFine, Question } from "@/types/site";

export function raiseComplaint(bookingId: string, title: string, description: string): Promise<string> {
  return callSite<string>("site_raise_complaint", {
    target_booking_id: bookingId,
    title: title,
    description: description,
  });
}

export function fetchMyComplaints(): Promise<Complaint[]> {
  return callSite<Complaint[]>("site_my_complaints");
}

// carId is null for a general question (not about one car).
export function askQuestion(carId: string | null, subject: string, message: string): Promise<string> {
  return callSite<string>("site_ask_question", {
    target_car_id: carId,
    subject: subject,
    message: message,
  });
}

export function fetchMyQuestions(): Promise<Question[]> {
  return callSite<Question[]>("site_my_questions");
}

// The header's bell and the Messages page ask at the same moment when
// the page opens: they share one request.
export function fetchMyInbox(): Promise<InboxMessage[]> {
  return sharedRequest("site_my_inbox", 0, () => callSite<InboxMessage[]>("site_my_inbox"));
}

// Marks every message as read.
export function markInboxRead(): Promise<void> {
  return callSite<void>("site_mark_inbox_read");
}

export function fetchMyFines(): Promise<MyFine[]> {
  return callSite<MyFine[]>("site_my_fines");
}
