# Uvision Security Requirements

## Purpose and scope

This document describes security requirements for Uvision, covering accounts, personal information, professional profiles, bookings, payments and supporting infrastructure.

These requirements must be considered during development and verified through testing. Their inclusion in this document does not mean they have already been implemented.

Requirements apply when the corresponding feature is included. Features outside the MVP, such as a session confirmation code, must meet their security requirements before being introduced.

## 1 Authentication and account security

### Requirements

Client, professional and administrator accounts must be protected against unauthorised access.

### Technical controls

- Use the authentication library’s supported mechanisms for password storage, login, verification and recovery.
- Never store passwords in plain text or implement custom password encryption.
- Verify email ownership before enabling sensitive account actions.
- Limit repeated login, verification and password-reset attempts.
- Use password-reset tokens that expire and can only be used once.
- Avoid responses that unnecessarily reveal whether an email address has an account.
- Require multi-factor authentication for administrator accounts.
- Require recent authentication before sensitive changes, such as changing an email address or payment details.
- Notify users of important account changes without including sensitive information.

### Verification

- Test incorrect credentials and repeated login attempts.
- Test expired and reused password-reset tokens.
- Confirm that ordinary users cannot access administrator functions.
- Confirm that sensitive account changes require appropriate verification.

## 2 Sessions and browser security

### Requirements

Sessions must remain confidential and must not allow continued access after they have been invalidated.

### Technical controls

- Use the authentication library’s secure session mechanisms.
- Configure session cookies with `HttpOnly`, `Secure` in deployed HTTPS environments, and an appropriate `SameSite` setting.
- Define session expiry and invalidate sessions after logout.
- Define when password changes or account recovery invalidate existing sessions.
- Protect cookie-authenticated state-changing requests against cross-site request forgery.
- Do not use GET requests to perform actions such as cancelling bookings or changing account details.
- Restrict cross-origin requests to the origins that need access.
- Do not expose authentication tokens in URLs or logs.

### Verification

- Attempt to use a session after logout and expiry.
- Check deployed cookie settings.
- Verify that requests from an unauthorised origin cannot perform protected actions.

## 3 Authorisation and ownership

### Requirements

Users must only access information and perform actions they are authorised to use.

### Technical controls

- Define permissions for clients, professionals and administrators.
- Enforce permissions on the server for every protected endpoint and server action.
- Check both the user’s role and their relationship to the requested resource.
- Derive the acting user’s identity from the verified session, not from a user ID supplied by the browser.
- Deny access by default when no explicit permission applies.
- Prevent users from changing protected fields such as account roles, ownership and payment status.
- Apply equivalent checks to private files and downloadable attachments.
- Treat hidden buttons and protected pages as interface measures, not substitutes for server-side checks.

### Verification

Using separate accounts, confirm that:
- Client A cannot view, modify or cancel client B’s booking.
- Professional A cannot edit professional B’s services or availability.
- Users cannot access another conversation or private attachment.
- Ordinary users cannot call administrative operations directly.

## 4 Input validation and database security

### Requirements

User input must not allow database manipulation, unauthorised changes or unexpected application behaviour.

### Technical controls

- Validate input on the server, even when browser validation exists.
- Validate data types, lengths, ranges, identifiers and permitted values.
- Use parameterised database queries or safe ORM operations.
- Never concatenate untrusted input into SQL queries.
- Explicitly allow fields that users may update rather than accepting entire request objects.
- Use database constraints where appropriate, including foreign keys and uniqueness requirements.
- Use transactions for operations that must succeed or fail together.
- Restrict database accounts to the permissions the application needs.
- Return controlled error messages without database details or stack traces.

### Verification

- Test malformed identifiers, unexpected fields, excessive input and invalid amounts.
- Confirm that protected fields cannot be updated through modified requests.
- Verify that failed operations do not leave inconsistent records.

## 5 Booking integrity

### Requirements

Bookings must remain consistent, traceable and protected against conflicting or unauthorised changes.

### Technical controls

- Define booking states and permitted transitions, including pending, confirmed, cancelled and completed states as appropriate.
- Define which users or verified system events may trigger each transition.
- Prevent conflicting bookings using database-level coordination, such as transactions, locking or suitable constraints.
- Do not rely only on the availability displayed in the browser.
- Define temporary slot reservation and expiry behaviour if payment takes place before final confirmation.
- Record the agreed service, price, currency, deposit and cancellation conditions.
- Handle repeated booking submissions safely.
- Keep booking and payment states distinct but consistent.

### Verification

- Attempt to book the same slot simultaneously from two accounts.
- Submit the same booking request repeatedly.
- Test cancellation while a payment is pending.
- Confirm that users cannot directly mark a booking as paid or completed.

## 6 Payments and financial integrity

### Requirements

Payment amounts, recipients and financial states must be controlled by trusted server logic and verified payment-provider information.

### Technical controls

- Use the selected payment provider’s supported payment components to handle card information.
- Do not store card numbers or card security codes in Uvision’s database or logs.
- Calculate prices, deposits and commissions on the server using approved business rules.
- Represent monetary amounts using integer minor units where appropriate, rather than floating-point calculations.
- Associate each payment with the correct booking, customer, currency and professional.
- Verify payment status with the provider before marking a booking as paid.
- Do not treat a browser redirect or success page as proof of payment.
- If Stripe is selected, verify webhook signatures using the official library and the original request body.
- Record processed event identifiers and make financial state changes safe to repeat.
- Handle delayed and out-of-order events.
- Use idempotency keys for supported payment-creation and refund operations.
- Restrict refund and payout operations to authorised actors.
- Separate test credentials, webhook secrets and data from production equivalents.

### Business rules to confirm

- When the professional receives the money.
- Whether deposits are required or optional.
- How commissions are calculated and who pays them.
- Cancellation, refund and no-show conditions.
- How disputes and failed payouts are handled.

### Verification

Test:
- Successful, declined and interrupted payments.
- Modified amounts, currencies and recipient identifiers.
- Invalid webhook signatures.
- Duplicate and out-of-order events.
- Repeated refund requests.
- Payment success after a booking has expired or been cancelled.

## 7 Personal information and privacy

### Requirements

Personal information must be limited to what is necessary and protected throughout its lifecycle.

### Technical controls

- Maintain an inventory of personal information, its purpose, storage location and authorised users.
- Separate public professional information from private account information.
- Return only necessary fields in API responses.
- Restrict access to identity documents, contact details and financial information.
- Avoid collecting identity documents unless there is an agreed need.
- Define retention and deletion rules for accounts, bookings, messages, uploads and backups.
- Define how account deletion interacts with records that must be retained.
- Use fictitious or appropriately anonymised data for development and demonstrations.
- Avoid sending unnecessary personal information to analytics and external services.
- Keep passwords, session tokens, payment secrets and unnecessary personal information out of logs.

### Verification

- Inspect public profiles and API responses for private fields.
- Verify access restrictions on sensitive records.
- Test the agreed account-deletion process.
- Review demonstration data and logs for unintended personal information.

## 8 Portfolio uploads and file storage

### Requirements

Uploads must not compromise the application or expose private information.

### Technical controls

- Allow only necessary file types and impose file-size and account-storage limits.
- Validate actual file content, not only the extension or declared content type.
- Generate storage filenames rather than trusting user-supplied paths.
- Prevent path traversal and accidental overwriting.
- Store uploads where they cannot execute as application code.
- Restrict active formats such as HTML and SVG unless they are explicitly handled safely.
- Process images with maintained libraries and apply resource limits.
- Remove unnecessary embedded metadata where appropriate, including location information.
- Use access-controlled storage for private attachments.
- Where signed download links are used, limit their lifetime and issue them only after authorisation.
- Consider malware scanning for supported attachment types before making them available.

### Verification

- Test prohibited formats, misleading extensions and oversized files.
- Confirm that private files cannot be accessed anonymously or by unrelated accounts.
- Verify that filenames cannot change storage paths or overwrite other files.

## 9 Messaging reviews and user-generated content

### Requirements

User content must not execute malicious code or expose private conversations.

### Technical controls

- Escape user content when displaying it.
- Avoid rendering untrusted HTML; sanitise it with a maintained library if rich text is necessary.
- Restrict conversations and message attachments to authorised participants.
- Check permissions when establishing real-time connections and when sending or receiving messages.
- Limit message frequency and length.
- Provide an agreed method for reporting suspicious accounts or abusive content.
- Define who can submit a review and prevent duplicate or unauthorised reviews.
- Prevent users from changing rating totals directly.

### Verification

- Test script-like content in profiles, messages and reviews.
- Attempt to join another user’s conversation.
- Attempt to submit a review for an unrelated booking.
- Test repeated messages and duplicate reviews.

## 10 Protection against abuse

### Requirements

Public features must be protected against excessive automated use and resource exhaustion.

### Technical controls

- Apply appropriate request limits to login, account recovery, search, uploads, messaging and booking operations.
- Define pagination and maximum result sizes.
- Limit expensive requests and external-service usage.
- Apply request-size limits and timeouts.
- Monitor unusual activity and repeated failures.
- Avoid presenting email verification as proof of identity or professional qualifications.
- Define how suspicious accounts are investigated and restricted.

### Verification

- Test request limits in the authorised test environment.
- Confirm that excessive requests receive controlled responses.
- Verify that users cannot bypass account limits simply by changing a request parameter.

## 11 Secrets deployment and dependencies

### Requirements

Technical credentials and production resources must be protected against exposure and unnecessary access.

### Technical controls

- Never commit passwords, private keys, database credentials or payment secrets.
- Keep local secret files out of version control and provide an example configuration containing placeholders only.
- Store deployed secrets in protected environment configuration.
- In Next.js, never place server secrets in `NEXT_PUBLIC_` variables or code sent to the browser.
- Revoke and replace exposed credentials; removing them from the latest file version is insufficient.
- Separate development, test and production resources.
- Restrict hosting, repository, database and payment-account access.
- Require additional protection for privileged team accounts.
- Use HTTPS for deployed services.
- Configure suitable security headers, including a Content Security Policy appropriate to the application.
- Disable production debug output.
- Review dependency alerts and apply relevant security updates.
- Review code changes before deployment.

### Verification

- Check the repository and generated browser assets for exposed secrets.
- Review deployment configuration and privileged access.
- Check dependency alerts.
- Confirm that errors do not expose credentials, internal configuration or stack traces.

## 12 Logging backups and incident response

### Requirements

The team must be able to investigate security problems and recover from failures.

### Technical controls

- Record important events such as authentication failures, permission failures, administrative changes and payment-state changes.
- Restrict access to logs and protect them against unauthorised modification.
- Define log retention and avoid recording sensitive payloads unnecessarily.
- Configure backups and restrict backup access.
- Test restoration rather than assuming that a successful backup is sufficient.
- Define who responds to compromised accounts, exposed credentials, data loss and payment incidents.
- Document how affected functionality can be disabled and credentials revoked.
- Preserve relevant evidence during incident investigation.

### Verification

- Confirm that important events are recorded without exposing secrets.
- Restore a backup into an isolated environment.
- Walk through an example account-compromise or payment incident and confirm who takes each action.

## 13 Session confirmation code

This section applies if the confirmation-code feature is introduced.

### Requirements

A confirmation code must not allow unauthorised session validation or repeated financial actions.

### Technical controls

- Generate unpredictable codes and associate each code with one booking.
- Define when the code becomes valid and when it expires.
- Limit guessing attempts and avoid exposing codes in logs.
- Restrict validation to the professional assigned to the booking.
- Make validation single-use and safe against simultaneous requests.
- Explain to the client when the code should be shared.
- Define how validation affects payment and what happens if a code is disclosed early.
- Do not treat code entry as eliminating the possibility of a dispute.

### Verification

- Test incorrect, expired and reused codes.
- Attempt validation using another professional’s account.
- Submit simultaneous validation requests and confirm that financial actions occur only once.

## 14 Security verification and release readiness

Security checks must be performed throughout development and repeated when relevant functionality changes.

Maintain a checklist recording:
- The requirement and affected feature.
- The test performed and expected outcome.
- The actual result and supporting evidence.
- Any identified issue, its severity and assigned owner.
- Correction and retest status.

Before introducing real customers and live payments, verify the implemented scope, resolve release-blocking issues, review remaining risks and confirm operational responsibilities.

A working demonstration does not automatically establish that Uvision is secure or ready for production.
