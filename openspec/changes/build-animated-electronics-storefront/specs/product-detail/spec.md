# Spec Delta

## Purpose

Presents a focused product detail view with larger imagery, demo variants, a clear price placeholder, and a working path to enquire with Electronics Villa.

## ADDED Requirements

### Requirement: Detail view content
Activating a product SHALL open a dialog presented as a modal or side panel containing a larger product image, name, category, description, a demo label, a "Price on request" style placeholder, an optional variant selector, and a "Contact / Enquire" action. Every product MUST open the detail view for the product that was activated.

#### Scenario: Opening product detail on desktop
- **WHEN** the visitor activates a product card on a desktop viewport
- **THEN** a dialog opens showing that product's larger image, name, category, description, demo label, price placeholder, and enquiry action

#### Scenario: Opening product detail on mobile
- **WHEN** the visitor activates a product card on a narrow mobile viewport
- **THEN** the detail view opens in a layout that keeps the image, name, description, and enquiry action usable without horizontal overflow

### Requirement: Dialog focus management
The product detail view SHALL behave as an accessible modal dialog. When it opens, focus MUST move into the dialog and remain within it while open, the background page MUST NOT be scrollable or interactive, and the dialog MUST have an accessible name.

#### Scenario: Focus enters the detail dialog
- **WHEN** a product detail view opens
- **THEN** focus moves to a meaningful control or heading inside the dialog and the page behind it is inert

#### Scenario: Tab navigation stays in the dialog
- **WHEN** the visitor tabs through the open detail view
- **THEN** focus cycles within the dialog and does not reach background page controls

### Requirement: Demo variant selection
When a product defines variants, the detail view SHALL present them as single-select controls clearly labeled as demo options. Selecting a variant MUST update the selected state visually and programmatically and include that choice in the enquiry reference. Products without variants MUST omit the selector entirely.

#### Scenario: Selecting a variant
- **WHEN** the visitor selects a demo variant on a product that offers variants
- **THEN** that option becomes the highlighted selection, the previous option is deselected, and the enquiry reference updates to include the chosen variant

#### Scenario: Product without variants
- **WHEN** the visitor opens a product that has no variants
- **THEN** no variant selector is shown and the enquiry reference uses the product name only

### Requirement: Detail dismissal and focus return
The product detail view SHALL close when the visitor activates its close control, presses Escape, or clicks or taps outside the dialog content. After closing, focus MUST return to the control that opened the detail view when it is still available, or to the matching product card otherwise.

#### Scenario: Closing with Escape
- **WHEN** the product detail view is open and the visitor presses Escape
- **THEN** the dialog closes and focus returns to the product card or search-driven launcher that opened it

#### Scenario: Closing with the close control
- **WHEN** the visitor activates the dialog's close control
- **THEN** the dialog closes and the background page becomes scrollable and interactive again

#### Scenario: Closing from outside
- **WHEN** the visitor clicks or taps the backdrop outside the dialog content
- **THEN** the dialog closes without activating any background control underneath

### Requirement: Detail transitions
The product detail view SHALL animate in and out with a short, smooth transition. When the visitor prefers reduced motion, the dialog MUST appear and disappear without travel, spring, or scale motion.

#### Scenario: Closing animation
- **WHEN** the visitor dismisses the product detail view with motion enabled
- **THEN** the dialog plays a brief exit transition before the background becomes interactive again

#### Scenario: Reduced-motion transition
- **WHEN** the visitor opens or closes the product detail view while reduced motion is enabled
- **THEN** the dialog switches visibility without sliding, springing, or scaling

### Requirement: Enquiry handoff
Activating the "Contact / Enquire" action SHALL close the detail view and move the visitor to the Contact section with an enquiry reference containing the selected product name and any selected variant. The contact destination MUST be identified as a demo placeholder, MUST NOT transmit data to a server, and MUST provide a working email-draft action or equivalently functional placeholder action.

#### Scenario: Enquiring about a product with a variant
- **WHEN** the visitor selects a demo variant and activates "Contact / Enquire"
- **THEN** the detail view closes, the Contact section is in view, and the enquiry reference includes the product name and selected variant

#### Scenario: Enquiring about a product without a variant
- **WHEN** the visitor activates "Contact / Enquire" on a product with no variants
- **THEN** the Contact section is shown with an enquiry reference containing only that product name

#### Scenario: Demo contact disclosure
- **WHEN** the visitor reaches the enquiry action in the Contact section
- **THEN** the page clearly identifies the contact details as demo placeholders and offers a functioning email-draft or equivalent action without claiming a message was submitted to Electronics Villa
