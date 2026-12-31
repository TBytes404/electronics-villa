# product-detail Specification

## Purpose

Lets visitors inspect one demo product in an accessible, smoothly animated modal with its media, demo pricing placeholder, optional demo variants, and a working enquiry handoff to Electronics Villa's contact section.

## Requirements

### Requirement: Detail view content
Activating a product card SHALL open a single dialog showing that product's larger media image or labeled placeholder, name, category, description, demo label, "Price on request" placeholder, an optional demo variant selector, and a "Contact / Enquire" action. Every activation MUST open the detail view for the product that was activated.

#### Scenario: Opening detail on desktop
- **WHEN** the visitor activates a product card on a desktop viewport
- **THEN** a dialog opens showing that product's larger media or placeholder, name, category, description, demo label, price placeholder, and enquiry action

#### Scenario: Opening detail on mobile
- **WHEN** the visitor activates a product card on a narrow mobile viewport
- **THEN** the detail view presents a stacked, scrollable layout that keeps media, name, description, and the enquiry action reachable without horizontal overflow

### Requirement: Accessible modal behavior
The product detail view SHALL behave as an accessible modal dialog: focus MUST move into it on open, remain contained within it while open, the background MUST NOT be scrollable or interactive, and the dialog MUST expose an accessible name and description.

#### Scenario: Focus enters the dialog
- **WHEN** a product detail view opens
- **THEN** focus moves to a meaningful control or heading inside the dialog and the background page is inert

#### Scenario: Tab navigation stays in the dialog
- **WHEN** the visitor tabs through the open detail view
- **THEN** focus cycles within the dialog and does not reach background page controls

### Requirement: Demo variant selection
When a product defines variants, the detail view SHALL present them as single-select controls clearly labeled as demo options. Selecting a variant MUST update the selected state visually and programmatically and include that choice in the enquiry reference. Products without variants MUST omit the selector entirely.

#### Scenario: Selecting a variant
- **WHEN** the visitor selects a demo variant on a product that offers variants
- **THEN** that option becomes the highlighted selection, the previous option is deselected, and the enquiry reference includes the chosen variant

#### Scenario: Product without variants
- **WHEN** the visitor opens a product that defines no variants
- **THEN** no variant selector is shown and the enquiry reference uses the product name only

### Requirement: Detail dismissal and focus return
The detail view SHALL close when the visitor activates its close control, presses Escape, or clicks or taps outside the dialog content. After closing, focus MUST return to the control that opened the detail view when still available, or to the matching product card otherwise, and background controls MUST NOT be activated by the dismissing interaction.

#### Scenario: Closing with Escape
- **WHEN** the detail view is open and the visitor presses Escape
- **THEN** the dialog closes and focus returns to the product card or search element that opened it

#### Scenario: Closing from outside
- **WHEN** the visitor clicks or taps the backdrop outside the dialog content
- **THEN** the dialog closes without activating any background control underneath

### Requirement: Detail transitions
The detail view SHALL animate in and out with a short fade combined with subtle scale or translate motion and a dimmed backdrop transition. The transition MUST begin immediately on open or dismissal and MUST NOT delay focus management or make the dialog flash unstyled.

#### Scenario: Opening and closing with motion enabled
- **WHEN** the visitor opens or closes the detail dialog with motion enabled
- **THEN** the backdrop and dialog transition smoothly in and out without flash of unstyled content or delayed dismissal

### Requirement: Reduced-motion dialog transition
When the visitor prefers reduced motion, the dialog MUST change visibility without travel, scale, or spring animation while preserving all focus, dismissal, and scroll-lock behavior.

#### Scenario: Opening with reduced motion
- **WHEN** the visitor prefers reduced motion and opens or closes the dialog
- **THEN** the dialog changes visibility without sliding, springing, or scaling

### Requirement: Enquiry handoff
Activating "Contact / Enquire" SHALL close the detail view and move the visitor to the Contact section with an enquiry reference containing the product name and any selected variant. The contact destination MUST be identified as a demo placeholder, MUST NOT transmit data to a server, and MUST provide a working email-draft action or equivalent placeholder action.

#### Scenario: Enquiring about a product with a variant
- **WHEN** the visitor selects a demo variant and activates "Contact / Enquire"
- **THEN** the detail view closes, the Contact section is in view, and the enquiry reference includes the product name and selected variant

#### Scenario: Enquiring about a product without a variant
- **WHEN** the visitor activates "Contact / Enquire" on a product with no variants
- **THEN** the Contact section is shown with an enquiry reference containing only that product name

#### Scenario: Demo contact disclosure
- **WHEN** the visitor reaches the enquiry action in the Contact section
- **THEN** the page clearly identifies contact details as demo placeholders and offers a functioning email-draft or equivalent action without claiming a message was submitted to Electronics Villa
