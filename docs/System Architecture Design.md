# Make My Marriage

# System Design & Architecture Document

**Document Version:** 1.0  
**Project:** Make My Marriage  
**Architecture:** Modular Monolith  
**Release Scope:** MVP  
**Last Updated:** December 2026

---

# 1. Introduction

## 1.1 Purpose

This document describes the system architecture, technical decisions, database design, application modules, API structure, security requirements, and deployment architecture for Make My Marriage.

The purpose is to establish a clear technical foundation before implementation begins.

## 1.2 Product overview

Make My Marriage is a full-stack web application designed to help Indian couples organize and manage their weddings through one centralized platform.

The application will provide functionality for managing:

- Multiple wedding events.
- Guests and household groups.
- Event-specific guest assignments.
- Wedding planning tasks.
- Wedding budgets and expenses.

Each account can own one wedding and manage multiple invited wedding workspaces. `activeWeddingId` identifies the workspace currently selected in the dashboard.

## 1.3 Architectural goals

1. Keep the architecture simple and maintainable.
2. Use a modular monolith rather than microservices.
3. Maintain clear separation of business responsibilities.
4. Protect wedding information through strict ownership verification.
5. Support future functionality without major architectural changes.
6. Provide a responsive and reliable user experience.
7. Keep deployment and infrastructure costs manageable.

---

# 2. Technology Stack

| Layer                | Technology               |
| -------------------- | ------------------------ |
| Architecture         | Modular Monolith         |
| Frontend framework   | Next.js                  |
| Frontend library     | React                    |
| Backend runtime      | Node.js                  |
| Programming language | TypeScript               |
| Database             | MongoDB Atlas            |
| ODM                  | Mongoose                 |
| API architecture     | REST                     |
| API implementation   | Next.js Route Handlers   |
| Authentication       | Custom authentication    |
| Session management   | Database-backed sessions |
| Password hashing     | Argon2id                 |
| Validation           | Zod                      |
| Styling              | Tailwind CSS             |
| UI components        | Shadcn UI                |
| Deployment           | Vercel                   |
| Database hosting     | MongoDB Atlas            |

### 2.1 Technology responsibilities

**Next.js**

- Render application pages.
- Handle frontend routing.
- Implement backend API endpoints.
- Handle server-side operations.

**Node.js**

- Execute server-side application logic.

**MongoDB Atlas**

- Store user accounts.
- Store wedding information.
- Store events, guests, tasks, and expenses.

**Mongoose**

- Define database schemas.
- Validate data.
- Manage database operations.
- Handle relationships between documents.

**Zod**

- Validate incoming API requests.
- Ensure data types and required fields are correct.

---

# 3. High-Level System Architecture

## 3.1 Architecture overview

The application will follow a Modular Monolithic Architecture.

All business modules will exist inside one Next.js application and will be deployed as one application.

The modules will be logically separated, even though they share the same deployment and database infrastructure.

### Architecture flow

Browser → Next.js Application → Business Modules → MongoDB Atlas

### Component responsibilities

**Client layer**

- User interface.
- Forms and interactions.
- Dashboard.
- Data presentation.

**Application layer**

- API endpoints.
- Request validation.
- Authentication.
- Authorization.
- Business logic.

**Data access layer**

- Mongoose models.
- Database queries.
- Data persistence.
- Ownership-scoped queries.

**Database layer**

- MongoDB collections.
- Indexes.
- Document relationships.

## 3.2 Architectural diagram

```mermaid
flowchart TB
    U[User / Browser]

    subgraph V["Vercel Deployment"]
        N[Next.js Application]

        subgraph APP["Application Layer"]
            API[REST API Route Handlers]
            AUTH[Authentication Module]
            W[Wedding Module]
            E[Event Module]
            G[Guest Module]
            T[Task Module]
            B[Budget Module]
        end

        subgraph CORE["Core Infrastructure"]
            VAL[Zod Validation]
            SVC[Business Services]
            DAL[Data Access Layer]
            DBM[Mongoose Models]
        end
    end

    M[(MongoDB Atlas)]

    U --> N
    N --> API
    API --> AUTH
    API --> VAL
    VAL --> W
    VAL --> E
    VAL --> G
    VAL --> T
    VAL --> B
    W --> SVC
    E --> SVC
    G --> SVC
    T --> SVC
    B --> SVC
    SVC --> DAL
    DAL --> DBM
    DBM --> M
```

---

# 4. Application Module Design

The application will contain the following business modules.

## 4.1 Authentication Module

Responsibilities:

- User registration.
- User login.
- User logout.
- Password hashing.
- Session creation.
- Session validation.
- Session revocation.
- Password reset.
- Email verification.

Dependencies:

- User model.
- Session model.
- Authentication utilities.

## 4.2 Wedding Module

Responsibilities:

- Create wedding.
- Retrieve wedding details.
- Update wedding information.
- Manage wedding budget.
- Manage wedding location.
- Delete wedding.
- Enforce one owned wedding per account and verify manager membership on shared workspace reads.

The Wedding module represents the central entity of the application.

## 4.3 Event Module

Responsibilities:

- Create wedding events.
- Update events.
- Delete events.
- Retrieve all events.
- Retrieve individual event details.
- Manage event dates and venues.
- Associate tasks, guests, and expenses with events.

## 4.4 Guest Module

Responsibilities:

- Add and update guests.
- Delete guests.
- Search and filter guests.
- Manage households.
- Assign guests to events.
- Track event-specific RSVP status.

## 4.5 Task Module

Responsibilities:

- Create tasks.
- Update tasks.
- Delete tasks.
- Manage priorities.
- Manage task deadlines.
- Track task completion.
- Associate tasks with events.

## 4.6 Budget Module

Responsibilities:

- Manage estimated wedding budget.
- Record expenses.
- Track payments.
- Track family contributions.
- Generate expense summaries.
- Calculate budget utilization.
- Associate expenses with events.

## 4.7 Vendor Module

Responsibilities:

- Create, list, update, and remove selected wedding vendors.
- Validate each vendor's event assignments against the active wedding.
- Store booking status, contacts, package amount, and payment entries.
- Derive paid amount and outstanding balance from payment history.
- Keep vendor payment tracking separate from dashboard expense totals.

---

# 5. Project Folder Structure

The project will follow a feature-oriented structure.

```text
make-my-marriage/
│
├── public/
│
├── src/
│   │
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── signup/
│   │   │
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/
│   │   │   ├── events/
│   │   │   ├── guests/
│   │   │   ├── tasks/
│   │   │   └── budget/
│   │   │
│   │   └── api/
│   │       ├── auth/
│   │       ├── wedding/
│   │       ├── events/
│   │       ├── guests/
│   │       ├── households/
│   │       ├── guest-events/
│   │       ├── tasks/
│   │       └── expenses/
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.model.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.repository.ts
│   │   │   ├── auth.validation.ts
│   │   │   └── auth.types.ts
│   │   │
│   │   ├── wedding/
│   │   ├── events/
│   │   ├── guests/
│   │   ├── households/
│   │   ├── guest-events/
│   │   ├── tasks/
│   │   └── expenses/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── shared/
│   │
│   ├── lib/
│   │   ├── db/
│   │   │   └── connection.ts
│   │   ├── auth/
│   │   ├── errors/
│   │   └── utils/
│   │
│   ├── types/
│   │
│   └── config/
│
├── .env.local
├── .env.example
├── next.config.ts
├── package.json
└── tsconfig.json
```

Each business module should own its models, validation, services, repositories, and types.

Route Handlers should remain lightweight and delegate business operations to the corresponding service.

---

# 6. Database Architecture

## 6.1 Database selection

MongoDB Atlas will be used as the managed database service.

The database will use separate collections for independently managed entities.

## 6.2 Collection design

The initial database will contain the following collections:

1. users
2. sessions
3. weddings
4. events
5. guests
6. households
7. guestEvents
8. tasks
9. expenses
10. vendors

## 6.3 Entity relationships

```mermaid
erDiagram
    USER ||--o| WEDDING : owns
    USER }o--o{ WEDDING : manages
    USER ||--o{ SESSION : has

    WEDDING ||--o{ EVENT : contains
    WEDDING ||--o{ GUEST : contains
    WEDDING ||--o{ HOUSEHOLD : contains
    WEDDING ||--o{ TASK : contains
    WEDDING ||--o{ EXPENSE : contains
    WEDDING ||--o{ VENDOR : books

    HOUSEHOLD o|--o{ GUEST : groups

    GUEST ||--o{ GUEST_EVENT : assigned
    EVENT ||--o{ GUEST_EVENT : includes

    EVENT o|--o{ TASK : organizes
    EVENT o|--o{ EXPENSE : tracks
    EVENT }o--o{ VENDOR : serves
```

### Relationship rules

- One user can own at most one wedding and manage multiple invited workspaces.
- A workspace has one owner and may have multiple managers.
- A wedding can have multiple events.
- A wedding can have multiple guests.
- A wedding can have multiple households.
- A household can contain multiple guests.
- A guest can belong to zero or one household.
- A guest can be assigned to multiple events.
- An event can contain multiple guests.
- An event can have multiple tasks and expenses.
- A task or expense can optionally be associated with an event.
- A vendor can be assigned to multiple events in the same wedding workspace.

Household grouping is optional.

---

# 7. Database Schema Specifications

The following are proposed logical schemas. Exact Mongoose definitions and implementation details will be finalized during development.

## 7.1 User Collection

```typescript
User {
  _id: ObjectId
  name: string
  email: string
  passwordHash: string
  emailVerifiedAt?: Date
  activeWeddingId?: ObjectId // selected workspace, owned or managed
  createdAt: Date
  updatedAt: Date
}
```

Important constraints:

- Email must be unique.
- Password must never be stored as plain text.
- activeWeddingId identifies the workspace currently selected in the dashboard; membership is checked against ownerId or managerIds.

## 7.2 Session Collection

```typescript
Session {
  _id: ObjectId
  userId: ObjectId
  tokenHash: string
  expiresAt: Date
  createdAt: Date
  lastUsedAt?: Date
}
```

Session tokens will be randomly generated and securely hashed before being stored.

## 7.3 Wedding Collection

```typescript
Wedding {
  _id: ObjectId
  ownerId: ObjectId
  brideName: string
  groomName: string
  weddingDate: Date
  timezone: string
  location: string
  totalBudget: number
  currency: string
  createdAt: Date
  updatedAt: Date
}
```

Initial defaults:

- Currency: INR.
- Timezone: Asia/Kolkata.

## 7.4 Event Collection

```typescript
Event {
  _id: ObjectId
  weddingId: ObjectId
  name: string
  description?: string
  eventDate: Date
  startTime?: string
  endTime?: string
  venue?: string
  estimatedBudget?: number
  status: string
  createdAt: Date
  updatedAt: Date
}
```

## 7.5 Guest Collection

```typescript
Guest {
  _id: ObjectId
  weddingId: ObjectId
  householdId?: ObjectId
  name: string
  phone?: string
  email?: string
  relationship?: string
  category?: string
  plusOneCount: number
  foodPreference?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}
```

A guest does not need to belong to a household.

## 7.6 Household Collection

```typescript
Household {
  _id: ObjectId
  weddingId: ObjectId
  householdName: string
  address?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}
```

## 7.7 GuestEvent Collection

This collection manages the many-to-many relationship between guests and events.

```typescript
GuestEvent {
  _id: ObjectId
  weddingId: ObjectId
  guestId: ObjectId
  eventId: ObjectId
  rsvpStatus: string
  invitationStatus: string
  respondedAt?: Date
  createdAt: Date
  updatedAt: Date
}
```

A unique compound index should prevent duplicate assignments of the same guest to the same event.

## 7.8 Task Collection

```typescript
Task {
  _id: ObjectId
  weddingId: ObjectId
  eventId?: ObjectId
  title: string
  category: "venue_decoration" | "catering_food" | "clothing_jewellery" | "photography_videography" | "invitations" | "guest_accommodation" | "transportation" | "wedding_ceremony" | "entertainment" | "other"
  description?: string
  assignedPerson?: string
  dueDate?: string
  priority: "low" | "medium" | "high" | "urgent"
  status: "todo" | "in_progress" | "completed" | "cancelled"
  completedAt?: Date
  createdAt: Date
  updatedAt: Date
}
```

## 7.9 Expense Collection

```typescript
Expense {
  _id: ObjectId
  weddingId: ObjectId
  eventId?: ObjectId
  title: string
  category: string
  estimatedAmount?: number
  actualAmount: number
  amountPaid: number
  paidBy?: string
  paymentStatus: string
  paymentDate?: Date
  notes?: string
  createdAt: Date
  updatedAt: Date
}
```

**Money representation:** Monetary values should be stored as integer paise rather than floating-point rupee values.

For example:

₹1,500.50 = 150050 paise.

The API can expose formatted rupee amounts to the frontend.

## 7.10 Vendor Collection

```typescript
Vendor {
  _id: ObjectId
  weddingId: ObjectId
  name: string
  category: string
  contactPerson: string
  phone: string
  email?: string
  bookingStatus: "pending" | "confirmed" | "cancelled"
  allEvents: boolean
  eventIds: ObjectId[]
  bookingDate?: string
  serviceDate?: string
  agreedAmountMinor: number
  payments: Array<{ amountMinor: number; paidOn: string; note?: string }>
  address?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}
```

Vendor payment entries are embedded in the vendor booking. Total paid and remaining balance are derived from those entries. Vendor payments are not automatically copied to expenses and do not affect dashboard expense totals. Vendor document uploads require a separately configured file-storage provider and are not part of this implementation.

---

# 8. Database Indexing Strategy

Indexes should support the most common application queries.

| Collection         | Index                                | Purpose                                 |
| ------------------ | ------------------------------------ | --------------------------------------- |
| users              | email (unique)                       | Login lookup                            |
| users              | activeWeddingId                      | Find current workspace                  |
| sessions           | tokenHash (unique)                   | Session lookup                          |
| sessions           | expiresAt (TTL)                      | Expired session cleanup                 |
| weddings           | ownerId (unique)                     | One owned wedding per account           |
| weddings           | managerIds                           | Find workspaces managed by an account   |
| weddingInvitations | tokenHash (unique)                   | Resolve invite links without raw tokens |
| events             | weddingId + eventDate                | Event listing                           |
| guests             | weddingId + name                     | Guest search                            |
| guests             | weddingId + householdId              | Household lookup                        |
| households         | weddingId                            | Household listing                       |
| guestEvents        | guestId + eventId (unique)           | Prevent duplicate assignment            |
| guestEvents        | weddingId + eventId                  | Event guest list                        |
| tasks              | weddingId + status                   | Task filtering                          |
| tasks              | weddingId + deadline                 | Upcoming tasks                          |
| expenses           | weddingId + category                 | Expense reports                         |
| expenses           | weddingId + eventId                  | Event-wise expenses                     |
| vendors            | weddingId + name                     | Wedding vendor directory                |
| vendors            | weddingId + category + bookingStatus | Vendor filtering                        |

Additional indexes should be introduced based on actual query patterns.

The unique wedding owner index applies to active wedding documents. Deleting the wedding releases that ownership slot.

---

# 9. Authentication and Authorization Architecture

## 9.1 Authentication approach

The application will implement custom, database-backed session authentication.

### Registration flow

```mermaid
sequenceDiagram
    participant U as User
    participant API as Next.js API
    participant DB as MongoDB

    U->>API: Submit registration
    API->>API: Validate input
    API->>API: Hash password
    API->>DB: Create user
    DB-->>API: User created
    API-->>U: Registration response
```

### Login flow

```mermaid
sequenceDiagram
    participant U as User
    participant API as Next.js API
    participant DB as MongoDB

    U->>API: Email and password
    API->>DB: Find user
    DB-->>API: User information
    API->>API: Verify password
    API->>API: Generate random session token
    API->>DB: Store hashed token
    API-->>U: Set secure HTTP-only cookie
```

### Protected request flow

```text
User makes request
       |
       v
Read session cookie
       |
       v
Hash session token
       |
       v
Find valid session
       |
       v
Identify authenticated user
       |
       v
Verify wedding ownership
       |
       v
Execute business operation
       |
       v
Return response
```

## 9.2 Authorization principles

Authentication and authorization must be checked on the server.

Every wedding-related request must:

1. Identify the authenticated user.
2. Retrieve the user's active wedding.
3. Verify that the requested resource belongs to that wedding.
4. Execute the operation only after successful verification.

The frontend must never be treated as the source of authorization.

---

# 10. API Architecture

The application will expose REST APIs through Next.js Route Handlers.

## 10.1 Authentication APIs

| Method | Endpoint                     | Description            |
| ------ | ---------------------------- | ---------------------- |
| POST   | /api/v1/auth/signup          | Register               |
| POST   | /api/v1/auth/login           | Login                  |
| POST   | /api/v1/auth/logout          | Logout                 |
| GET    | /api/v1/auth/session         | Current session        |
| POST   | /api/v1/auth/forgot-password | Request password reset |
| POST   | /api/v1/auth/reset-password  | Reset password         |

Email verification endpoints will also be introduced as part of production-ready authentication.

## 10.2 Wedding APIs

| Method | Endpoint         | Description    |
| ------ | ---------------- | -------------- |
| POST   | /api/v1/weddings | Create wedding |
| PATCH  | /api/v1/weddings | Update wedding |

## 10.3 Wedding manager and workspace APIs

| Method | Endpoint                                   | Description                                              |
| ------ | ------------------------------------------ | -------------------------------------------------------- |
| POST   | /api/v1/wedding-invitations                | Send a Wedding Manager invitation by email               |
| DELETE | /api/v1/wedding-invitations/:id            | Revoke a pending invitation                              |
| POST   | /api/v1/wedding-invitations/:token/accept  | Accept an invitation for the signed-in email             |
| POST   | /api/v1/wedding-invitations/:token/decline | Decline an invitation for the signed-in email            |
| PATCH  | /api/v1/workspaces/active                  | Switch the current workspace after membership validation |

## 10.4 Event APIs

| Method | Endpoint           | Description     |
| ------ | ------------------ | --------------- |
| GET    | /api/v1/events     | Retrieve events |
| POST   | /api/v1/events     | Create event    |
| GET    | /api/v1/events/:id | Retrieve event  |
| PATCH  | /api/v1/events/:id | Update event    |
| DELETE | /api/v1/events/:id | Delete event    |

## 10.5 Guest and household APIs

| Method | Endpoint                         | Description                                                   |
| ------ | -------------------------------- | ------------------------------------------------------------- |
| GET    | /api/v1/guests                   | Retrieve guests                                               |
| POST   | /api/v1/guests                   | Add guest                                                     |
| GET    | /api/v1/guests/:id               | Retrieve guest                                                |
| PATCH  | /api/v1/guests/:id               | Update guest                                                  |
| DELETE | /api/v1/guests/:id               | Delete guest                                                  |
| GET    | /api/v1/households               | Retrieve households                                           |
| POST   | /api/v1/households               | Create household                                              |
| PATCH  | /api/v1/households/:id           | Update household                                              |
| DELETE | /api/v1/households/:id           | Delete household                                              |
| POST   | /api/v1/guest-invitations        | Prepare guest invitation links for selected guests and events |
| PATCH  | /api/v1/guest-invitations/:token | Submit RSVP responses using a private invitation token        |

## 10.6 Guest-event APIs

| Method | Endpoint                  | Description           |
| ------ | ------------------------- | --------------------- |
| GET    | /api/v1/events/:id/guests | Retrieve event guests |
| POST   | /api/v1/events/:id/guests | Assign guest          |
| PATCH  | /api/v1/guest-events/:id  | Update RSVP           |
| DELETE | /api/v1/guest-events/:id  | Remove assignment     |

## 10.7 Task APIs

| Method | Endpoint          | Description    |
| ------ | ----------------- | -------------- |
| GET    | /api/v1/tasks     | Retrieve tasks |
| POST   | /api/v1/tasks     | Create task    |
| PATCH  | /api/v1/tasks/:id | Update task    |
| DELETE | /api/v1/tasks/:id | Delete task    |

## 10.8 Expense APIs

| Method | Endpoint             | Description       |
| ------ | -------------------- | ----------------- |
| GET    | /api/v1/expenses     | Retrieve expenses |
| POST   | /api/v1/expenses     | Create expense    |
| PATCH  | /api/v1/expenses/:id | Update expense    |
| DELETE | /api/v1/expenses/:id | Delete expense    |

All APIs must implement request validation, authentication, authorization, and consistent error handling.

## 10.9 Vendor APIs

| Method | Endpoint                     | Description                           |
| ------ | ---------------------------- | ------------------------------------- |
| GET    | /api/v1/vendors              | Retrieve the active wedding's vendors |
| POST   | /api/v1/vendors              | Create a vendor booking               |
| GET    | /api/v1/vendors/:id          | Retrieve a vendor booking             |
| PATCH  | /api/v1/vendors/:id          | Update vendor details                 |
| DELETE | /api/v1/vendors/:id          | Remove a vendor booking               |
| POST   | /api/v1/vendors/:id/payments | Record a vendor payment               |

Every vendor operation is scoped to the authenticated active wedding. Event assignments are validated against that same wedding.

---

# 11. Data Ownership and Isolation

Data isolation is one of the most important security requirements.

Every wedding-related collection must contain a weddingId.

For example:

```text
Wedding A
  ownerId: User A

Wedding B
  ownerId: User B
```

If User A attempts to retrieve a guest belonging to Wedding B, the request must fail.

The server should not simply query:

```typescript
Guest.findById(guestId);
```

Instead, the query must be scoped to the authenticated user's wedding:

```typescript
Guest.findOne({
  _id: guestId,
  weddingId: authenticatedWeddingId,
});
```

This principle must apply to all read, update, and delete operations.

---

# 12. Wedding Deletion and Account Lifecycle

## 12.1 Account lifecycle

A user can own one wedding. They can also accept manager invitations for other weddings and switch between accessible workspaces.

After deleting the wedding, the account remains active and can create another wedding.

```mermaid
flowchart TD
    A[User Account] --> B[Create Wedding]
    B --> C[Manage Wedding]
    C --> D[Request Deletion]
    D --> E[Explicit Confirmation]
    E --> F[Delete Wedding Data]
    F --> G[Account Remains Active]
    G --> H[Create New Wedding]
```

## 12.2 Cascade deletion

When a wedding is deleted, its associated data must also be deleted.

Associated collections:

- Events.
- Guests.
- Households.
- GuestEvents.
- Tasks.
- Expenses.

The user account and unrelated sessions should remain intact.

The deletion process should:

1. Authenticate the user.
2. Verify wedding ownership.
3. Require explicit confirmation.
4. Delete the associated wedding records.
5. Delete the wedding record.
6. Clear the user's activeWeddingId.
7. Return a successful deletion response.

Use MongoDB transactions where appropriate to maintain consistency across collections. MongoDB Atlas supports transactions on suitable cluster configurations.

For the MVP, an archive and restoration feature is not required, but can be added later.

---

# 13. Dashboard Data Architecture

The dashboard will combine information from multiple collections.

Required statistics:

- Total events.
- Total guests.
- Total tasks.
- Completed tasks.
- Pending tasks.
- Total budget.
- Actual expenses.
- Remaining budget.
- Upcoming events.

Dashboard calculations:

**Remaining budget**

Total budget - Total actual expenses.

**Task completion percentage**

Completed tasks / Total tasks × 100.

**Budget utilization**

Actual expenses / Total budget × 100.

The backend should provide a dedicated dashboard summary endpoint.

Example:

GET /api/v1/dashboard/summary

This endpoint should aggregate the required data using efficient MongoDB queries.

The frontend should not independently fetch and combine every collection just to calculate dashboard statistics.

---

# 14. File Storage Architecture

MongoDB should store file metadata, not large image or document binaries.

Future file categories:

- Profile pictures.
- Wedding cover photos.
- Expense receipts.
- Vendor agreements.
- Wedding gallery images.

Proposed future storage options:

- AWS S3.
- Cloudinary.

For the MVP, external file storage can be deferred until file-upload functionality is introduced.

---

# 15. Deployment Architecture

## 15.1 Infrastructure

The initial production environment will use:

- Vercel for the Next.js application.
- MongoDB Atlas for the database.
- Environment variables for secrets and configuration.
- GitHub for source-code management.

## 15.2 Deployment flow

```mermaid
flowchart TD
    A[Developer] --> B[GitHub Repository]
    B --> C[Vercel Build]
    C --> D[Production Deployment]
    D --> E[Next.js Application]
    E --> F[MongoDB Atlas]
```

## 15.3 Environments

Three environments are recommended:

**Development**

- Local Next.js development.
- Local environment variables.
- Development MongoDB database.

**Staging**

- Preview deployment.
- Separate staging database.
- Integration and acceptance testing.

**Production**

- Production deployment.
- Production MongoDB database.
- Production secrets.

Never use production credentials in local development or staging.

## 15.4 Environment variables

Example:

```env
MONGODB_URI=
SESSION_SECRET=
APP_URL=
EMAIL_PROVIDER_API_KEY=
```

Secrets must be stored in the relevant environment configuration, never committed to GitHub.

---

# 16. Performance and Scalability

The MVP does not require distributed architecture.

However, the following practices should be implemented:

- Database connection reuse.
- Appropriate MongoDB indexes.
- Pagination for guest and expense lists.
- Efficient database aggregation.
- Server-side validation.
- Avoid unnecessary database queries.
- Keep API response payloads small.
- Use caching only for appropriate non-sensitive data.
- Avoid caching private wedding data across users.

As the application grows, we can introduce dedicated background jobs, caching, and additional infrastructure when justified by actual requirements.

---

# 17. Security Requirements

Security controls include:

1. Argon2id password hashing.
2. Secure session tokens.
3. HTTP-only session cookies.
4. HTTPS in production.
5. CSRF protection appropriate to cookie-based authentication.
6. Login rate limiting.
7. Input validation using Zod.
8. Server-side authorization.
9. Wedding-level data isolation.
10. Protection against NoSQL injection.
11. Secure password reset tokens.
12. Secrets management.
13. Database backups.
14. Appropriate logging and monitoring.

Sensitive data must never be exposed through API responses or application logs.

---

# 18. Error Handling and Logging

The application should use a centralized error-handling strategy.

Example API error:

```json
{
  "success": false,
  "message": "Unable to retrieve wedding information",
  "code": "WEDDING_NOT_FOUND"
}
```

Example success response:

```json
{
  "success": true,
  "data": {
    "message": "Wedding created successfully"
  }
}
```

Error categories:

- Validation errors.
- Authentication errors.
- Authorization errors.
- Resource not found.
- Database errors.
- Internal server errors.

Production logs should contain useful operational information without exposing passwords, tokens, or private guest details.

---

# 19. Testing Strategy

The application should include the following testing levels.

### Unit testing

Test:

- Budget calculations.
- Task status calculations.
- Authentication utilities.
- Validation rules.
- Business service logic.

### Integration testing

Test:

- Database operations.
- Authentication flows.
- Guest-event assignments.
- Wedding ownership checks.
- Cascade deletion.

### End-to-end testing

Test:

- Registration and login.
- Wedding creation.
- Event creation.
- Guest management.
- Task management.
- Expense tracking.
- Wedding deletion.

Security tests should specifically attempt to access another user's wedding data.

---

# 20. Future Architectural Extensions

The architecture should allow the following features to be introduced as independent modules:

| Future feature          | Architectural extension           |
| ----------------------- | --------------------------------- |
| Digital invitations     | Invitation module                 |
| WhatsApp notifications  | Messaging integration             |
| Guest email invitations | Email service                     |
| Vendor management       | Vendor module                     |
| Accommodation           | Accommodation module              |
| Travel coordination     | Transportation module             |
| Emergency coordination  | Emergency module                  |
| Wedding website         | Public wedding pages              |
| Live streaming          | Streaming provider integration    |
| Photo gallery           | Media and gallery module          |
| Advanced team roles     | Membership and permissions module |

Wedding manager invitations and manager membership are part of the current MVP implementation. Guest invitation links support RSVP collection, with owners handing off prepared links to email or WhatsApp; direct provider delivery and advanced team roles remain future capabilities.

---

# 21. Final Architecture Decisions

| Decision                 | Selected approach                                           |
| ------------------------ | ----------------------------------------------------------- |
| Architecture             | Modular Monolith                                            |
| Framework                | Next.js                                                     |
| Runtime                  | Node.js                                                     |
| Language                 | TypeScript (recommended)                                    |
| Database                 | MongoDB Atlas                                               |
| ODM                      | Mongoose (recommended)                                      |
| API                      | REST                                                        |
| API implementation       | Next.js Route Handlers                                      |
| Authentication           | Custom                                                      |
| Session strategy         | Database-backed sessions                                    |
| Password hashing         | Argon2id                                                    |
| Validation               | Zod (recommended)                                           |
| UI                       | Tailwind CSS + Shadcn UI                                    |
| Deployment               | Vercel                                                      |
| File storage             | Future decision                                             |
| Account lifecycle        | Account survives wedding deletion                           |
| Wedding ownership        | One owned wedding per account; multiple manager memberships |
| Household grouping       | Optional                                                    |
| Guest-event relationship | Separate GuestEvent collection                              |

---

# 22. Conclusion

Make My Marriage will begin as a modular monolithic web application built using Next.js, Node.js, TypeScript, and MongoDB Atlas.

The architecture prioritizes simplicity, maintainability, security, and future extensibility.

The wedding will be the central ownership boundary. All wedding-related resources will be connected through the wedding identifier, while the user account remains independent of the wedding lifecycle.

The MVP will focus on four core business areas:

- Event management.
- Guest management.
- Task management.
- Budget and expense management.

Future capabilities will be introduced as additional modules without prematurely introducing distributed systems or microservices.

**The objective is to build a reliable wedding management foundation first, then expand it into a complete Indian wedding management platform.**
