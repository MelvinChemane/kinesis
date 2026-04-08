# Partners vs Sponsors - Implementation Guide

## Overview

This implementation distinguishes between two types of business relationships:

### **Parceiros (Partners)** - Global/General
- **NOT** specific to events
- Long-term business relationships
- Global company partnerships
- Categories: Technology, Media, Education, Financial, etc.

### **Patrocinadores (Sponsors)** - Event-Specific
- **ARE** specific to events
- Tied to a particular event
- Have tiers (Gold, Silver, Bronze, Platinum)
- Have contribution amounts per event

---

## Database Structure

### Partners Table (NEW)
```sql
partners
├── id (UUID)
├── name (VARCHAR 255)
├── logo_url (VARCHAR 500) - From Supabase Storage
├── category (VARCHAR 100)
├── description (TEXT)
├── website_url (VARCHAR 500)
├── contact_name (VARCHAR 255)
├── contact_email (VARCHAR 255)
├── contact_phone (VARCHAR 50)
├── is_active (BOOLEAN)
├── created_at
└── updated_at
```

### Sponsors Table (EXISTING)
```sql
sponsors
├── id (UUID)
├── event_id (UUID) ← Event-specific!
├── name (VARCHAR 255)
├── logo_url (VARCHAR 500)
├── tier (VARCHAR 50) - Gold, Silver, Bronze, etc.
├── contribution_amount (DECIMAL)
├── contact_name (VARCHAR 255)
├── contact_email (VARCHAR 255)
├── contact_phone (VARCHAR 50)
├── website_url (VARCHAR 500)
├── display_on_event (BOOLEAN)
├── created_at
└── updated_at
```

---

## API Endpoints

### Partners (Global)
```
GET    /api/partners                  - Get all active partners (public)
GET    /api/partners/:id              - Get partner by ID (public)
GET    /api/partners/category/:cat    - Get partners by category (public)
POST   /api/partners                  - Create partner (admin only)
PUT    /api/partners/:id              - Update partner (admin only)
DELETE /api/partners/:id              - Delete partner (admin only)
```

### Sponsors (Event-Specific)
```
POST   /api/financial/sponsors                    - Create sponsor (admin only)
GET    /api/financial/sponsors/event/:eventId     - Get sponsors by event
PUT    /api/financial/sponsors/:id                - Update sponsor (admin only)
DELETE /api/financial/sponsors/:id                - Delete sponsor (admin only)
```

---

## Migration

Run this SQL migration in your Supabase SQL Editor:

**File**: `database/migrations/003_add_partners_table.sql`

This will:
1. Create the `partners` table
2. Add indexes for performance
3. Set up automatic `updated_at` trigger
4. Configure Row Level Security (RLS) policies

---

## Usage Examples

### Create a Partner (Global)
```javascript
POST /api/partners
Headers: { Authorization: 'Bearer <token>' }
Body: {
  "name": "Google",
  "category": "Technology",
  "description": "Global technology partner",
  "website_url": "https://google.com",
  "logo_url": "https://your-supabase-storage-url/logo.png",
  "contact_email": "partnerships@google.com"
}
```

### Create a Sponsor (Event-Specific)
```javascript
POST /api/financial/sponsors
Headers: { Authorization: 'Bearer <token>' }
Body: {
  "event_id": "uuid-of-event",
  "name": "Google",
  "tier": "Gold",
  "contribution_amount": 10000,
  "contact_email": "events@google.com"
}
```

### Get All Partners (Public)
```javascript
GET /api/partners?category=Technology&page=1&limit=20
```

### Get Sponsors for an Event
```javascript
GET /api/financial/sponsors/event/:eventId
```

---

## Files Created/Modified

### New Files:
1. `src/models/Partner.ts` - Partner model with validation
2. `src/controllers/partnerController.ts` - Partner CRUD operations
3. `src/routes/api/partners.ts` - Partner API routes
4. `database/migrations/003_add_partners_table.sql` - Database migration

### Modified Files:
1. `server.ts` - Added partners route
2. `src/middleware/validation.ts` - Added max length validation for image_url (500 chars)
3. `src/routes/api/events.ts` - Better error handling for field length
4. `src/routes/api/admin.ts` - Better error handling for field length

---

## Next Steps

1. **Run the migration** in Supabase SQL Editor
2. **Test the endpoints** using Postman or your frontend
3. **Update your frontend** to use the correct endpoint:
   - Partners: `/api/partners` (global)
   - Sponsors: `/api/financial/sponsors` (event-specific)
4. **Upload logos** to your Supabase Storage bucket and use the URLs

---

## Key Differences Summary

| Feature | Partners | Sponsors |
|---------|----------|----------|
| Event-specific | ❌ No | ✅ Yes |
| Requires event_id | ❌ No | ✅ Yes |
| Has tiers | ❌ No | ✅ Yes (Gold, Silver, etc.) |
| Has contribution | ❌ No | ✅ Yes |
| Public access | ✅ Read only | ✅ Read by event |
| Admin access | ✅ Full CRUD | ✅ Full CRUD |
| Categories | ✅ Yes | ❌ No (uses tiers) |
