# Architecture rules
- Keep fitness equations and billing calculations in `src/lib/fitness.ts` with executable unit tests so estimates and prices stay consistent across views.
- Class bookings and trial requests must go through authenticated database RPCs; clients cannot write capacity or bookings directly, preventing overbooking and forged passes.
- Serialize booking/cancellation with a session row lock and publish only aggregate session capacity through Realtime, keeping attendee details private.
- Public calculators and class timetable use dedicated pages with home back buttons; trial and billing controls are shared between public and member views.
