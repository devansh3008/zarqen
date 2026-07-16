# Requirements Document

## Introduction

CUTWIRE is a cybersecurity startup selling fast, human-led security reviews to AI-powered and AI-built startups. This document specifies the requirements for a single-page marketing website built as static HTML, Tailwind CSS, and vanilla JavaScript. The page has exactly one conversion goal: booking a "Book Free Security Review" call through a Calendly modal. There are no forms and no email capture on the page.

The requirements below are derived from the approved design document. They cover the page's sections in funnel order (announcement bar, navigation, hero, credibility strip, Who We Help, Our Services, How It Works, Why Choose Us, FAQ, Final CTA, footer), the single Calendly conversion action wired to every `data-book` control, the triple placement of the "$2,500" price qualifier, accessibility (keyboard operability, focus management, semantic landmarks), and reduced-motion behavior.

## Glossary

- **CUTWIRE_Page**: The complete single-page marketing website, including all sections and global chrome.
- **Announcement_Bar**: The dismissible strip at the top of the page controlled by a `localStorage` flag.
- **Navigation_Header**: The sticky header containing the wordmark, anchor links, primary CTA, and mobile menu toggle.
- **Mobile_Menu**: The toggle-driven navigation panel shown below the `lg` breakpoint.
- **Hero_Section**: The first content band containing the cut-wire canvas, scramble headline, subhead, checkmarks, primary CTA, and price meta.
- **Cut_Wire_Canvas**: The mouse-reactive `<canvas>` rendering the signature severed-wire glyph field in the Hero_Section.
- **Scramble_Headline**: The hero headline that decodes from scrambled characters to its final text on load.
- **Credibility_Strip**: The section presenting generic, honest trust claims via a marquee and an auto-cycling ticker.
- **Ticker**: The auto-cycling active-row component within the Credibility_Strip.
- **Who_We_Help_Section**: The section containing three audience cards.
- **Services_Section**: The section containing three pricing cards.
- **Process_Section**: The "How It Works" section containing three numbered steps.
- **Outcomes_Section**: The "Why Choose Us" section containing five outcome tiles.
- **FAQ_Accordion**: The accessible accordion containing FAQ items.
- **Final_CTA_Section**: The closing section containing the headline, subcopy, primary CTA, and price meta.
- **Footer**: The closing page region containing the wordmark, tagline, links, legal, and status pill.
- **Calendly_Modal**: The dialog that lazily embeds Calendly and is the single conversion action.
- **Booking_Trigger**: Any interactive control carrying the `data-book` attribute that opens the Calendly_Modal.
- **Reveal_System**: The `IntersectionObserver`-driven scroll-reveal mechanism applied to `.reveal` elements.
- **Motion_Guard**: The shared source of truth for the `prefers-reduced-motion: reduce` preference.
- **Reduced_Motion_Mode**: The state active when the user's `prefers-reduced-motion` preference is `reduce`.
- **CALENDLY_URL**: The single configured booking URL used by every Booking_Trigger and the modal embed.

## Requirements

### Requirement 1: Single Conversion Action

**User Story:** As a qualified visitor, I want every call-to-action to lead to the same booking flow, so that I can book a security review without confusion or competing offers.

#### Acceptance Criteria

1. WHEN a user activates any Booking_Trigger, THE Calendly_Modal SHALL open and no page navigation SHALL occur.
2. THE CUTWIRE_Page SHALL contain zero `<form>` elements and zero email or text input capture fields.
3. THE CUTWIRE_Page SHALL route every Booking_Trigger to the single CALENDLY_URL.
4. THE Navigation_Header, Hero_Section, each Services_Section pricing card, and the Final_CTA_Section SHALL each render at least one Booking_Trigger.
5. WHEN the Calendly_Modal is opened, THE Calendly_Modal SHALL lazily load the Calendly embed on first open only.
6. IF the Calendly embed fails to load, THEN THE Calendly_Modal SHALL display a fallback message with a direct link to CALENDLY_URL that opens in a new tab with `rel="noopener noreferrer"`.

### Requirement 2: Price Qualification Placement

**User Story:** As an unqualified visitor, I want to see the starting price early and often, so that I can self-select out before booking.

#### Acceptance Criteria

1. THE Hero_Section SHALL display the price qualifier text containing "$2,500".
2. THE Services_Section SHALL display the price qualifier text containing "$2,500" on the first pricing card.
3. THE Final_CTA_Section SHALL display the price qualifier text containing "$2,500".
4. THE CUTWIRE_Page SHALL present the "$2,500" price qualifier in exactly the Hero_Section, the Services_Section, and the Final_CTA_Section.

### Requirement 3: Dismissible Announcement Bar

**User Story:** As a returning visitor, I want to dismiss the announcement bar and have it stay dismissed, so that I am not repeatedly shown the same notice.

#### Acceptance Criteria

1. WHEN the CUTWIRE_Page loads and no dismissal flag is stored, THE Announcement_Bar SHALL be displayed.
2. WHEN a user activates the Announcement_Bar close control, THE Announcement_Bar SHALL be hidden and a dismissal flag SHALL be written to `localStorage`.
3. WHEN the CUTWIRE_Page loads and a dismissal flag is stored, THE Announcement_Bar SHALL remain hidden.
4. IF `localStorage` access raises an error, THEN THE Announcement_Bar SHALL remain functional for the current session and SHALL hide when the close control is activated.

### Requirement 4: Sticky Navigation and Mobile Menu

**User Story:** As a visitor on any device, I want persistent navigation with an always-visible booking button, so that I can move through the page and book at any time.

#### Acceptance Criteria

1. THE Navigation_Header SHALL display a wordmark, anchor links to the Services, Process, and FAQ sections, and a Booking_Trigger.
2. WHILE the viewport width is at least the `lg` breakpoint, THE Navigation_Header SHALL display the anchor links inline.
3. WHILE the viewport width is below the `lg` breakpoint, THE Navigation_Header SHALL collapse the anchor links into the Mobile_Menu and keep the Booking_Trigger visible.
4. WHEN a user activates the mobile menu toggle, THE Mobile_Menu SHALL toggle between shown and hidden states.
5. WHEN the user scrolls past the header sentinel, THE Navigation_Header SHALL apply the condensed `carbon` background style.

### Requirement 5: Hero Section and Cut-Wire Canvas

**User Story:** As a technical founder, I want a distinctive, precise hero that states the value proposition, so that I immediately understand the offer and trust the team.

#### Acceptance Criteria

1. THE Hero_Section SHALL display the headline text "Ship Fast. Don't Ship Vulnerabilities.", a subhead, three qualifying checkmark items, a Booking_Trigger, and corner registration ticks.
2. THE Cut_Wire_Canvas SHALL be marked `aria-hidden="true"` and SHALL NOT be focusable.
3. WHILE Reduced_Motion_Mode is inactive, THE Cut_Wire_Canvas SHALL render a mouse-reactive glyph field that severs the wire at the pointer's horizontal position.
4. WHEN the pointer moves within the Cut_Wire_Canvas, THE Cut_Wire_Canvas SHALL brighten and displace glyphs near the pointer position.
5. WHILE Reduced_Motion_Mode is inactive, THE Scramble_Headline SHALL decode from scrambled characters to the final headline text on load.
6. IF the 2D canvas context is unavailable, THEN THE Hero_Section SHALL display its text content on the `ink` background without the canvas animation.
7. THE Hero_Section SHALL convey all information through text such that removing the Cut_Wire_Canvas changes no information available to the user.

### Requirement 6: Credibility Strip

**User Story:** As a security-conscious visitor, I want to see honest, specific-free credibility claims, so that I can trust the team without being misled by fabricated proof.

#### Acceptance Criteria

1. THE Credibility_Strip SHALL display only the generic trust claims drawn from the content source.
2. THE Credibility_Strip SHALL NOT display fabricated CVE identifiers, customer names, or third-party logos.
3. WHILE Reduced_Motion_Mode is inactive, THE Ticker SHALL cycle the active claim row at a fixed interval.
4. WHEN the pointer enters the Ticker region, THE Ticker SHALL pause cycling until the pointer leaves.

### Requirement 7: Who We Help Section

**User Story:** As a visitor, I want to see whether my company type is a fit, so that I can decide if the service applies to me.

#### Acceptance Criteria

1. THE Who_We_Help_Section SHALL display exactly three audience cards, each with a title and detail text.
2. THE Who_We_Help_Section SHALL display an eyebrow label and a section headline referenced by `aria-labelledby`.

### Requirement 8: Our Services Section

**User Story:** As a prospective buyer, I want to compare the service offerings and their prices, so that I can choose the review that fits my needs.

#### Acceptance Criteria

1. THE Services_Section SHALL display exactly three pricing cards, each with a title, price, blurb, feature list, and a Booking_Trigger.
2. THE first pricing card in the Services_Section SHALL display a price containing "$2,500".
3. THE Services_Section SHALL display a footnote noting that the retainer offer is handled separately.

### Requirement 9: How It Works Section

**User Story:** As a visitor, I want to understand the review process, so that I know what to expect after booking.

#### Acceptance Criteria

1. THE Process_Section SHALL display exactly three numbered steps in sequence order, each with a title and detail text.
2. WHILE the viewport width is at least the `lg` breakpoint, THE Process_Section SHALL display the three steps horizontally with connectors between them.
3. WHILE the viewport width is below the `lg` breakpoint, THE Process_Section SHALL stack the three steps vertically with downward connectors.

### Requirement 10: Why Choose Us Section

**User Story:** As a visitor weighing options, I want to see the outcomes I gain, so that I am reassured the review is worth booking.

#### Acceptance Criteria

1. THE Outcomes_Section SHALL display exactly five outcome tiles, each with a title and detail text.
2. THE Outcomes_Section SHALL lay out the five tiles without leaving orphaned or overflowing content across the responsive breakpoints.

### Requirement 11: FAQ Accordion

**User Story:** As a visitor with objections, I want to expand and collapse answers to common questions, so that I can resolve concerns before booking.

#### Acceptance Criteria

1. THE FAQ_Accordion SHALL render each question as a native `<button>` carrying `aria-expanded` and `aria-controls` referencing its answer panel.
2. WHEN a user activates a collapsed FAQ question, THE FAQ_Accordion SHALL set the question's `aria-expanded` to "true" and reveal the associated panel.
3. WHEN a user activates an expanded FAQ question, THE FAQ_Accordion SHALL set the question's `aria-expanded` to "false" and hide the associated panel after its transition completes.
4. THE FAQ_Accordion SHALL keep each question's `aria-expanded` value equal to "true" if and only if its associated panel is not `hidden`.

### Requirement 12: Final CTA Section

**User Story:** As a visitor who has reached the end of the page, I want a clear closing prompt to book, so that I can convert without scrolling back.

#### Acceptance Criteria

1. THE Final_CTA_Section SHALL display a headline, subcopy, a Booking_Trigger, and the price qualifier containing "$2,500".

### Requirement 13: Footer

**User Story:** As a visitor, I want a footer with identifying and supporting information, so that I can find legal, tagline, and status details.

#### Acceptance Criteria

1. THE Footer SHALL display the CUTWIRE wordmark and tagline, a link column, legal text, and a status pill.
2. WHERE a Footer link opens a new tab, THE Footer SHALL set `rel="noopener noreferrer"` on that link.

### Requirement 14: Calendly Modal Focus Safety

**User Story:** As a keyboard or assistive-technology user, I want the booking dialog to manage focus correctly, so that I can complete or dismiss the booking without getting lost.

#### Acceptance Criteria

1. WHEN the Calendly_Modal opens, THE Calendly_Modal SHALL move keyboard focus into the dialog.
2. WHILE the Calendly_Modal is open, THE Calendly_Modal SHALL trap Tab and Shift+Tab focus within the dialog.
3. WHILE the Calendly_Modal is open, THE Calendly_Modal SHALL apply `aria-modal="true"`, a dialog role, and an accessible name from its heading, and SHALL make the background inert.
4. WHEN a user presses Escape while the Calendly_Modal is open, THE Calendly_Modal SHALL close.
5. WHEN the Calendly_Modal closes, THE Calendly_Modal SHALL return keyboard focus to the Booking_Trigger that opened it.

### Requirement 15: Keyboard Reachability and Semantic Structure

**User Story:** As a keyboard user, I want every control reachable in a logical order with visible focus, so that I can operate the entire page without a pointer.

#### Acceptance Criteria

1. THE CUTWIRE_Page SHALL expose `<header>`, `<nav>`, `<main>`, `<footer>`, and section landmarks, with each section referenced by `aria-labelledby` to its headline `id`.
2. THE CUTWIRE_Page SHALL provide a "Skip to content" link as the first focusable element that moves focus to the main content region.
3. THE CUTWIRE_Page SHALL implement every interactive control as a native focusable `<button>` or `<a>` element.
4. WHEN an interactive control receives keyboard focus, THE CUTWIRE_Page SHALL display a visible focus indicator on that control.
5. THE CUTWIRE_Page SHALL order focusable controls top-to-bottom following the visual reading order after the skip link.

### Requirement 16: Reduced-Motion Behavior

**User Story:** As a motion-sensitive user, I want all animation suppressed when I request reduced motion, so that I can read the page comfortably without losing content.

#### Acceptance Criteria

1. WHILE Reduced_Motion_Mode is active, THE Cut_Wire_Canvas SHALL NOT start an animation loop and SHALL paint a single static frame.
2. WHILE Reduced_Motion_Mode is active, THE Scramble_Headline SHALL render the final headline text immediately without decoding animation.
3. WHILE Reduced_Motion_Mode is active, THE Ticker and Credibility_Strip marquee SHALL remain static without cycling.
4. WHILE Reduced_Motion_Mode is active, THE Reveal_System SHALL render all `.reveal` targets visible on load without transition.
5. THE CUTWIRE_Page SHALL keep all content readable and reachable while Reduced_Motion_Mode is active.

### Requirement 17: Scroll Reveal Completeness

**User Story:** As a visitor scrolling the page, I want content to appear reliably, so that no section is ever permanently hidden by animation state.

#### Acceptance Criteria

1. WHEN a `.reveal` element scrolls into view while Reduced_Motion_Mode is inactive, THE Reveal_System SHALL add the `is-visible` state to that element.
2. THE Reveal_System SHALL ensure every `.reveal` element reaches the `is-visible` state.

### Requirement 18: Responsive Integrity

**User Story:** As a mobile visitor, I want the page to fit my screen with the booking action visible, so that I can read and convert on a small device.

#### Acceptance Criteria

1. WHILE the viewport width is at least 320px, THE CUTWIRE_Page SHALL produce no horizontal overflow.
2. WHILE the viewport width is at least 320px, THE Hero_Section SHALL display its Booking_Trigger without requiring the user to scroll within the hero.
