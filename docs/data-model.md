# Data model v1

Status: ready for team review. Date: 30 December 2026.

This is the plan of the Uvision MVP database: 26 tables, their links and the rules they must respect. No table is built yet, except `user` in its basic Better Auth form. The Drizzle schema follows once the team has approved this document.

How to read the diagrams:

- `?` marks a field that can be empty. `«PK»` is the primary key, `«FK»` a link to another table.
- An arrow goes from the table that holds the link to the table it points to. `0..*` means any number, `0..1` at most one.
- Better Auth also owns `session`, `account` and `verification`. They are not shown, because this model does not change them.

## Overview

`booking` is the centre: it links a client, a creative and one of that creative's services.

```mermaid
classDiagram
  direction LR
  class user
  class creative_private
  class partner_school
  class creative_profile
  class portfolio_item
  class creative_equipment
  class equipment
  class category
  class service
  class service_extra
  class availability_rule
  class availability_exception
  class booking
  class booking_extra
  class booking_event
  class review
  class payment
  class refund
  class payout
  class dispute
  class stripe_event
  class conversation
  class message
  class message_attachment
  class report
  class user_block
  creative_private "0..1" --> "1" creative_profile : creative_id
  creative_private "0..*" --> "0..1" partner_school : school_id
  creative_profile "0..1" --> "1" user : user_id
  portfolio_item "0..*" --> "1" creative_profile : creative_id
  creative_equipment "0..*" --> "1" creative_profile : creative_id
  creative_equipment "0..*" --> "1" equipment : equipment_id
  category "0..*" --> "0..1" category : parent_id
  service "0..*" --> "1" creative_profile : creative_id
  service "0..*" --> "1" category : category_id
  service_extra "0..*" --> "1" service : service_id
  availability_rule "0..*" --> "1" creative_profile : creative_id
  availability_exception "0..*" --> "1" creative_profile : creative_id
  booking "0..*" --> "1" user : client_id
  booking "0..*" --> "1" creative_profile : creative_id
  booking "0..*" --> "1" service : service_id
  booking "0..*" --> "0..1" user : cancelled_by
  booking_extra "0..*" --> "1" booking : booking_id
  booking_event "0..*" --> "1" booking : booking_id
  booking_event "0..*" --> "0..1" user : actor_id
  review "0..1" --> "1" booking : booking_id
  payment "0..*" --> "1" booking : booking_id
  refund "0..*" --> "1" payment : payment_id
  payout "0..1" --> "1" payment : payment_id
  dispute "0..*" --> "1" payment : payment_id
  conversation "0..*" --> "1" user : client_id
  conversation "0..*" --> "1" creative_profile : creative_id
  message "0..*" --> "1" conversation : conversation_id
  message "0..*" --> "1" user : sender_id
  message_attachment "0..*" --> "1" message : message_id
  report "0..*" --> "1" user : reporter_id
  report "0..*" --> "0..1" creative_profile : creative_id
  report "0..*" --> "0..1" review : review_id
  report "0..*" --> "0..1" message : message_id
  user_block "0..*" --> "1" user : blocker_id
  user_block "0..*" --> "1" user : blocked_id
```

## Tables by area

"Built in" is the sprint that creates the table.

### People

```mermaid
classDiagram
  class user {
    id : text «PK»
    name : text
    email : text «unique»
    email_verified : boolean
    image : text?
    phone : text? «unique»
    phone_verified_at : timestamptz?
    role : text
    locale : text
    stripe_customer_id : text? «unique»
    suspended_at : timestamptz?
    deleted_at : timestamptz?
  }
  class creative_private {
    creative_id : uuid «PK» «FK»
    legal_name : text
    birth_date : date
    siret : text?
    vat_status : text
    stripe_account_id : text? «unique»
    stripe_status : text
    school_id : uuid? «FK»
    school_email : text? «unique»
    school_verified_at : timestamptz?
    school_verified_until : timestamptz?
  }
  class partner_school {
    id : uuid «PK»
    name : text
    email_domain : text «unique»
  }
  creative_private "0..1" --> "1" creative_profile : creative_id
  creative_private "0..*" --> "0..1" partner_school : school_id
```

| Table | Built in | Purpose |
|---|---|---|
| `user` | S1 | One account for everyone. A creative is a user who also has a creative_profile. The table exists already; from phone onwards, the columns are new and can only be written by the server. |
| `creative_private` | S1 | What the public must never see. Created together with the profile. Identity documents and IBAN stay at Stripe; only the resulting status is stored. |
| `partner_school` | S1 | Editable list of schools whose email domain gives students the 2% commission. Empty at first. |

### Storefront

```mermaid
classDiagram
  class creative_profile {
    id : uuid «PK»
    user_id : text «FK» «unique»
    display_name : text
    slug : text «unique»
    kind : text
    bio : text?
    city : text
    postcode : text
    lat : numeric
    lng : numeric
    travel_radius_km : integer
    website_url : text?
    behance_url : text?
    timezone : text
    buffer_minutes : integer
    min_notice_hours : integer
    status : text
    moderation_hidden_at : timestamptz?
  }
  class portfolio_item {
    id : uuid «PK»
    creative_id : uuid «FK»
    type : text
    storage_key : text? «unique»
    mime_type : text?
    size_bytes : integer?
    video_provider : text?
    video_id : text?
    is_cover : boolean
    position : integer
  }
  class creative_equipment {
    creative_id : uuid «PK» «FK»
    equipment_id : uuid «PK» «FK»
  }
  class equipment {
    id : uuid «PK»
    slug : text «unique»
  }
  creative_profile "0..1" --> "1" user : user_id
  portfolio_item "0..*" --> "1" creative_profile : creative_id
  creative_equipment "0..*" --> "1" creative_profile : creative_id
  creative_equipment "0..*" --> "1" equipment : equipment_id
```

| Table | Built in | Purpose |
|---|---|---|
| `creative_profile` | S1 | The public storefront. It can be published once the phone is verified and the creative is 18 or over, with at least one active service and three images. |
| `portfolio_item` | S1 | Up to 30 images of 10 MB, plus YouTube or Vimeo videos stored as provider and id, never as a free link. |
| `creative_equipment` | S1 | Links creatives to the equipment they own, for the advanced filter. |
| `equipment` | S1 | Fixed list: drone, 4K camera and so on. |

### Services and calendar

```mermaid
classDiagram
  class category {
    id : uuid «PK»
    parent_id : uuid? «FK»
    slug : text «unique»
  }
  class service {
    id : uuid «PK»
    creative_id : uuid «FK»
    category_id : uuid «FK»
    title : text
    description : text
    duration_minutes : integer
    price_cents : integer
    deposit_type : text
    deposit_value : integer
    refund_days : integer
    is_active : boolean
  }
  class service_extra {
    id : uuid «PK»
    service_id : uuid «FK»
    name : text
    price_cents : integer
    is_active : boolean
  }
  class availability_rule {
    id : uuid «PK»
    creative_id : uuid «FK»
    weekday : smallint
    start_time : time
    end_time : time
  }
  class availability_exception {
    id : uuid «PK»
    creative_id : uuid «FK»
    date : date
    kind : text
    start_time : time?
    end_time : time?
  }
  category "0..*" --> "0..1" category : parent_id
  service "0..*" --> "1" creative_profile : creative_id
  service "0..*" --> "1" category : category_id
  service_extra "0..*" --> "1" service : service_id
  availability_rule "0..*" --> "1" creative_profile : creative_id
  availability_exception "0..*" --> "1" creative_profile : creative_id
```

| Table | Built in | Purpose |
|---|---|---|
| `category` | S1 | The twelve categories and their sub-categories. Wedding sits under Events. |
| `service` | S1 | A fixed-price offer with a fixed duration. Each service has its own deposit and refund rule. It is deactivated, never deleted, once booked. |
| `service_extra` | S1 | Paid options of a service, such as an album or retouching. |
| `availability_rule` | S1 | Usual weekly hours, for example Monday 9:00 to 18:00, in the time zone of the profile. |
| `availability_exception` | S1 | A day that differs from the usual week: closed, or open at other hours. |

### Bookings

```mermaid
classDiagram
  class booking {
    id : uuid «PK»
    client_id : text «FK»
    creative_id : uuid «FK»
    service_id : uuid «FK»
    status : text
    starts_at : timestamptz
    ends_at : timestamptz
    blocked_until : timestamptz
    hold_expires_at : timestamptz?
    address : text?
    service_title : text
    total_cents : integer
    deposit_cents : integer
    currency : char3
    commission_bps : integer
    refund_days : integer
    terms_version : text
    consent_accepted_at : timestamptz
    stripe_setup_intent_id : text? «unique»
    stripe_payment_method_id : text?
    cancelled_by : text? «FK»
    cancelled_at : timestamptz?
    cancellation_reason : text?
    contested_at : timestamptz?
    contest_resolved_at : timestamptz?
  }
  class booking_extra {
    id : uuid «PK»
    booking_id : uuid «FK»
    name : text
    price_cents : integer
  }
  class booking_event {
    id : uuid «PK»
    booking_id : uuid «FK»
    from_status : text?
    to_status : text
    actor_type : text
    actor_id : text? «FK»
    created_at : timestamptz
  }
  class review {
    id : uuid «PK»
    booking_id : uuid «FK» «unique»
    rating : smallint
    comment : text?
    reply : text?
    replied_at : timestamptz?
    created_at : timestamptz
  }
  booking "0..*" --> "1" user : client_id
  booking "0..*" --> "1" creative_profile : creative_id
  booking "0..*" --> "1" service : service_id
  booking "0..*" --> "0..1" user : cancelled_by
  booking_extra "0..*" --> "1" booking : booking_id
  booking_event "0..*" --> "1" booking : booking_id
  booking_event "0..*" --> "0..1" user : actor_id
  review "0..1" --> "1" booking : booking_id
```

| Table | Built in | Purpose |
|---|---|---|
| `booking` | S3 | The centre of the model. It links a client, a creative and a service of that creative, and keeps a copy of the terms agreed that day. |
| `booking_extra` | S3 | The options chosen, with their name and price on the day of booking. |
| `booking_event` | S3 | History of every status change. Rows are only added, never edited, and hold no personal text. It settles “I never cancelled”. |
| `review` | S4 | One review per booking, open after the session date. The creative can reply once. |

### Payments

```mermaid
classDiagram
  class payment {
    id : uuid «PK»
    booking_id : uuid «FK»
    kind : text
    amount_cents : integer
    refunded_cents : integer
    currency : char3
    status : text
    due_at : timestamptz
    failure_code : text?
    attempt_count : integer
    stripe_intent_id : text? «unique»
  }
  class refund {
    id : uuid «PK»
    payment_id : uuid «FK»
    amount_cents : integer
    reason : text
    status : text
    stripe_refund_id : text? «unique»
  }
  class payout {
    id : uuid «PK»
    payment_id : uuid «FK» «unique»
    stripe_account_id : text
    gross_cents : integer
    commission_cents : integer
    net_cents : integer
    reversed_cents : integer
    currency : char3
    status : text
    release_at : timestamptz
    stripe_transfer_id : text? «unique»
    stripe_reversal_id : text? «unique»
  }
  class dispute {
    id : uuid «PK»
    payment_id : uuid «FK»
    amount_cents : integer
    reason : text
    status : text
    evidence_due_at : timestamptz?
    stripe_dispute_id : text «unique»
  }
  class stripe_event {
    id : text «PK»
    type : text
    processed_at : timestamptz
  }
  payment "0..*" --> "1" booking : booking_id
  refund "0..*" --> "1" payment : payment_id
  payout "0..1" --> "1" payment : payment_id
  dispute "0..*" --> "1" payment : payment_id
```

| Table | Built in | Purpose |
|---|---|---|
| `payment` | S3 | Each amount charged to the client: the deposit, the balance on the day of the session, or everything at once. A retry reuses the same row. |
| `refund` | S3 | Money returned to the client, always tied to the original payment. |
| `payout` | S3 | What the creative receives for one payment, after commission. Sent 48 hours after the session unless the client reports a problem. |
| `dispute` | S3 | A chargeback opened by the client’s bank. It holds or reverses the payout. |
| `stripe_event` | S3 | Log of Stripe webhooks already processed. It stands alone on purpose. The row is saved in the same transaction as its effect. |

### Messages and safety

```mermaid
classDiagram
  class conversation {
    id : uuid «PK»
    client_id : text «FK»
    creative_id : uuid «FK»
    last_message_at : timestamptz
  }
  class message {
    id : uuid «PK»
    conversation_id : uuid «FK»
    sender_id : text «FK»
    body : text?
    sent_at : timestamptz
    read_at : timestamptz?
  }
  class message_attachment {
    id : uuid «PK»
    message_id : uuid «FK»
    storage_key : text «unique»
    mime_type : text
    size_bytes : integer
  }
  class report {
    id : uuid «PK»
    reporter_id : text «FK»
    creative_id : uuid? «FK»
    review_id : uuid? «FK»
    message_id : uuid? «FK»
    reason : text
    status : text
    created_at : timestamptz
  }
  class user_block {
    blocker_id : text «PK» «FK»
    blocked_id : text «PK» «FK»
    created_at : timestamptz
  }
  conversation "0..*" --> "1" user : client_id
  conversation "0..*" --> "1" creative_profile : creative_id
  message "0..*" --> "1" conversation : conversation_id
  message "0..*" --> "1" user : sender_id
  message_attachment "0..*" --> "1" message : message_id
  report "0..*" --> "1" user : reporter_id
  report "0..*" --> "0..1" creative_profile : creative_id
  report "0..*" --> "0..1" review : review_id
  report "0..*" --> "0..1" message : message_id
  user_block "0..*" --> "1" user : blocker_id
  user_block "0..*" --> "1" user : blocked_id
```

| Table | Built in | Purpose |
|---|---|---|
| `conversation` | S4 | One thread per client and creative. It can start before any booking. |
| `message` | S4 | A message in a conversation. The text is erased 12 months after the last message. |
| `message_attachment` | S4 | Images and PDFs, visible only to the two participants. |
| `report` | S4 | A user reports a profile, a review or a message. An admin handles it. |
| `user_block` | S4 | One user blocks another: no new message or booking between them. |

## Booking life cycle

```mermaid
stateDiagram-v2
  [*] --> pending_payment : slot chosen, held 15 minutes
  pending_payment --> confirmed : deposit or full amount paid, or card saved if no deposit
  pending_payment --> expired : 15 minutes without payment
  confirmed --> completed : session end time reached
  confirmed --> cancelled : client, creative, admin or unpaid balance
  completed --> [*]
  cancelled --> [*]
  expired --> [*]
```

The creative does not accept bookings; they can only cancel. A payment that arrives after the hold has expired is accepted only if the slot is still free. Otherwise it is refunded automatically.

## Business rules

| Topic | Rule |
|---|---|
| Deposit | Set per service: none, fixed amount or percentage. Without a deposit, the card is saved at booking and charged on the day of the session. |
| Balance | Charged automatically on the day of the session. |
| Balance charge fails | Both sides are notified and the client can pay in the app before the session starts. Otherwise the creative may refuse the session, and it counts as a late cancellation by the client. Without a deposit, the creative bears this risk. |
| Client cancels | Full refund up to `refund_days` before the session (7 by default). After that, the client loses the deposit only. With no deposit, they lose nothing. |
| Creative cancels | Full refund. |
| Lost deposit | Goes to the creative, minus the normal commission. |
| Payout | Sent 48 hours after the session ends. If the client reports a problem, `contested_at` is set and the payout is held until an admin settles it. |
| Commission | 5%, or 2% for a verified student. The rate is fixed at booking and applies to the total, extras included. Balance commission = total commission − deposit commission. |
| Student rate | The school email is verified again every year. |
| Location | Public profiles show the centre of the town or postcode, never an exact position. |
| Session address | Visible to the creative once the booking is confirmed. |

## Rules enforced by the database

- **No double booking.** Two active bookings of one creative cannot overlap, buffer included. The server stores the end of the buffer in `blocked_until`:

  ```sql
  EXCLUDE USING gist (
    creative_id WITH =,
    tstzrange(starts_at, blocked_until) WITH &&
  ) WHERE (status IN ('pending_payment', 'confirmed', 'completed'))
  ```

  It needs the `btree_gist` extension. Drizzle cannot express this rule, so it goes in a hand-written migration. Use `db:migrate`, never `db:push`, and keep a CI test that checks an overlapping booking is refused.
- **One unpaid hold per client.** Unique `client_id` among `pending_payment` bookings. Before inserting, the server expires the lapsed holds of this creative and of this client.
- **A service belongs to the booked creative.** Composite foreign key `booking(service_id, creative_id)` to `service(id, creative_id)`.
- **Agreed terms never change.** A trigger refuses any change to the title, price, deposit, commission rate, refund rule or currency of a booking.
- **No double charge.** Two partial unique indexes on `payment.booking_id`: one for `deposit` and `full`, one for `balance` and `full`.
- **Bounded money.** Whole cents, euros only. A refund cannot exceed the payment, nor a reversal the payout. One payout per payment.
- **Unique identities.** A verified phone or school email belongs to one account. So does each Stripe customer or connected account.
- **Safe links and files.** Website links must start with `https://`. Videos are a provider and an id. Images and attachments are limited to 10 MB.
- **One review per booking**, rated 1 to 5, and one conversation per client and creative.
- **History is kept.** Rows linked to a booking or a payment cannot be deleted. A booked service is deactivated instead.

## Rules enforced by the server

- `role`, `phone_verified_at`, `stripe_customer_id`, `suspended_at` and `deleted_at` are never accepted from the client (`input: false` in Better Auth), with a test.
- Changing the phone or school email cancels its verification.
- A profile is published only if the phone is verified, the creative is 18 or over, and there is at least one active service and three images.
- Creatives cannot book themselves. Only the two participants can read or write in a conversation.
- Latitude and longitude never leave the server.
- File keys are generated by the server, and ownership is checked before a file is served.
- A webhook event and its effect are saved in the same transaction. Every status change adds a `booking_event`.
- Refunds are reserved in `refunded_cents` under a row lock before calling Stripe, and released if Stripe refuses.
- Payouts use Stripe separate charges and transfers, to be confirmed in the Stripe Connect note.
- Sign-up, sign-in, booking and messaging are rate limited.

## Deletion and retention

An account cannot be deleted while it has an unpaid or confirmed booking, or an unsettled payout. Bookings must be cancelled first, under the normal refund rules.

| Data | What happens |
|---|---|
| Sessions, sign-in methods, verification codes | Deleted with the account |
| `user` | Kept, with placeholder name and email; phone and image cleared, `deleted_at` set, sign-in refused |
| `creative_private` | Deleted with the account |
| `creative_profile` | Unpublished, personal fields replaced by placeholders |
| Portfolio files | Files deleted first, then their rows |
| Saved card | Detached at Stripe |
| Bookings, payments, refunds, payouts | Kept, without personal text |
| Session address | Erased 30 days after the session, or with the account |
| Message text and attachments | Erased 12 months after the last message |

## Still open

- **Legal check** of the retention periods: tax reporting may require keeping some creative data after deletion, and a card dispute can arrive after the address has been erased.
- **Concurrency test** in S3: the overlap rule was tested on PostgreSQL 16 with one connection, not with two simultaneous clients.
- **Production database** separate from the test one before 6 April 2027, because test and live Stripe identifiers look the same.
- **Later modules** (validation code, company and school accounts, quotes, Graine de Champion) are planned for data model v2 in S5.
