## Plan: Booking Workflow Completion

TL;DR - Enhance the existing booking workflow by adding precise availability calendar checks, passing the best booking unit to the backend, and adding a minimal renter payment action UI for pending bookings.

**Steps**

1. Update API/types support
   - Add `AvailabilityCalendarDay` / `AvailabilityCalendar` types to `src/types/api.ts`.
   - Add `BookingPaymentUpdateDto` type and optional booking payment fields (`paymentStatus`, `depositAmount`, `paymentReference`) to `src/types/api.ts`.
   - Add `getAvailabilityCalendar` in `src/api/listings.ts` for `GET /listings/{id}/availability/calendar?startAt=...&endAt=...`.
   - Add `updateBookingPayment` in `src/api/bookings.ts` for `POST /bookings/{bookingId}/payment`.

2. Improve booking request UX in `src/app/book/[id].tsx`
   - Keep existing blocked-range fetch, but add calendar availability fetch for selected start/end.
   - Disable booking when any day in the requested range is unavailable and show a clear warning.
   - Use `bookingPreview.unit` as `unitPreference` in `createBooking` instead of omitting it.
   - Preserve professional UX with consistent error messages, loading states, and a disabled action button.

3. Add renter payment action UI in `src/app/booking/[id].tsx`
   - Display payment status, deposit amount, and payment reference if present.
   - Add a minimal action button for the renter to update payment to HOLD or PAID when booking is pending.
   - Keep the interaction simple and consistent with the rest of the booking details screen.

4. Maintain existing owner flows
   - Leave accept/decline/cancel actions intact on `src/app/booking/[id].tsx`.
   - Ensure query invalidation remains correct after status changes.

5. Verification
   - Confirm the booking page still loads listing details and blocked dates.
   - Select a date range and verify the new calendar availability check works.
   - Submit a booking request and ensure the request body includes `unitPreference`.
   - Confirm the booking details screen shows payment fields and the new action button if applicable.

**Relevant files**

- `src/types/api.ts` — booking and availability type definitions.
- `src/api/listings.ts` — add availability calendar endpoint.
- `src/api/bookings.ts` — add payment update endpoint.
- `src/app/book/[id].tsx` — booking creation UX and availability validation.
- `src/app/booking/[id].tsx` — booking details actions and payment UI.

**Decisions**

- Do not change accept/decline/cancel logic; those flows are already implemented.
- Add payment endpoint/UI support only for a minimal, professional renter workflow.
- Keep the booking request page focused and avoid a complex payment experience for now.

**Further Considerations**

1. Confirm the exact response shape for `/availability/calendar` if it differs from a date/boolean list.
2. Confirm the backend fields returned for payment status, deposit amount, and payment reference.
