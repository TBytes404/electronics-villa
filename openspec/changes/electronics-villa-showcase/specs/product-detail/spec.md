# Spec Delta

## Purpose

Lets visitors inspect one catalog product in an accessible, smoothly animated modal dialog with its image, pricing, description, and reliable dismissal behavior.

## ADDED Requirements

### Requirement: Product detail content
Activating a product card SHALL open a single dialog showing that product's larger square image, name, INR-formatted price, MRP when defined, description, demo orientation, and a close control.

#### Scenario: Opening detail on desktop
- **WHEN** the visitor activates a product card on a desktop viewport
- **THEN** a dialog appears showing that product's image, name, price, description, and close control

#### Scenario: Opening detail on mobile
- **WHEN** the visitor activates a product card on a narrow mobile viewport
- **THEN** the dialog content remains readable and operable without horizontal overflow

### Requirement: Accessible modal behavior
The detail view SHALL behave as an accessible modal dialog: focus MUST move into it on open, remain contained within it while open, the background MUST NOT be scrollable or interactive, and the dialog MUST expose an accessible name.

#### Scenario: Focus enters and stays in the dialog
- **WHEN** the detail dialog opens and the visitor tabs through its controls
- **THEN** focus moves inside the dialog and cycles within it without reaching background page controls

### Requirement: Dismissal and focus return
The detail view SHALL close when the visitor activates the close control, presses Escape, or clicks or taps outside the dialog content. After closing, focus MUST return to the product card that opened it.

#### Scenario: Closing paths
- **WHEN** the visitor closes the dialog with the close control, Escape, or a backdrop click or tap
- **THEN** the dialog closes, the background becomes interactive again, and focus returns to the opening card without activating background controls underneath

### Requirement: Smooth dialog transition
The dialog SHALL animate in and out with a short, smooth fade and subtle scale or offset, and MUST finish opening or closing promptly without delaying dismissal.

#### Scenario: Opening and closing with motion enabled
- **WHEN** the visitor opens or closes the detail dialog with motion enabled
- **THEN** the overlay and dialog transition smoothly in and out without a flash of unstyled content

### Requirement: Reduced-motion dialog transition
When the visitor prefers reduced motion, the dialog MUST change visibility without travel, scale, or spring animation while preserving all focus and dismissal behavior.

#### Scenario: Opening with reduced motion
- **WHEN** the visitor prefers reduced motion and opens or closes the dialog
- **THEN** the dialog changes visibility without sliding, springing, or scaling
