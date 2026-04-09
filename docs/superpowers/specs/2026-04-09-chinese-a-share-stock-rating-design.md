# Chinese A-Share Stock Rating Website Design

## Summary

Build a bilingual community website where users can browse mainland China A-share stocks, read public community ratings, and submit their own ratings after logging in. Each rating uses a `0.0` to `5.0` score and a short written comment.

The first version separates the system into a React frontend, a Node.js backend API, and a PostgreSQL database. Public browsing is open to everyone. Posting and editing ratings requires authentication.

## Goals

- Let visitors search mainland A-share stocks by ticker or company name.
- Show public stock detail pages with average score, rating count, score distribution, and recent comments.
- Let logged-in users create and update exactly one rating per stock.
- Support bilingual Chinese and English user interface text in the first release.
- Maintain data quality by treating the stock list as imported reference data rather than user-generated data.

## Non-Goals

- Hong Kong, U.S., or other non-mainland stock markets
- Anonymous review posting
- Likes, follows, watchlists, portfolios, or social graphs
- Long-form analysis posts or multi-part reviews
- User-created stock listings
- Advanced ranking formulas beyond aggregate community scores
- Full admin dashboard in the first release

## Product Scope

### Audience

- Public visitors who want to browse community sentiment on A-share stocks
- Registered users who want to rate stocks and leave short comments

### Core User Journey

1. A visitor lands on the homepage.
2. The visitor searches for a mainland A-share stock by ticker or company name.
3. The visitor opens a stock detail page and reads the community rating summary and recent comments.
4. The visitor logs in or signs up.
5. The visitor submits or edits a `0.0` to `5.0` rating with a short comment.
6. The stock page updates to reflect the latest aggregate rating state.

## Architecture

### Frontend

The frontend is a React application responsible for:

- Public browsing pages
- Stock search interface
- Bilingual user interface rendering
- Authentication screens and authenticated user state
- Rating submission and editing flows
- Display of aggregate ratings and public review comments

The frontend should remain focused on presentation, client-side validation, and calling backend APIs. It should not own business-critical rules such as review uniqueness or final score validation.

### Backend

The backend is a Node.js API responsible for:

- Authentication and session/token validation
- Stock search and stock detail retrieval
- Review create, update, and list operations
- Enforcement of rating rules and data validation
- Aggregate score and rating count calculation
- Stock master data import and synchronization

### Database

PostgreSQL stores the system of record for:

- User accounts and preferences
- Imported stock master data for mainland A-shares
- User reviews
- Aggregate review metrics or the source data required to compute them

## Information Architecture

### Home Page

The homepage should:

- Explain the product clearly
- Provide a prominent stock search entry point
- Surface featured, trending, or top-rated A-share stocks
- Show a small selection of recent reviews or recently active stocks
- Remain fully public

### Search Results Page

The search page should:

- Support search by ticker and company name
- Limit results to mainland A-shares only
- Show enough identity data to disambiguate similar names
- Make the selected exchange visible when relevant

### Stock Detail Page

The stock detail page should:

- Show stock identity including ticker, exchange, and company names
- Display average community score
- Display total number of ratings
- Display score distribution
- Show recent public comments
- Let the logged-in user add or edit their own review

This page is the main product surface and should prioritize trust and readability over visual decoration.

### Login and Signup

Authentication pages should:

- Support account creation and login
- Redirect users back into the review flow after successful authentication
- Keep browsing public even when the user is not authenticated

### User Profile

The profile page should:

- Show the user’s submitted ratings and comments
- Provide an easy path back to each reviewed stock

## Data Model

### Users

`users` stores:

- Stable user identifier
- Display name
- Authentication credentials or provider references
- Preferred language
- Created and updated timestamps

### Stocks

`stocks` stores imported mainland A-share metadata:

- Stable stock identifier
- Ticker symbol
- Exchange code limited to `SSE` or `SZSE`
- Chinese company name
- Optional English or transliterated display name
- Active status
- Import metadata timestamps

The stock list is authoritative imported data. Users cannot create or rename stocks.

### Reviews

`reviews` stores:

- Stable review identifier
- `user_id`
- `stock_id`
- `score` as a decimal constrained to the `0.0` to `5.0` range
- `comment` as short text limited to 280 characters
- Created and updated timestamps

Constraints:

- Unique key on `(user_id, stock_id)`
- Server-side validation on score range
- Server-side normalization of score precision, likely one decimal place

### Aggregates

Stock detail pages need:

- Average score
- Rating count
- Score distribution

The implementation may compute these live from reviews or cache them on the stock record or a dedicated aggregate table. The backend owns whichever strategy is chosen.

## Backend Rules

- Only authenticated users can create or update reviews.
- Public users can browse stocks and public reviews without logging in.
- A user can have only one review per stock.
- A second submission should become an update path rather than creating a duplicate row.
- Scores outside `0.0` to `5.0` are rejected.
- Comments are required to remain short in the first version, capped at 280 characters.
- All write validation happens on the server even if the frontend mirrors it for better UX.
- Search returns mainland A-share records only.

## API Surface

The API should cover these resource groups:

### Auth

- Sign up
- Log in
- Log out
- Get current user session/profile

### Stocks

- Search stocks by ticker or company name
- Fetch stock detail page data
- Fetch homepage stock lists such as top-rated or recently active stocks

### Reviews

- List reviews for a stock
- Create review for the authenticated user
- Update the authenticated user’s existing review

### User

- Fetch the authenticated user’s own review history

### Stock Import

- Internal or protected workflow for importing and refreshing the A-share stock list

## Bilingual Experience

The first release supports Chinese and English interface text.

Requirements:

- User interface labels and navigation are available in both languages.
- The application supports a clear language switch or language-aware rendering.
- Stock master data supports Chinese names and optional English display names where available.
- User-generated comments are stored as authored and are not auto-translated in v1.

## Error Handling and Empty States

- Empty search results should clearly state that the product supports mainland A-shares only.
- Unauthenticated users attempting to post should be redirected to login.
- Review uniqueness conflicts should surface as an edit-your-review flow instead of a low-level database error.
- Invalid scores and comments should produce field-level validation messages.
- Missing or stale stock import data should degrade gracefully, keeping the site usable even if some derived lists are temporarily unavailable.

## Quality Bar

- The stock catalog must come from imported reference data.
- The backend is the final authority for validation and permission checks.
- Public stock pages should emphasize score credibility through visible rating counts and distribution, not just a single average number.
- The first release should keep the review interaction lightweight and reliable rather than broadening into social features.

## Testing Strategy

### Backend Tests

- Authentication guards on protected review endpoints
- Score range validation
- Score precision normalization
- One-review-per-user-per-stock enforcement
- Stock search restricted to A-share data
- Aggregate score and rating count correctness

### Frontend Tests

- Public browsing flow
- Search flow from home page to stock detail page
- Login-required review submission flow
- Review form validation and edit flow
- Bilingual text rendering and switching

### End-to-End Test

One critical-path end-to-end test should cover:

1. Search for a stock
2. Open the stock detail page
3. Log in
4. Submit a review
5. Confirm the updated review state is visible on the stock page

## Delivery Boundaries for V1

The first release is successful when:

- Public visitors can search and browse mainland A-share stocks
- Visitors can see community scores and recent comments
- Authenticated users can create and update a single score-plus-comment review per stock
- The interface is usable in both Chinese and English
- Core validation and aggregate calculations are covered by tests
