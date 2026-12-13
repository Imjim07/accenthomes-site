export interface BookingPayload {
  aptId: string;
  aptName: string;
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  rent: number;
  caution: number;
  total: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  paystackRef: string;
}

export interface CreateBookingSuccess {
  success: true;
  bookingId: string;
}

export interface CreateBookingError {
  error: string;
}
