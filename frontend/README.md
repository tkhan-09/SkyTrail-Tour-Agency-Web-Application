# Part 9 — Review + Contact

## Files included

```
src/
├── components/
│   ├── StarRating.jsx       ← reusable star component
│   └── ReviewSection.jsx    ← full review list + submit form
└── pages/
    └── Contact.jsx          ← contact page
```

## How to use

### StarRating (display mode)
```jsx
import StarRating from "../components/StarRating";

// Show average rating with review count
<StarRating value={4.5} size={18} showCount count={23} />
```

### StarRating (interactive mode)
```jsx
const [rating, setRating] = useState(0);
<StarRating value={rating} onChange={setRating} interactive size={24} />
```

### ReviewSection — add to TourDetail.jsx
```jsx
import ReviewSection from "../components/ReviewSection";

// Inside your TourDetail page, after the tour info:
<ReviewSection tourId={tour.id} />
```

### Contact page — already in App.jsx as /contact

---

## Backend API needed

| Endpoint                    | Method | Description                     |
|-----------------------------|--------|---------------------------------|
| GET  /reviews/tour/:tour_id | GET    | Fetch reviews for a tour        |
| POST /reviews/              | POST   | Submit review (auth required)   |
| POST /contact/              | POST   | Submit contact form message     |
| GET  /admin/stats           | GET    | Dashboard stats (admin only)    |

### Review POST body
```json
{ "tour_id": 1, "rating": 5, "comment": "Amazing trip!" }
```

### Contact POST body
```json
{ "name": "Rafiq", "email": "r@x.com", "phone": "", "subject": "Query", "message": "..." }
```

---

## Project complete!

All 9 parts done:
- Part 1-4: FastAPI backend (setup, models, auth, tours/bookings API)
- Part 5: React setup + auth UI
- Part 6: Tour listing + search + detail page
- Part 7: Booking + bKash payment UI
- Part 8: Admin dashboard
- Part 9: Reviews + Contact ✓
