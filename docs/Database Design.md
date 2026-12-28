# Make My Marriage

## Database Design Document

**Version:** 1.0  
**Date:** December 2026  
**Database:** MongoDB Atlas  
**ODM:** Mongoose  
**Status:** Initial design for MVP implementation

---

## 1. Purpose

This document defines the database structure for the Make My Marriage application. It describes the collections, fields, relationships, indexes, validation rules, and data-management operations required to support the MVP.

The goal is to create a database that is easy to understand and maintain, while allowing future features to be added without rebuilding the core data model.

### MVP features supported

- User registration, login, and session management
- Wedding manager invitations and workspace memberships
- Wedding setup and dashboard
- Wedding event management
- Guest and optional household management
- Event-wise guest assignments and RSVP tracking
- Task and deadline management
- Budget and expense tracking
- Family contribution tracking
- Wedding vendor bookings and payment tracking

### Not included in the MVP database

Vendor marketplace, accommodation bookings, travel arrangements, live streaming, seating plans, guest photo galleries, and vendor document uploads. Guest invitations use private RSVP links with manual handoff to email or WhatsApp; delivery-provider integrations remain out of scope. Wedding manager invitations are part of the current collaboration flow.

---

## 2. Database technology and conventions

| Area               | Decision                                             |
| ------------------ | ---------------------------------------------------- |
| Database           | MongoDB Atlas                                        |
| Data model         | Document-oriented                                    |
| ODM                | Mongoose                                             |
| Primary identifier | MongoDB ObjectId                                     |
| Field naming       | camelCase                                            |
| Validation         | Zod at API boundaries and Mongoose schema validation |
| Timestamps         | `createdAt` and `updatedAt`                          |
| Default currency   | INR                                                  |
| Default timezone   | Asia/Kolkata                                         |

### 2.1 General conventions

**Identifiers:** Every collection document uses MongoDB's `_id` field, normally an ObjectId.

**References:** Related documents store the referenced document's ObjectId. We will use references rather than duplicating large related objects.

**Timestamps:** Store timestamps as MongoDB Date values, representing UTC instants.

**Date-only values:** Wedding dates, event dates, and task due dates are calendar dates rather than moments in time. Store them as strings in `YYYY-MM-DD` format.

**Local times:** Store event start and end times as `HH:mm` strings, together with an IANA timezone such as `Asia/Kolkata`. This preserves the intended local wedding schedule.

**Money:** Store money as integer minor units rather than floating-point values. For INR, one rupee is 100 paise. For example, ₹1,500.50 is stored as `150050`.

This prevents common floating-point calculation errors.

---

## 3. Collection overview

The MVP will use the following collections:

| Collection           | Responsibility                                                         |
| -------------------- | ---------------------------------------------------------------------- |
| `users`              | User account information                                               |
| `sessions`           | Active login sessions                                                  |
| `weddings`           | Main wedding information and settings                                  |
| `weddingInvitations` | Secure invitations for wedding manager access                          |
| `events`             | Wedding functions and ceremonies                                       |
| `guests`             | Individual guest records                                               |
| `households`         | Optional family or household groups                                    |
| `guestEvents`        | Guest-to-event assignments and RSVP status                             |
| `guestInvitations`   | Hashed guest RSVP tokens, selected events, expiry, and response state  |
| `tasks`              | Wedding planning tasks                                                 |
| `expenses`           | Estimated and actual wedding expenses                                  |
| `contributions`      | Money contributed by family members                                    |
| `vendors`            | Wedding vendor contacts, bookings, agreed amounts, and payment history |

The `guestEvents` collection is particularly important. It connects guests and events and allows every guest to have a different RSVP status for each function.

---

## 4. Detailed collection design

### 4.1 Users collection

**Purpose:** Stores account and authentication-related information.

| Field             | Type            | Required | Description                          |
| ----------------- | --------------- | -------: | ------------------------------------ |
| `_id`             | ObjectId        |      Yes | Unique user ID                       |
| `fullName`        | String          |      Yes | User's name                          |
| `email`           | String          |      Yes | Normalized email address             |
| `passwordHash`    | String          |      Yes | Secure password hash                 |
| `emailVerifiedAt` | Date / null     |       No | Email verification time              |
| `activeWeddingId` | ObjectId / null |       No | Currently selected wedding workspace |
| `status`          | String          |      Yes | `active` or `suspended`              |
| `createdAt`       | Date            |      Yes | Account creation time                |
| `updatedAt`       | Date            |      Yes | Last update time                     |

**Example document:**

```json
{
  "_id": "675a10000000000000000001",
  "fullName": "Anjarul Haque",
  "email": "anjarul@example.com",
  "passwordHash": "$argon2id$example-hash",
  "emailVerifiedAt": null,
  "activeWeddingId": "675a20000000000000000001",
  "status": "active",
  "createdAt": "2026-12-12T10:00:00.000Z",
  "updatedAt": "2026-12-12T10:00:00.000Z"
}
```

**Important rules:**

- Email must be unique and stored in normalized lowercase form.
- Never store the original password.
- `activeWeddingId` can be null before the user creates a wedding or accepts an invitation.
- The user can own one wedding and manage multiple other wedding workspaces.
- `activeWeddingId` is the currently selected workspace; it does not define all of the user's memberships.

### 4.2 Sessions collection

**Purpose:** Manages authenticated user sessions using our custom authentication approach.

| Field        | Type     | Required | Description               |
| ------------ | -------- | -------: | ------------------------- |
| `_id`        | ObjectId |      Yes | Session ID                |
| `userId`     | ObjectId |      Yes | Reference to `users`      |
| `tokenHash`  | String   |      Yes | Hash of the session token |
| `expiresAt`  | Date     |      Yes | Session expiration        |
| `lastUsedAt` | Date     |       No | Last activity time        |
| `createdAt`  | Date     |      Yes | Session creation time     |

**Example document:**

```json
{
  "_id": "675a30000000000000000001",
  "userId": "675a10000000000000000001",
  "tokenHash": "hashed-random-session-token",
  "expiresAt": "2027-01-12T10:00:00.000Z",
  "lastUsedAt": "2026-12-12T10:30:00.000Z",
  "createdAt": "2026-12-12T10:00:00.000Z"
}
```

**Important rules:**

- Generate session tokens using a cryptographically secure random generator.
- Put the original token in a secure, HTTP-only cookie.
- Store only its hash in MongoDB.
- Check `expiresAt` whenever a session is validated.
- Add a TTL index on `expiresAt` to clean up expired session documents. TTL deletion is asynchronous, so it must not be used as the session authorization check.

### 4.3 Weddings collection

**Purpose:** Stores the main wedding information. Other wedding-related collections reference this document.

| Field              | Type       | Required | Description                                      |
| ------------------ | ---------- | -------: | ------------------------------------------------ |
| `_id`              | ObjectId   |      Yes | Wedding ID                                       |
| `ownerId`          | ObjectId   |      Yes | Reference to `users`                             |
| `managerIds`       | ObjectId[] |      Yes | User accounts with Wedding Manager access        |
| `brideName`        | String     |      Yes | Bride's name                                     |
| `groomName`        | String     |      Yes | Groom's name                                     |
| `weddingTitle`     | String     |       No | Optional display title for the wedding workspace |
| `description`      | String     |       No | Optional short description of the celebration    |
| `weddingDate`      | String     |      Yes | Date in `YYYY-MM-DD` format                      |
| `timezone`         | String     |      Yes | IANA timezone                                    |
| `location`         | Object     |       No | General wedding location                         |
| `totalBudgetMinor` | Number     |      Yes | Total planned budget in paise                    |
| `currency`         | String     |      Yes | Default `INR`                                    |
| `status`           | String     |      Yes | `active` or `deleting`                           |
| `createdAt`        | Date       |      Yes | Creation time                                    |
| `updatedAt`        | Date       |      Yes | Last update time                                 |

The `location` object can contain:

```json
{
  "city": "Greater Noida",
  "state": "Uttar Pradesh",
  "country": "India"
}
```

**Example document:**

```json
{
  "_id": "675a20000000000000000001",
  "ownerId": "675a10000000000000000001",
  "brideName": "Ayesha",
  "groomName": "Anjarul",
  "weddingTitle": "The Wedding of Ayesha & Anjarul",
  "description": "A three-day heritage celebration in Rajasthan.",
  "weddingDate": "2027-12-15",
  "timezone": "Asia/Kolkata",
  "location": {
    "city": "Greater Noida",
    "state": "Uttar Pradesh",
    "country": "India"
  },
  "totalBudgetMinor": 1500000000,
  "currency": "INR",
  "status": "active",
  "createdAt": "2026-12-12T10:00:00.000Z",
  "updatedAt": "2026-12-12T10:00:00.000Z"
}
```

The example budget represents ₹15,00,000.

**Important rules:**

- `ownerId` identifies the account that owns the wedding.
- A unique index on `ownerId` enforces one active wedding document per account.
- The account can create another wedding after deleting the current one.
- `totalBudgetMinor` must be a non-negative safe integer.
- The wedding timezone is the default timezone for its events.

### 4.3.1 Wedding manager invitations

**Purpose:** Records single-use invitations for a person to join an existing wedding workspace as a Wedding Manager.

| Field                     | Type            | Required | Description                          |
| ------------------------- | --------------- | -------: | ------------------------------------ |
| `_id`                     | ObjectId        |      Yes | Invitation ID                        |
| `weddingId`               | ObjectId        |      Yes | Wedding receiving the manager        |
| `invitedBy`               | ObjectId        |      Yes | Owner who sent the invitation        |
| `email`                   | String          |      Yes | Normalized invited account email     |
| `role`                    | String          |      Yes | `manager`                            |
| `tokenHash`               | String          |      Yes | SHA-256 hash of the invitation token |
| `expiresAt`               | Date            |      Yes | Expiry, seven days after creation    |
| `acceptedAt`              | Date / null     |       No | Acceptance time                      |
| `acceptedBy`              | ObjectId / null |       No | Account that accepted                |
| `declinedAt`              | Date / null     |       No | Decline time                         |
| `revokedAt`               | Date / null     |       No | Owner revocation time                |
| `createdAt` / `updatedAt` | Date            |      Yes | Timestamps                           |

The raw high-entropy token is emailed once and never stored. Acceptance requires a signed-in user whose normalized email matches the invitation. Accepting adds that user to `weddings.managerIds` and switches their active workspace to the invited wedding. Other memberships remain available through the workspace switcher.

### 4.4 Events collection

**Purpose:** Stores all wedding functions, including traditional and custom events.

Examples include Engagement, Roka, Haldi, Mehendi, Sangeet, Wedding, Reception, and Walima.

| Field                  | Type     | Required | Description               |
| ---------------------- | -------- | -------: | ------------------------- |
| `_id`                  | ObjectId |      Yes | Event ID                  |
| `weddingId`            | ObjectId |      Yes | Reference to `weddings`   |
| `name`                 | String   |      Yes | Event name                |
| `eventType`            | String   |      Yes | Standard type or `custom` |
| `description`          | String   |       No | Event details             |
| `eventDate`            | String   |      Yes | Local date, `YYYY-MM-DD`  |
| `startTime`            | String   |       No | Local time, `HH:mm`       |
| `endTime`              | String   |       No | Local time, `HH:mm`       |
| `timezone`             | String   |      Yes | IANA timezone             |
| `venue`                | Object   |       No | Event-specific venue      |
| `estimatedBudgetMinor` | Number   |       No | Estimated budget in paise |
| `status`               | String   |      Yes | Event status              |
| `createdAt`            | Date     |      Yes | Creation time             |
| `updatedAt`            | Date     |      Yes | Last update time          |

**Event type values:**

- `engagement`
- `roka`
- `haldi`
- `mehendi`
- `sangeet`
- `wedding`
- `reception`
- `walima`
- `custom`

**Event status values:**

- `planned`
- `confirmed`
- `completed`
- `cancelled`

**Example document:**

```json
{
  "_id": "675a40000000000000000001",
  "weddingId": "675a20000000000000000001",
  "name": "Haldi Ceremony",
  "eventType": "haldi",
  "description": "Traditional Haldi function",
  "eventDate": "2027-12-13",
  "startTime": "10:00",
  "endTime": "13:00",
  "timezone": "Asia/Kolkata",
  "venue": {
    "name": "Family Residence",
    "address": "Greater Noida",
    "city": "Greater Noida",
    "state": "Uttar Pradesh",
    "country": "India"
  },
  "estimatedBudgetMinor": 10000000,
  "status": "planned",
  "createdAt": "2026-12-12T10:00:00.000Z",
  "updatedAt": "2026-12-12T10:00:00.000Z"
}
```

**Important rules:**

- Every event belongs to exactly one wedding.
- Users can create custom functions.
- Event times are local wall-clock times interpreted using the event's timezone.
- If an event uses the wedding's timezone, copy the wedding timezone when creating it. This keeps event records self-contained.

### 4.5 Guests collection

**Purpose:** Stores individual people invited to the wedding.

| Field            | Type            | Required | Description                                         |
| ---------------- | --------------- | -------: | --------------------------------------------------- |
| `_id`            | ObjectId        |      Yes | Guest ID                                            |
| `weddingId`      | ObjectId        |      Yes | Reference to `weddings`                             |
| `householdId`    | ObjectId / null |       No | Optional household reference                        |
| `name`           | String          |      Yes | Guest name                                          |
| `phone`          | String          |       No | Contact number                                      |
| `email`          | String          |       No | Email address                                       |
| `relationship`   | String          |       No | Relationship to the couple                          |
| `category`       | String          |      Yes | `family`, `friends`, `relatives`, `vip`, or `other` |
| `side`           | String          |      Yes | Bride or groom side grouping                        |
| `guestCount`     | Number          |      Yes | Guest plus allowed accompanying members             |
| `foodPreference` | String          |       No | Food preference                                     |
| `notes`          | String          |       No | Additional information                              |
| `createdAt`      | Date            |      Yes | Creation time                                       |
| `updatedAt`      | Date            |      Yes | Last update time                                    |

**Side values:**

- `bride_side`
- `groom_side`
- `both_sides`
- `friends`
- `other`

**Food preference values:**

- `vegetarian`
- `non_vegetarian`
- `vegan`
- `jain`
- `other`
- `unspecified`

**Example document:**

```json
{
  "_id": "675a50000000000000000001",
  "weddingId": "675a20000000000000000001",
  "householdId": "675a60000000000000000001",
  "name": "Rahul Sharma",
  "phone": "+919876543210",
  "email": "rahul@example.com",
  "relationship": "Friend",
  "side": "groom_side",
  "foodPreference": "vegetarian",
  "notes": "College friend",
  "createdAt": "2026-12-12T10:00:00.000Z",
  "updatedAt": "2026-12-12T10:00:00.000Z"
}
```

**Important rules:**

- Household grouping is optional.
- A guest can belong to zero or one household.
- RSVP status does not belong in this collection because it can differ between events.
- Phone numbers should be normalized where possible, preferably in international format.

### 4.5.1 GuestInvitations collection

**Purpose:** Stores private, expiring RSVP links for a guest and the events included in their invitation. Delivery is initiated by the wedding owner in their email or WhatsApp app.

| Field                    | Type        | Required | Description                                    |
| ------------------------ | ----------- | -------: | ---------------------------------------------- |
| `_id`                    | ObjectId    |      Yes | Invitation ID                                  |
| `weddingId`              | ObjectId    |      Yes | Reference to `weddings`                        |
| `guestId`                | ObjectId    |      Yes | Reference to `guests`                          |
| `eventIds`               | ObjectId[]  |      Yes | Events the guest may RSVP to                   |
| `tokenHash`              | String      |      Yes | Unique SHA-256 hash; raw token is never stored |
| `expiresAt`              | Date        |      Yes | Link expiry (30 days after creation)           |
| `revokedAt`              | Date / null |       No | Revocation time                                |
| `respondedAt`            | Date / null |       No | RSVP submission time                           |
| `channel`                | String      |      Yes | `email` or `whatsapp`                          |
| `createdAt`, `updatedAt` | Date        |      Yes | Record timestamps                              |

The raw high-entropy token is returned only while preparing the delivery link. Public RSVP operations resolve the hash and may update only the invitation's guest-event assignments.

### 4.6 Households collection

**Purpose:** Groups guests belonging to the same family or household.

| Field           | Type     | Required | Description              |
| --------------- | -------- | -------: | ------------------------ |
| `_id`           | ObjectId |      Yes | Household ID             |
| `weddingId`     | ObjectId |      Yes | Reference to `weddings`  |
| `householdName` | String   |      Yes | Family or household name |
| `address`       | Object   |       No | Household address        |
| `notes`         | String   |       No | Additional information   |
| `createdAt`     | Date     |      Yes | Creation time            |
| `updatedAt`     | Date     |      Yes | Last update time         |

**Example document:**

```json
{
  "_id": "675a60000000000000000001",
  "weddingId": "675a20000000000000000001",
  "householdName": "Sharma Family",
  "address": {
    "city": "Delhi",
    "state": "Delhi",
    "country": "India"
  },
  "notes": "Family friends",
  "createdAt": "2026-12-12T10:00:00.000Z",
  "updatedAt": "2026-12-12T10:00:00.000Z"
}
```

**Important rules:**

- A household can contain multiple guests.
- A guest does not have to belong to a household.
- Deleting a household should not delete its guests. Their `householdId` should be set to null.

### 4.7 GuestEvents collection

**Purpose:** Connects guests to events and stores RSVP information for each event.

This is a separate collection because one guest can attend multiple events, and each event can have many guests.

For example:

- Rahul is invited to the Wedding and Reception.
- Rahul is not invited to the Haldi ceremony.
- Rahul confirms attendance at the Wedding but has not responded for the Reception.

One RSVP field on the `guests` document cannot represent these different responses correctly.

| Field               | Type        | Required | Description                           |
| ------------------- | ----------- | -------: | ------------------------------------- |
| `_id`               | ObjectId    |      Yes | Assignment ID                         |
| `weddingId`         | ObjectId    |      Yes | Reference to `weddings`               |
| `guestId`           | ObjectId    |      Yes | Reference to `guests`                 |
| `eventId`           | ObjectId    |      Yes | Reference to `events`                 |
| `rsvpStatus`        | String      |      Yes | RSVP response                         |
| `plusOnesAllowed`   | Number      |      Yes | Number of permitted additional guests |
| `plusOnesAttending` | Number      |      Yes | Number of additional guests attending |
| `respondedAt`       | Date / null |       No | Response time                         |
| `createdAt`         | Date        |      Yes | Assignment creation time              |
| `updatedAt`         | Date        |      Yes | Last update time                      |

**RSVP status values:**

- `pending`
- `attending`
- `not_attending`
- `maybe`

**Example document:**

```json
{
  "_id": "675a70000000000000000001",
  "weddingId": "675a20000000000000000001",
  "guestId": "675a50000000000000000001",
  "eventId": "675a40000000000000000001",
  "rsvpStatus": "attending",
  "plusOnesAllowed": 1,
  "plusOnesAttending": 1,
  "respondedAt": "2026-12-12T11:00:00.000Z",
  "createdAt": "2026-12-12T10:00:00.000Z",
  "updatedAt": "2026-12-12T11:00:00.000Z"
}
```

**Important rules:**

- A guest-event assignment must reference a guest and event from the same wedding.
- A guest must not have duplicate assignments for the same event.
- `plusOnesAttending` cannot exceed `plusOnesAllowed`.
- New assignments start with `rsvpStatus: pending`.
- The MVP can let the account owner record RSVP responses manually. Guest-facing RSVP links can be added later.

### 4.8 Tasks collection

**Purpose:** Stores planning activities and deadlines.

A task can be linked to a particular event or remain a general wedding task.

| Field            | Type            | Required | Description               |
| ---------------- | --------------- | -------: | ------------------------- |
| `_id`            | ObjectId        |      Yes | Task ID                   |
| `weddingId`      | ObjectId        |      Yes | Reference to `weddings`   |
| `eventId`        | ObjectId / null |       No | Optional event reference  |
| `title`          | String          |      Yes | Task title                |
| `category`       | String          |      Yes | Wedding-planning category |
| `description`    | String          |       No | Task details              |
| `assignedPerson` | String          |       No | Person responsible        |
| `dueDate`        | String / null   |       No | Date in `YYYY-MM-DD`      |
| `priority`       | String          |      Yes | Task priority             |
| `status`         | String          |      Yes | Task status               |
| `completedAt`    | Date / null     |       No | Completion time           |
| `createdAt`      | Date            |      Yes | Creation time             |
| `updatedAt`      | Date            |      Yes | Last update time          |

**Priority values:** `low`, `medium`, `high`, `urgent`

**Status values:** `todo`, `in_progress`, `completed`, `cancelled`

**Category values:** `venue_decoration`, `catering_food`, `clothing_jewellery`, `photography_videography`, `invitations`, `guest_accommodation`, `transportation`, `wedding_ceremony`, `entertainment`, `other`

**Example document:**

```json
{
  "_id": "675a80000000000000000001",
  "weddingId": "675a20000000000000000001",
  "eventId": "675a40000000000000000001",
  "title": "Book the decoration service",
  "category": "venue_decoration",
  "description": "Finalize decoration for the Haldi ceremony",
  "assignedPerson": "Brother",
  "dueDate": "2027-11-20",
  "priority": "high",
  "status": "todo",
  "completedAt": null,
  "createdAt": "2026-12-12T10:00:00.000Z",
  "updatedAt": "2026-12-12T10:00:00.000Z"
}
```

**Important rules:**

- `eventId` is optional.
- The MVP records the responsible person's name, not a separate user account or permission assignment.
- When a task is marked completed, set `completedAt`. Clear it if the task is reopened.

### 4.9 Expenses collection

**Purpose:** Tracks estimated and actual wedding spending.

| Field                  | Type            | Required | Description                     |
| ---------------------- | --------------- | -------: | ------------------------------- |
| `_id`                  | ObjectId        |      Yes | Expense ID                      |
| `weddingId`            | ObjectId        |      Yes | Reference to `weddings`         |
| `eventId`              | ObjectId / null |       No | Optional event reference        |
| `title`                | String          |      Yes | Expense title                   |
| `category`             | String          |      Yes | Expense category                |
| `vendorName`           | String          |       No | Vendor or service provider name |
| `estimatedAmountMinor` | Number / null   |       No | Estimated amount in paise       |
| `actualAmountMinor`    | Number / null   |       No | Actual amount in paise          |
| `amountPaidMinor`      | Number          |      Yes | Amount already paid             |
| `paidByName`           | String          |       No | Person who paid                 |
| `expenseDate`          | String / null   |       No | Date in `YYYY-MM-DD`            |
| `notes`                | String          |       No | Additional information          |
| `createdAt`            | Date            |      Yes | Creation time                   |
| `updatedAt`            | Date            |      Yes | Last update time                |

**Suggested expense categories:**

- `venue`
- `catering`
- `decoration`
- `photography`
- `videography`
- `clothing`
- `jewellery`
- `makeup`
- `entertainment`
- `travel`
- `accommodation`
- `gifts`
- `other`

**Example document:**

```json
{
  "_id": "675a90000000000000000001",
  "weddingId": "675a20000000000000000001",
  "eventId": "675a40000000000000000001",
  "title": "Haldi decoration",
  "category": "decoration",
  "vendorName": "ABC Decorations",
  "estimatedAmountMinor": 1500000,
  "actualAmountMinor": 1400000,
  "amountPaidMinor": 500000,
  "paidByName": "Groom's family",
  "expenseDate": "2027-12-13",
  "notes": "Advance payment completed",
  "createdAt": "2026-12-12T10:00:00.000Z",
  "updatedAt": "2026-12-12T10:00:00.000Z"
}
```

In this example, the estimated expense is ₹15,000, the actual expense is ₹14,000, and ₹5,000 has been paid.

**Important rules:**

- An expense can belong to a particular event or to the wedding generally.
- Amounts must be non-negative safe integers.
- `amountPaidMinor` defaults to zero.
- When the actual amount is known, the application can calculate payment status:
  - Unpaid: amount paid is zero.
  - Partially paid: amount paid is greater than zero but below the actual amount.
  - Paid: amount paid is equal to or greater than the actual amount.
- Payment status should initially be calculated rather than stored separately, avoiding inconsistent values.
- The MVP records one payer name per expense. More detailed split payments can be added through an expense-payment collection later.

### 4.10 Vendors collection

**Purpose:** Stores vendors selected for a wedding and their booking/payment details. This is not a vendor marketplace.

| Field               | Type                 | Required | Description                                  |
| ------------------- | -------------------- | -------: | -------------------------------------------- |
| `_id`               | ObjectId             |      Yes | Vendor ID                                    |
| `weddingId`         | ObjectId             |      Yes | Owning wedding workspace                     |
| `name`              | String               |      Yes | Vendor or business name                      |
| `category`          | String               |      Yes | Service category                             |
| `contactPerson`     | String               |      Yes | Primary contact name                         |
| `phone`             | String               |      Yes | Contact number                               |
| `email`             | String               |       No | Contact email                                |
| `bookingStatus`     | String               |      Yes | `pending`, `confirmed`, or `cancelled`       |
| `allEvents`         | Boolean              |      Yes | Whether this booking applies to every event  |
| `eventIds`          | ObjectId[]           |      Yes | Events covered when `allEvents` is false     |
| `bookingDate`       | String / null        |       No | Date in `YYYY-MM-DD`                         |
| `serviceDate`       | String / null        |       No | Main service date in `YYYY-MM-DD`            |
| `agreedAmountMinor` | Number               |      Yes | Agreed amount in paise                       |
| `payments`          | Embedded documents[] |      Yes | Amount paid, payment date, and optional note |
| `address`           | String               |       No | Business address                             |
| `notes`             | String               |       No | Booking notes                                |
| `createdAt`         | Date                 |      Yes | Creation time                                |
| `updatedAt`         | Date                 |      Yes | Last update time                             |

Each embedded payment contains `_id`, `amountMinor`, `paidOn`, and an optional `note`. `amountMinor` uses integer paise. Total paid is derived by summing payment entries; balance is `max(0, agreedAmountMinor - totalPaidMinor)`. A payment cannot raise the total paid above the agreed amount.

Vendor payment history is separate from `expenses`. It is not included in the dashboard's actual-expense calculation, so the same vendor cost is not silently counted twice. Users can record budget expenses independently.

Before saving a vendor's `eventIds`, the service verifies every referenced event belongs to the same wedding. Deleting an event removes that event ID from vendors in the same wedding; the vendor booking remains.

Vendor document uploads are not stored until an approved file-storage provider is configured. Never store uploaded document bytes in MongoDB.

### 4.11 Contributions collection

**Purpose:** Tracks money contributed by family members toward the wedding budget.

This is separate from expenses because a contribution represents money coming into the wedding fund, while an expense represents money being spent.

| Field              | Type     | Required | Description                           |
| ------------------ | -------- | -------: | ------------------------------------- |
| `_id`              | ObjectId |      Yes | Contribution ID                       |
| `weddingId`        | ObjectId |      Yes | Reference to `weddings`               |
| `contributorName`  | String   |      Yes | Person or family contributing         |
| `side`             | String   |      Yes | Bride's side, groom's side, or shared |
| `amountMinor`      | Number   |      Yes | Contribution in paise                 |
| `contributionDate` | String   |      Yes | Date in `YYYY-MM-DD`                  |
| `paymentMethod`    | String   |       No | Payment method                        |
| `notes`            | String   |       No | Additional information                |
| `createdAt`        | Date     |      Yes | Creation time                         |
| `updatedAt`        | Date     |      Yes | Last update time                      |

**Side values:**

- `bride_side`
- `groom_side`
- `shared`
- `other`

**Payment method values:**

- `cash`
- `bank_transfer`
- `upi`
- `cheque`
- `other`

**Example document:**

```json
{
  "_id": "675aa0000000000000000001",
  "weddingId": "675a20000000000000000001",
  "contributorName": "Groom's family",
  "side": "groom_side",
  "amountMinor": 50000000,
  "contributionDate": "2026-12-12",
  "paymentMethod": "bank_transfer",
  "notes": "Initial wedding contribution",
  "createdAt": "2026-12-12T10:00:00.000Z",
  "updatedAt": "2026-12-12T10:00:00.000Z"
}
```

The example contribution represents ₹5,00,000.

**Important rules:**

- Contributions are recorded independently from expenses.
- A direct payment made by a family member to a vendor should be recorded against the relevant expense's `paidByName`.
- Do not record the same direct vendor payment as a contribution to the wedding fund unless the money was actually contributed to that fund.

---

## 5. Database relationships

The following relationship model describes how the collections connect.

```text
User
 |
 | 1 : 0..1
 |
Wedding
 |
 +---- Events
 |
 +---- Guests
 |       |
 |       +---- optional Household
 |       |
 |       +---- GuestEvents ---- Events
 |
 +---- Tasks
 |
 +---- Expenses
 |
 +---- Contributions
```

### Relationship details

| Relationship           | Type                             | Explanation                                                                                         |
| ---------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------- |
| User → Wedding         | One-to-many workspace membership | One owned wedding and multiple manager memberships; `activeWeddingId` selects the current workspace |
| Wedding → Event        | One-to-many                      | A wedding has multiple functions                                                                    |
| Wedding → Guest        | One-to-many                      | A wedding has multiple guests                                                                       |
| Wedding → Household    | One-to-many                      | A wedding can have multiple household groups                                                        |
| Household → Guest      | One-to-many                      | A household can contain multiple guests                                                             |
| Guest → Event          | Many-to-many                     | Connected through `guestEvents`                                                                     |
| Wedding → Task         | One-to-many                      | A wedding has multiple tasks                                                                        |
| Wedding → Expense      | One-to-many                      | A wedding has multiple expenses                                                                     |
| Wedding → Contribution | One-to-many                      | A wedding has multiple contributions                                                                |
| Wedding → Vendor       | One-to-many                      | A wedding manages its own selected vendor bookings                                                  |
| Vendor → Event         | Many-to-many                     | A vendor can be assigned to multiple wedding events                                                 |

### Why use a separate `guestEvents` collection?

Consider a wedding with 300 guests and 5 functions.

Not every guest will be invited to every function. Storing all RSVP information inside the guest document would make event-specific attendance difficult to manage.

Instead, each assignment is stored separately:

```text
Guest: Rahul
  |
  +---- Wedding Ceremony: Attending
  |
  +---- Reception: Pending
  |
  +---- Haldi: No assignment
```

This design makes it easier to calculate the guest count for each event and track responses independently.

---

## 6. Index design

Indexes improve query performance and protect important uniqueness rules.

| Collection           | Index                                             | Purpose                                             |
| -------------------- | ------------------------------------------------- | --------------------------------------------------- |
| `users`              | `{ email: 1 }` unique                             | Prevent duplicate accounts                          |
| `sessions`           | `{ tokenHash: 1 }` unique                         | Find a session securely                             |
| `sessions`           | `{ expiresAt: 1 }` TTL                            | Clean up expired sessions                           |
| `sessions`           | `{ userId: 1 }`                                   | Find sessions for an account                        |
| `weddings`           | `{ ownerId: 1 }` unique                           | One owned wedding per account                       |
| `weddings`           | `{ managerIds: 1 }`                               | Find workspaces managed by an account               |
| `weddingInvitations` | `{ tokenHash: 1 }` unique                         | Resolve invitation links without storing raw tokens |
| `weddingInvitations` | `{ weddingId: 1, email: 1, expiresAt: 1 }`        | Find active invitations for a workspace and address |
| `events`             | `{ weddingId: 1, eventDate: 1, startTime: 1 }`    | List wedding events by date                         |
| `guests`             | `{ weddingId: 1, name: 1 }`                       | Search or list guests                               |
| `guests`             | `{ weddingId: 1, householdId: 1 }`                | List household members                              |
| `households`         | `{ weddingId: 1, householdName: 1 }`              | Find households                                     |
| `guestEvents`        | `{ weddingId: 1, guestId: 1, eventId: 1 }` unique | Prevent duplicate assignments                       |
| `guestEvents`        | `{ weddingId: 1, eventId: 1, rsvpStatus: 1 }`     | Event guest and RSVP lists                          |
| `tasks`              | `{ weddingId: 1, status: 1, dueDate: 1 }`         | Dashboard task queries                              |
| `tasks`              | `{ weddingId: 1, eventId: 1, dueDate: 1 }`        | Event-specific tasks                                |
| `expenses`           | `{ weddingId: 1, expenseDate: 1 }`                | Expense history                                     |
| `expenses`           | `{ weddingId: 1, eventId: 1 }`                    | Event expense summaries                             |
| `vendors`            | `{ weddingId: 1, name: 1 }`                       | Wedding vendor directory                            |
| `vendors`            | `{ weddingId: 1, category: 1, bookingStatus: 1 }` | Vendor category and booking filters                 |
| `contributions`      | `{ weddingId: 1, contributionDate: 1 }`           | Contribution history                                |

Indexes should be created through controlled Mongoose schema or database migrations. In production, review actual query patterns before adding more indexes because every extra index uses storage and adds write overhead.

---

## 7. Data validation and integrity rules

MongoDB references do not automatically enforce relational foreign-key constraints. The application service layer must validate relationships before saving data.

### 7.1 Wedding ownership

Every wedding-related document must have a valid `weddingId`.

For every protected request:

1. Authenticate the current user.
2. Read the user's `activeWeddingId`.
3. Verify that the wedding exists and belongs to the user.
4. Query or modify the requested resource using that wedding ID.

Never trust a `weddingId` supplied by the frontend without checking ownership.

### 7.2 Cross-collection validation

Before creating or updating a related record:

- An event must belong to the authenticated wedding.
- A guest must belong to the authenticated wedding.
- A household must belong to the authenticated wedding.
- A guest-event assignment must use a guest and event from the same wedding.
- A task or expense event reference must belong to the same wedding.
- A contribution must belong to the authenticated wedding.

### 7.3 Numeric validation

- Budget, expense, and contribution amounts must be non-negative integers.
- Financial values must be safe integers.
- `plusOnesAllowed` and `plusOnesAttending` must be non-negative integers.
- `plusOnesAttending` cannot exceed `plusOnesAllowed`.
- When an actual expense amount is known, validate the payment values and display any overpayment clearly.

### 7.4 Enum validation

Use fixed allowed values for fields such as:

- Event type and event status
- Guest side and food preference
- RSVP status
- Task priority and status
- Expense category
- Contribution side and payment method

This prevents inconsistent values such as `attend`, `Attending`, and `yes` from appearing in the same collection.

---

## 8. Important database operations

### 8.1 Creating a wedding

When an account creates a wedding:

1. Check that the authenticated user does not already own an active wedding.
2. Create a wedding document.
3. Update `users.activeWeddingId` with the new wedding ID.
4. Enforce the unique `weddings.ownerId` index as a final protection against concurrent creation.

Use a MongoDB transaction for the wedding creation and user update so that both operations succeed or fail together.

### 8.2 Assigning a guest to an event

When the account owner assigns a guest to an event:

1. Verify that the guest belongs to the active wedding.
2. Verify that the event belongs to the same wedding.
3. Create a `guestEvents` document with `rsvpStatus: pending`.
4. Enforce the unique guest-event index to prevent duplicate assignments.

### 8.3 Updating RSVP

When the guest's response changes:

1. Find the correct guest-event assignment.
2. Validate the new RSVP status.
3. Update `rsvpStatus`.
4. Set `respondedAt` when a response is recorded.

### 8.4 Deleting a household

1. Verify household ownership.
2. Set its guests' `householdId` to null.
3. Delete the household document.

The guest records must remain intact.

### 8.5 Deleting an event

1. Verify event ownership.
2. Delete the event's `guestEvents` assignments.
3. Set matching tasks' and expenses' `eventId` values to null, and remove the event ID from matching vendors' `eventIds` arrays so the other records are preserved.
4. Delete the event.

Use a transaction so these changes stay consistent.

### 8.6 Deleting a wedding

The user can delete their wedding while keeping their account.

The deletion process must:

1. Verify the account owns the wedding.
2. Require an explicit confirmation in the application.
3. Remove the wedding's events, guests, households, guest-event assignments, tasks, expenses, contributions, and vendors.
4. Delete the wedding document.
5. Set `users.activeWeddingId` to null.
6. Keep the user account and its authentication sessions.

For the expected MVP data volume, a transaction-based cleanup can be considered. If the amount of data becomes too large for a single transaction or serverless request, switch to an idempotent, staged cleanup process using a `deleting` state and a background worker.

---

## 9. Dashboard data calculations

The dashboard should use the wedding ID to calculate its summary values.

| Dashboard value          | Calculation                                    |
| ------------------------ | ---------------------------------------------- |
| Total events             | Count documents in `events`                    |
| Total guests             | Count documents in `guests`                    |
| Guest count for an event | Count matching `guestEvents`                   |
| Attending guests         | Count assignments with `rsvpStatus: attending` |
| Pending RSVPs            | Count assignments with `rsvpStatus: pending`   |
| Pending tasks            | Count tasks not completed or cancelled         |
| Completed tasks          | Count tasks with `status: completed`           |
| Total wedding budget     | Read `weddings.totalBudgetMinor`               |
| Actual expenses          | Sum known `expenses.actualAmountMinor` values  |
| Remaining budget         | Total budget minus actual expenses             |
| Amount paid              | Sum `expenses.amountPaidMinor`                 |
| Total contributions      | Sum `contributions.amountMinor`                |

All financial calculations should use integer minor units.

**Important distinction:** Contributions are incoming funds, while expenses are outgoing spending. Keep them as separate dashboard figures rather than adding contributions to the planned budget or counting them as expenses.

For the MVP, these calculations can be implemented with MongoDB aggregation pipelines behind a dashboard summary service.

---

## 10. Data isolation and security

Every wedding-owned collection includes a `weddingId` field. This is a central security boundary.

For example, an expense query should be scoped to the authenticated wedding:

```javascript
const expenses = await Expense.find({
  weddingId: authenticatedWeddingId,
});
```

Avoid queries that retrieve a document only by its `_id` and then return it without checking wedding ownership.

Additional security rules:

- Hash passwords using Argon2id.
- Store only hashed session tokens.
- Use HTTP-only, Secure cookies in production.
- Apply appropriate SameSite cookie settings and CSRF protection for state-changing requests.
- Rate-limit login and password-reset endpoints.
- Validate incoming data with Zod before database operations.
- Use Mongoose validation as an additional safeguard.
- Never expose password hashes or session token hashes in API responses.
- Keep MongoDB credentials in environment variables.
- Use least-privilege database credentials.
- Do not allow the frontend to decide which user owns a wedding resource.

---

## 11. Suggested Mongoose model organization

Each collection should have a separate model file.

```text
src/
├── lib/
│   └── db/
│       └── mongoose.ts
│
├── models/
│   ├── User.ts
│   ├── Session.ts
│   ├── Wedding.ts
│   ├── Event.ts
│   ├── Guest.ts
│   ├── Household.ts
│   ├── GuestEvent.ts
│   ├── Task.ts
│   ├── Expense.ts
│   └── Contribution.ts
│
├── modules/
│   ├── auth/
│   ├── wedding/
│   ├── events/
│   ├── guests/
│   ├── households/
│   ├── guest-events/
│   ├── tasks/
│   ├── expenses/
│   └── contributions/
│
└── app/
    └── api/
```

Keep database models separate from business logic. For example, the guest module should contain the logic for creating guests and assigning them to households, while the `Guest.ts` model should define the database schema.

---

## 12. Future database extensions

The following collections are intentionally outside the MVP:

| Future collection      | Purpose                                                      |
| ---------------------- | ------------------------------------------------------------ |
| `invitations`          | Digital invitation records                                   |
| `invitationDeliveries` | WhatsApp and email delivery tracking                         |
| `accommodations`       | Guest accommodation arrangements                             |
| `travelArrangements`   | Guest travel and transport                                   |
| `seatingAssignments`   | Guest seating plans                                          |
| `mediaAlbums`          | Wedding photo and video galleries                            |
| `expensePayments`      | Multiple payments and multiple payers for one expense        |
| `collaborators`        | Advanced per-module team roles beyond Wedding Manager access |
| `activityLogs`         | Audit trail for important changes                            |

Future collections should follow the same wedding ownership and data-isolation rules.

---

## 13. Final database design decisions

| Decision               | Selected approach                                                       |
| ---------------------- | ----------------------------------------------------------------------- |
| Database               | MongoDB Atlas                                                           |
| ODM                    | Mongoose                                                                |
| Account relationship   | One owned wedding; multiple manager memberships; one selected workspace |
| Wedding ownership      | `ownerId` reference in `weddings`                                       |
| Guest management       | Separate `guests` collection                                            |
| Household grouping     | Optional                                                                |
| Event-wise invitations | `guestEvents` linking collection                                        |
| RSVP tracking          | Per guest per event                                                     |
| Task assignment        | Responsible person's name                                               |
| Expense tracking       | Separate `expenses` collection                                          |
| Vendor bookings        | Separate `vendors` collection with embedded payment history             |
| Family contributions   | Separate `contributions` collection                                     |
| Money storage          | Integer paise for INR                                                   |
| Date handling          | Date-only strings for planned calendar dates                            |
| Timestamps             | UTC MongoDB Date values                                                 |
| Data isolation         | `weddingId` on every wedding-owned document                             |
| Wedding deletion       | Delete wedding data, retain user account                                |

## 14. Conclusion

The database is designed around the Wedding as the central entity. Each wedding owns its events, guests, households, tasks, expenses, contributions, and vendor bookings.

The separate `guestEvents` collection supports event-specific guest lists and RSVP tracking without duplicating guest information. Optional household grouping supports family-level guest management without making it mandatory.

The design keeps vendor bookings separate from the future vendor discovery marketplace, document storage, accommodation, and wedding-day coordination.

**Recommended implementation order:**

1. MongoDB connection and common database configuration.
2. User and Session models.
3. Wedding model and wedding creation flow.
4. Event model.
5. Guest and Household models.
6. GuestEvent model and RSVP functionality.
7. Task model.
8. Expense and Contribution models.
9. Dashboard aggregation queries.

This order builds the core ownership structure first, then adds the wedding planning features on top of it.
