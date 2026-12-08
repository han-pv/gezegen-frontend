# Gezegen Frontend

Vue 3 + Vue Router + Tailwind CSS 4 + axios + vue-i18n (Vite). Languages: English, Russian, Turkmen. Currency: TMT.

```
npm install
cp .env.example .env
npm run dev     # http://127.0.0.1:5173
```

The backend runs separately: `../gezegen-backend-new` (`php artisan serve`, http://127.0.0.1:8000).
In development Vite forwards every `/api/...` request to `BACKEND_URL` (see `.env`), so there is no CORS setup.

## Pages

| URL | Page | Login |
|---|---|---|
| `/` | Home: search (hotels / flights), popular cities, top hotels | |
| `/cities/:slug` | City + its hotels | |
| `/hotels` | Hotel search with filters (city, name, stars, rating, sort) | |
| `/hotels/:slug` | Hotel: gallery, rooms with free rooms + price for the chosen dates (`?check_in=&check_out=&guests=&rooms=`), reserve, reviews | to reserve / write |
| `/flights` | Flight search (from, to, date, passengers, sort) | |
| `/flights/:id` | Flight details + passengers form -> booking | to book |
| `/bookings/:code` | Pay within 5 minutes (countdown), confirmed, cancel with refund preview | yes |
| `/hotel-bookings/:code` | Hotel stay: the same pay / cancel flow (code `GH-...`) | yes |
| `/my/bookings` | My trips, tabs Flights / Hotels (`?tab=hotels`) | yes |
| `/profile` | Name, phone, photo, password | yes |
| `/login`, `/register` | | guests only |
| floating button | AI assistant chat (`/api/chat`) | yes |

## Folders

```
src/
  api/          http.js (axios instance: token, language, 401) + index.js (one function per endpoint)
  stores/       auth.js (user + token in localStorage)
  composables/  useForm, useRequest, useFormat (money/dates), useCatalog (cities/airports cache),
                useChat, useCountdown, useClickOutside, useBookingPage (load / pay / cancel of one booking)
  i18n/         index.js + locales/en.js, ru.js, tk.js (same keys in all three)
  utils/        errors.js (Laravel 422 -> field errors), booking.js (rules mirrored from the backend), map.js, redirect.js
  components/
    ui/         BaseButton, BaseInput, BaseSelect, BaseModal, BaseAlert, AppIcon, StarRating, RatingBadge, ...
    layout/     AppHeader, AppFooter, LanguageSwitch, UserMenu, AuthCard, AppLogo
    search/     SearchPanel, HotelSearchForm, FlightSearchForm, AirportPicker
    hotel/      HotelCard, HotelFilters, HotelGallery, ReviewList, ReviewItem, ReviewForm,
                RoomsSection, StayPicker, RoomCard, ReserveRoomModal
    flight/     FlightCard, FlightRoute, PassengerFields
    booking/    BookingCard, HotelBookingCard, BookingStatusBadge, BookingStateBanner, PriceBreakdown,
                PaymentCountdown, CancelBookingModal (shared by flight and hotel bookings)
    city/       CityCard
    chat/       ChatWidget
  views/        one file per page (lazy loaded by the router)
```

## Rules

- Every API call goes through `src/api/index.js`. Components never call axios directly.
- Text on screen always comes from `t('...')`. Add a new key to **all three** locale files.
- Russian plural keys have 4 forms: `zero | one | few | many`.
- Brand colors live in `src/style.css` (`@theme`): sand `#EFEEEA`, teal `#2E6464` (`brand-600`).
- Booking numbers (5 minutes, 9 passengers, 24 hours, 5 rooms, 30 nights, check-in 14:00) are in `src/utils/booking.js` and must match `app/Models/Booking.php` and `app/Models/HotelBooking.php`.
- No CDN: icons are inline SVG (`AppIcon.vue`), fonts are system fonts.
