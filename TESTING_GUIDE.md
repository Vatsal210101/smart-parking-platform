# 🎯 Testing Guide - Smart Parking Platform

## ✅ Test Data Successfully Created!

Your database is now populated with realistic test data. Here's everything you can test:

---

## 👤 Test Accounts (All passwords: `test123`)

### Owner Accounts (Login at http://localhost:3001)

#### **1. John Owner** (Main Owner)
- **Email:** `owner@test.com`
- **Password:** `test123`
- **Owns:**
  - Downtown Plaza Parking (50 slots, $5/hr)
  - Shopping Mall Parking (100 slots, $8/hr)
  - Hospital Visitor Parking (60 slots, $4/hr)

#### **2. Sarah Manager**
- **Email:** `sarah@test.com`
- **Password:** `test123`
- **Owns:**
  - Airport Long-term Parking (200 slots, $3/hr)
  - City Center Garage (75 slots, $10/hr)

### User Accounts (Login at http://localhost:3000)

#### **1. Alice Driver**
- **Email:** `user@test.com`
- **Password:** `test123`

#### **2. Bob Parker**
- **Email:** `bob@test.com`
- **Password:** `test123`

#### **3. Carol Smith**
- **Email:** `carol@test.com`
- **Password:** `test123`

---

## 🧪 What's Been Seeded

### Parking Lots: 5 locations
1. **Downtown Plaza Parking** - City center location
2. **Shopping Mall Parking** - Large capacity
3. **Airport Long-term Parking** - Budget-friendly
4. **City Center Garage** - Premium pricing
5. **Hospital Visitor Parking** - Medium capacity

### Slots: 485 total
- Organized in sections (A, B, C)
- ~70% available, ~30% occupied
- Real slot numbers like A-1, B-5, C-12

### Bookings: 10 active bookings
- Mix of confirmed and completed
- Various durations (2-8 hours)
- All payments marked as paid
- Assigned to different users

---

## 🎮 Testing Scenarios

### Scenario 1: Owner Dashboard Testing
1. Go to http://localhost:3001/auth
2. Login as `owner@test.com` / `test123`
3. **Dashboard** - You'll see:
   - Total Revenue from bookings
   - Active bookings count
   - Available slots count
4. **Parking Management** - View your 3 parking lots with live data
5. **Slot Management** - Select a lot and see all slots
6. **Bookings** - View all bookings for your lots
7. **Revenue** - Check earnings

### Scenario 2: User Booking Flow
1. Go to http://localhost:3000/auth
2. Login as `user@test.com` / `test123`
3. Click **"Find Parking"**
4. Browse 5 available parking lots with images
5. Use search filters (try searching "Downtown" or "Airport")
6. Filter by price range
7. Click **"Book Spot"** on any lot
8. Select an available slot (green ones)
9. Click **"Proceed to Payment"**
10. Complete payment (mock payment, always succeeds)
11. Get your QR code pass!

### Scenario 3: Multi-User Testing
1. Open 2 different browsers (or incognito)
2. Login as owner in one: `owner@test.com`
3. Login as user in another: `bob@test.com`
4. User books a slot → Owner sees it in bookings immediately (refresh page)

### Scenario 4: Search & Filter
1. Login as user
2. Go to parking list
3. Test searches:
   - Search: "Airport" → See Airport parking
   - Search: "Plaza" → See Downtown Plaza
   - Min Price: 5 → Filter expensive lots
   - Max Price: 5 → Filter budget lots

### Scenario 5: Slot Management (Owner)
1. Login as owner
2. Go to Slot Management
3. Select "Downtown Plaza Parking"
4. See all 50 slots with statuses
5. Toggle slot status (available/occupied/maintenance)

---

## 📊 Expected Results

### Dashboard Stats (for owner@test.com):
- **Total Revenue:** Calculated from bookings
- **Active Bookings:** ~3-4 confirmed bookings
- **Available Slots:** ~140/210 slots

### Parking List (for users):
- Shows all 5 parking lots
- Each displays available slot count
- Images visible
- Prices displayed

### Booking Flow:
- Slot grid shows green (available) and red (occupied)
- Payment processes in ~1 second
- QR code generated with booking details
- QR contains: lot name, slot number, time

---

## 🔍 API Testing (Optional)

You can also test APIs directly:

### Get All Parking Lots
```bash
GET http://localhost:5000/api/parking
```

### Login
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "owner@test.com",
  "password": "test123"
}
```

### Get Owner Stats (needs token)
```bash
GET http://localhost:5000/api/booking/owner/stats
Authorization: Bearer YOUR_TOKEN_HERE
```

---

## 🐛 Troubleshooting

### No data showing?
- Make sure server is running: `npm run dev` in server folder
- Check MongoDB connection in `.env`
- Run seed again: `npm run seed`

### Can't login?
- Use exact credentials above
- Password is case-sensitive: `test123`
- Clear localStorage if switching accounts

### 401 Errors?
- You need to login first
- Token might be expired (re-login)
- Make sure you're using the right app (owner vs user)

### Slots not showing?
- Check if parking lot has slots
- Try different parking lot from dropdown
- Refresh the page

---

## 🎨 Visual Testing Checklist

✅ Login page loads with proper styling  
✅ Dashboard shows stats cards with colors  
✅ Parking lots display in grid with images  
✅ Slot grid shows color-coded slots  
✅ QR code displays after booking  
✅ Toast notifications appear on actions  
✅ Loading indicators show during API calls  
✅ Navbar/Sidebar navigation works  
✅ Logout redirects to login  

---

## 💡 Pro Tips

1. **Multiple Accounts:** Open different browsers to test owner + user interaction
2. **Real-time Updates:** Book a slot as user, check owner dashboard for new booking
3. **Search Testing:** Use partial words like "down" or "air" in search
4. **Price Filters:** Try different combinations of min/max prices
5. **Slot Status:** Toggle slot status in owner panel, see it update for users

---

## 🚀 Ready to Test!

**Server:** Already running ✅  
**Test Data:** Loaded ✅  
**Accounts:** Ready ✅  

### Start Testing:
1. **Owner App:** http://localhost:3001 → Login: `owner@test.com` / `test123`
2. **User App:** http://localhost:3000 → Login: `user@test.com` / `test123`

Have fun exploring your fully functional Smart Parking Platform! 🎉
