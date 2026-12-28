# Make My Marriage

## Product Requirements Document (PRD)

**Version:** 1.0  
**Release:** MVP  
**Product category:** Wedding Planning & Management  
**Target audience:** Indian couples

---

## 1. Product overview

Make My Marriage is an all-in-one wedding planning and management web application designed to simplify the process of organizing Indian weddings.

Indian weddings involve multiple functions, large guest lists, several expenses, different schedules, and many responsibilities. Managing everything through spreadsheets, WhatsApp conversations, phone calls, and notebooks can become confusing.

Make My Marriage will bring the most important wedding-planning activities into one centralized platform.

The account owner will be able to create a wedding, organize events, manage guests, track tasks, monitor expenses, and view the complete wedding progress through a single dashboard.

### Product vision

To make Indian wedding planning simple, organized, transparent, and stress-free.

### Core value proposition

**Everything required to plan and manage a wedding, in one place.**

---

## 2. Problem statement

Planning an Indian wedding creates several management challenges:

1. Multiple wedding events need to be organized separately.
2. Guest lists become difficult to maintain, especially across different functions.
3. Expenses are spread across multiple categories and vendors.
4. Important planning tasks and deadlines are easily missed.
5. It is difficult to understand the overall wedding progress.
6. There is no single place to monitor the entire wedding.

### Proposed solution

A centralized wedding management application that connects events, guests, tasks, and expenses.

Every module should be connected to the wedding so that the user can understand the complete situation without switching between multiple applications.

---

## 3. Target users

### Primary users

**Bride and groom**

They are the primary customers who create an account and manage their wedding.

Typical needs:

- Organize wedding functions.
- Maintain guest lists.
- Track wedding expenses.
- Manage planning activities.
- Monitor deadlines.
- Understand overall wedding progress.

### Account ownership

For the MVP:

- One account can create one wedding.
- One account owner is responsible for wedding ownership and team access.
- The owner can invite family members as Wedding Managers by email.
- A manager can join multiple wedding workspaces and switch between them.
- The account owner can enter both bride and groom details.
- Guests do not need an account to be stored in the guest list.

This keeps the first release simple.

---

## 4. MVP scope and functional requirements

The first release will contain seven main areas:

1. Authentication and wedding setup.
2. Wedding dashboard.
3. Event management.
4. Guest management.
5. Task management.
6. Budget and expense management.
7. Vendor management.

Authentication and wedding setup form the foundation; the remaining areas provide wedding planning and vendor booking management.

### Module 1: Authentication and wedding setup

**Objective:** Allow a user to securely create an account and establish their wedding workspace.

Functional requirements:

- User registration.
- User login.
- Logout.
- Forgot password and password reset.
- Basic account profile.
- Create one wedding per account.
- Enter bride and groom names.
- Set wedding date.
- Set wedding location.
- Set total estimated wedding budget.
- Edit wedding details.
- Invite a Wedding Manager by email.
- Accept or decline an invitation after account creation or sign in.
- Switch between wedding workspaces where the account is owner or manager.

**Acceptance criteria:**

- A new user can register and log in.
- A user cannot create a second wedding under the same account.
- A logged-in user can access weddings they own or have accepted an invitation to manage.
- The user can update basic wedding information.
- Only the wedding owner can send or revoke manager invitations.
- Invitation acceptance requires an authenticated account with the invited email address.
- Accepting an invitation opens the existing workspace without wedding setup.
- Managers can switch between every workspace they own or manage.

### Module 2: Wedding dashboard

**Objective:** Give users a complete overview of their wedding planning activities.

Dashboard components:

| Component         | Description                      |
| ----------------- | -------------------------------- |
| Wedding countdown | Remaining days until the wedding |
| Total events      | Number of created events         |
| Total guests      | Number of registered guests      |
| Pending tasks     | Tasks that are not completed     |
| Completed tasks   | Finished tasks                   |
| Total budget      | Estimated wedding budget         |
| Total expenses    | Actual recorded expenditure      |
| Remaining budget  | Budget minus actual expenses     |
| Upcoming events   | Next scheduled functions         |
| Recent activities | Latest planning updates          |

**Acceptance criteria:**

- Dashboard statistics are calculated from actual application data.
- Adding an event updates the event count.
- Adding a guest updates guest statistics.
- Completing a task updates task statistics.
- Recording an expense updates the budget overview.

### Module 3: Event management

**Objective:** Allow users to create and manage multiple wedding functions independently.

Example wedding events:

- Engagement.
- Roka.
- Haldi.
- Mehendi.
- Sangeet.
- Wedding ceremony.
- Reception.
- Walima.
- Custom events.

Functional requirements:

- Create an event.
- View all events.
- Edit an event.
- Delete an event.
- Set an event date and time.
- Add a venue.
- Add an event description.
- Set an estimated event budget.
- View individual event details.
- Connect guests and tasks to an event.

Suggested event fields:

| Field        | Example          |
| ------------ | ---------------- |
| Event name   | Haldi            |
| Event date   | 15 February 2027 |
| Start time   | 10:00 AM         |
| End time     | 1:00 PM          |
| Venue        | Family residence |
| Description  | Haldi ceremony   |
| Event budget | ₹50,000          |
| Status       | Planned          |

**Acceptance criteria:**

- Users can create any number of wedding events.
- Users can create custom event names.
- Events can be edited and deleted.
- Each event has its own guests, tasks, and expense associations.
- Upcoming events can be displayed in chronological order.

### Module 4: Guest management

**Objective:** Maintain a centralized guest database and control which guests are associated with which wedding functions.

This module is particularly important for Indian weddings because every guest may not be invited to every function.

Functional requirements:

- Add a guest.
- Edit guest information.
- Delete a guest.
- View all guests.
- Search and filter guests.
- Group guests into households.
- Add family members to a household.
- Categorize guests by relationship.
- Associate guests with individual events.
- Track event-wise RSVP status manually.
- Record guest count and accompanying members.
- Store food preferences.

Suggested guest fields:

| Field           | Example            |
| --------------- | ------------------ |
| Name            | Rahul Sharma       |
| Phone           | Guest phone number |
| Email           | Guest email        |
| Relationship    | Friend             |
| Household       | Sharma Family      |
| Category        | Groom side         |
| Plus-one count  | 1                  |
| Food preference | Vegetarian         |
| Notes           | Close friend       |

Suggested guest categories:

- Bride's family.
- Groom's family.
- Friends.
- Office colleagues.
- Relatives.
- Other.

**Event-specific guest management**

Example:

| Guest | Haldi | Wedding | Reception |
| ----- | ----- | ------- | --------- |
| Rahul | Yes   | Yes     | Yes       |
| Amit  | No    | Yes     | Yes       |
| Priya | Yes   | Yes     | No        |

RSVP statuses:

- Pending.
- Attending.
- Not attending.
- Maybe.

Owners can update RSVP statuses manually or prepare private, expiring RSVP links for selected guests and events. Invitation links open the guest's email or WhatsApp app for the owner to send; guests can submit event-specific responses from the link.

**Acceptance criteria:**

- Users can add and manage guests.
- Users can create household groups.
- A guest can be assigned to multiple events.
- RSVP status can be tracked independently for each event.
- Users can search guests by name and filter by category or event.
- Owners can prepare email or WhatsApp invitations and guests can submit event-specific RSVPs through private links.

### Module 5: Task management

**Objective:** Help users organize wedding-planning activities and ensure important responsibilities are completed on time.

Functional requirements:

- Create tasks.
- Edit tasks.
- Delete tasks.
- Set task title and description.
- Categorize tasks by wedding-planning area.
- Associate a task with a wedding event.
- Set task deadlines.
- Set task priority.
- Update task status.
- Assign a responsible person's name.
- Filter tasks by status and priority.
- Display overdue tasks.

Task priority:

- Low.
- Medium.
- High.
- Urgent.

Task status:

- To do.
- In progress.
- Completed.
- Cancelled.

Task categories include venue and decoration, catering and food, clothing and jewellery, photography and videography, invitations, guest accommodation, transportation, wedding ceremony, entertainment, and other.

Example:

| Task             | Event     | Deadline | Priority | Status      |
| ---------------- | --------- | -------- | -------- | ----------- |
| Book venue       | Wedding   | 10 Jan   | High     | Completed   |
| Finalize flowers | Haldi     | 15 Jan   | Medium   | In progress |
| Confirm catering | Reception | 20 Jan   | High     | To do       |

Task responsibility is a planning field. Wedding Manager workspace access is controlled separately from task assignment.

**Acceptance criteria:**

- Users can create and update tasks.
- Tasks can be associated with wedding events.
- Tasks can be marked as completed.
- Overdue and pending tasks can be identified.
- Dashboard statistics reflect task status.

### Module 6: Budget and expense management

**Objective:** Help users track estimated expenses, actual spending, and remaining wedding budget.

Functional requirements:

- Set total wedding budget.
- Add expense categories.
- Add expenses.
- Edit and delete expenses.
- Associate expenses with events.
- Store vendor or payee information as a simple text field.
- Track estimated versus actual expenditure.
- Record payment status.
- Record advance and remaining amounts.
- Record family contributions.
- View overall spending.

Example expense categories:

- Venue.
- Catering.
- Decoration.
- Photography.
- Clothing.
- Makeup.
- Transportation.
- Accommodation.
- Gifts.
- Miscellaneous.

Suggested expense fields:

| Field             | Example        |
| ----------------- | -------------- |
| Expense name      | Catering       |
| Category          | Food           |
| Associated event  | Wedding        |
| Estimated amount  | ₹1,50,000      |
| Actual amount     | ₹1,65,000      |
| Amount paid       | ₹1,00,000      |
| Remaining payment | ₹65,000        |
| Payment status    | Partially paid |
| Paid by           | Groom's family |

Important calculations:

**Remaining budget = Total budget - Total actual expenses**

**Remaining payment = Actual expense - Amount paid**

**Budget utilization = (Total actual expenses / Total budget) × 100**

The application should also display event-wise and family-wise expenditure summaries.

**Acceptance criteria:**

- Users can record expenses.
- Expenses can be associated with events and categories.
- Actual expenses are reflected in the dashboard.
- Users can identify unpaid and partially paid expenses.
- Family contributions can be recorded separately.
- The system displays budget utilization.

### Module 7: Vendor management

**Objective:** Keep selected wedding vendors, their event bookings, contact details, and payment progress together.

Functional requirements:

- Add, view, edit, and remove wedding vendors.
- Categorize vendors by service (photography, catering, decoration, makeup, venue, planning, music, transportation, mehndi, or other).
- Store a contact person, phone number, optional email, business address, and notes.
- Track a booking status of pending, confirmed, or cancelled.
- Assign a vendor to one or more wedding events.
- Record booking and service dates.
- Store an agreed package amount and dated vendor payments; derive the outstanding balance.
- Search, filter, sort, and export the wedding's vendor list.

Vendor payments are tracked with the vendor booking and are not automatically copied into the expense collection. This avoids double-counting spending in dashboard totals. Users can continue recording budget expenses separately.

---

## 5. MVP user journey

The expected user journey:

1. User visits Make My Marriage.
2. User registers an account.
3. User logs in.
4. User creates their wedding.
5. User enters bride and groom information.
6. User sets their wedding date and total budget.
7. User reaches the wedding dashboard.
8. User creates wedding events.
9. User adds guests and assigns them to events.
10. User creates planning tasks.
11. User records budget estimates and expenses.
12. User regularly monitors wedding progress through the dashboard.

The application should make this journey straightforward, even for users who are not technically experienced.

---

## 6. Non-functional requirements

### Security

- Secure password storage.
- Authentication-protected application pages.
- Authorization on every private data operation.
- Wedding data must be isolated by account.
- Input validation and secure file handling.

### Performance

- Dashboard should load efficiently.
- Search and filtering should remain responsive.
- Database queries should retrieve only the required wedding data.

### Usability

- Responsive desktop, tablet, and mobile layouts.
- Simple navigation.
- Clear forms and error messages.
- Easy-to-understand dashboard.
- Consistent design across modules.

### Data integrity

- Validate dates, amounts, and required fields.
- Avoid duplicate wedding records for the same account.
- Maintain accurate budget calculations.
- Prevent invalid guest-event associations.

---

## 7. Features explicitly excluded from MVP

To avoid scope creep, the following features will not be included in the first release.

| Feature                                                 | Planned stage |
| ------------------------------------------------------- | ------------- |
| Rich digital invitation builder                         | Phase 2       |
| Automated WhatsApp/email delivery and delivery tracking | Phase 2       |
| Wedding website                                         | Phase 3       |
| Vendor discovery marketplace                            | Not planned   |
| Accommodation management                                | Phase 2       |
| Travel and pickup management                            | Phase 2       |
| Live streaming                                          | Phase 3       |
| QR-based shared photo gallery                           | Phase 3       |
| Seating management                                      | Phase 3       |
| Advanced team roles and per-module permissions          | Phase 2       |
| Emergency coordination                                  | Phase 2       |
| Wedding-day run sheet                                   | Phase 2       |
| Advanced analytics                                      | Phase 3       |

Vendor discovery is not planned. The dedicated vendor management module tracks vendors already selected by the wedding workspace; it does not provide a marketplace or vendor recommendations. Expense vendor/payee text remains available for expense records that are not managed through a vendor booking.

---

## 8. Initial data model

The wedding will be the central entity of the application.

Proposed database collections:

### User

- _id
- name
- email
- passwordHash
- createdAt

### Wedding

- _id
- ownerId
- brideName
- groomName
- weddingDate
- location
- totalBudget
- currency
- createdAt
- updatedAt

### Event

- _id
- weddingId
- name
- description
- eventDate
- startTime
- endTime
- venue
- estimatedBudget
- status

### Guest

- _id
- weddingId
- householdId
- name
- phone
- email
- relationship
- category
- foodPreference
- plusOneCount
- notes

### Household

- _id
- weddingId
- householdName
- address
- notes

### GuestEvent

- _id
- weddingId
- guestId
- eventId
- invitationStatus
- rsvpStatus
- respondedAt

### Task

- _id
- weddingId
- eventId
- title
- description
- assignedPerson
- deadline
- priority
- status

### Expense

- _id
- weddingId
- eventId
- title
- category
- estimatedAmount
- actualAmount
- amountPaid
- paidBy
- paymentStatus
- paymentDate
- notes

### Vendor

- _id
- weddingId
- name
- category
- contactPerson
- phone
- email
- bookingStatus
- eventIds
- bookingDate
- serviceDate
- agreedAmountMinor
- payments (amountMinor, paidOn, note)
- address
- notes
- createdAt
- updatedAt

**Important database principle:** Every wedding-related record should contain a weddingId. All data queries must also check that the logged-in user owns the wedding. This prevents one user's data from appearing in another user's account.

The GuestEvent collection is important because one guest can attend multiple events, and each event needs an independent RSVP status.

---

## 9. MVP success criteria

The first version will be considered successful when a user can:

- Create an account and a wedding.
- Set up multiple wedding events.
- Maintain and organize a guest database.
- Assign guests to individual events.
- Track RSVP statuses manually.
- Create and complete planning tasks.
- Set a wedding budget.
- Record and monitor expenses.
- See accurate statistics on the dashboard.
- Access all wedding information from a mobile or desktop browser.

The initial product should be tested with realistic wedding data, including multiple functions, households, and expenses.

---

## 10. Future product roadmap

### Phase 1 — MVP: Wedding planning foundation

- Authentication.
- Wedding setup.
- Dashboard.
- Event management.
- Guest management.
- Task planner.
- Budget and expenses.

### Phase 2 — Wedding coordination

- Digital invitations.
- WhatsApp and email integration.
- Automatic RSVP collection.
- Reminder notifications.
- Vendor management.
- Accommodation and travel.
- Emergency and day-of coordination.

### Phase 3 — Wedding experience

- Wedding website.
- Live streaming.
- QR photo sharing.
- Seating management.
- Advanced family collaboration roles and per-module permissions.
- Advanced analytics.

---

## 11. Product principles

The following principles should guide development:

1. **Simplicity first:** Avoid unnecessary complexity in the initial release.
2. **Event-centric planning:** Every wedding function should have its own guests, tasks, and expenses.
3. **Centralized information:** The user should not need multiple tools for basic wedding planning.
4. **Scalable architecture:** New modules should integrate without rebuilding the foundation.
5. **Indian wedding flexibility:** Allow custom functions and traditions rather than assuming every wedding is identical.
6. **Data privacy:** Wedding information and guest contact details must be protected.

---

## 12. Final MVP definition

Make My Marriage is a wedding management application that enables a bride or groom to create a wedding workspace and manage multiple events, guests, event-wise guest lists, planning tasks, wedding expenses, and selected vendor bookings from one centralized dashboard.

**The primary goal of the MVP is not to provide every possible wedding service. It is to solve the four core problems of wedding planning:**

- What needs to happen?
- Who is invited to which event?
- What needs to be completed?
- How much money is being spent?

Once these problems are solved reliably, the application can expand into a complete Indian wedding management platform.
