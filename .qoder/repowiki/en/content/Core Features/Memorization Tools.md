# Memorization Tools

<cite>
**Referenced Files in This Document**
- [index.html](file://index.html)
- [app.js](file://assets/js/app.js)
- [style.css](file://assets/css/style.css)
- [app.test.js](file://tests/app.test.js)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This document explains the memorization tools that help users focus on a specific range of verses for study and recitation. It covers:
- Verse locking functionality to hide non-target verses
- Range selection via start/end ayah inputs in a modal interface
- Visual feedback for locked verses using UI state changes
- State management for lock/unlock operations
- Validation logic for ayah ranges and error handling for invalid inputs
- Reset functionality to restore all verses
- How the locking system integrates with the reading interface to enable focused study sessions

## Project Structure
The memorization feature spans three primary files:
- HTML defines the reading view, the lock button, and the modal for setting verse ranges
- JavaScript implements the logic for opening/closing the modal, validating ranges, hiding/showing verses, and managing state
- CSS styles the modal, input fields, buttons, and visual states such as hidden items and toast notifications

```mermaid
graph TB
A["index.html<br/>UI: Surah detail, Lock button, Modal"] --> B["assets/js/app.js<br/>Logic: Modal, validation, state, DOM updates"]
A --> C["assets/css/style.css<br/>Styles: Modal, inputs, hidden state, toast"]
B --> D["Reading Interface<br/>ayah-list, ayah-item elements"]
B --> E["State Store<br/>isLocked, cachedAyahItems, currentZoomLevel"]
B --> F["Storage Helpers<br/>safeGet/Set/Remove Storage"]
```

**Diagram sources**
- [index.html:91-130](file://index.html#L91-L130)
- [app.js:251-266](file://assets/js/app.js#L251-L266)
- [style.css:688-745](file://assets/css/style.css#L688-L745)

**Section sources**
- [index.html:91-130](file://index.html#L91-L130)
- [app.js:251-266](file://assets/js/app.js#L251-L266)
- [style.css:688-745](file://assets/css/style.css#L688-L745)

## Core Components
- Lock button: Located in the detail toolbar; toggles between open and locked states and opens the modal when unlocking
- Modal interface: Presents start/end ayah inputs and Apply/Cancel actions
- Ayah list rendering: Each ayah item carries a data attribute for its number, enabling targeted visibility control
- State management: Tracks whether the app is currently in locked mode and caches references to ayah items for efficient updates
- Validation and feedback: Validates user inputs against bounds and surah length, shows toast messages for errors or success cues

Key behaviors:
- When unlocked, clicking the lock button opens the modal
- On Apply, the app validates the range and hides non-target verses by adding a hidden class
- When locked, clicking the lock button unlocks and reveals all verses
- Resetting clears the locked state and restores visibility

**Section sources**
- [index.html:99-130](file://index.html#L99-L130)
- [app.js:523-526](file://assets/js/app.js#L523-L526)
- [style.css:688-745](file://assets/css/style.css#L688-L745)

## Architecture Overview
The memorization flow connects UI events to state changes and DOM updates:

```mermaid
sequenceDiagram
participant User as "User"
participant UI as "Lock Button"
participant Modal as "Modal (Start/End)"
participant App as "App Logic"
participant DOM as "Ayah List"
User->>UI : Click "Lock"
UI->>App : handleLockToggle()
alt Already locked
App->>DOM : Remove hidden from all ayah items
App->>App : resetLockState()
else Not locked
App->>Modal : Show modal
User->>Modal : Enter start/end ayah
User->>Modal : Click "Apply"
Modal->>App : applyLock()
App->>App : Validate range (start <= end, within ayah count)
alt Valid
App->>DOM : Toggle hidden on non-target ayah items
App->>App : Set isLocked = true, update icons
App->>Modal : Close modal
else Invalid
App->>User : Show toast with error message
end
end
```

**Diagram sources**
- [index.html:99-130](file://index.html#L99-L130)
- [app.js:523-526](file://assets/js/app.js#L523-L526)
- [style.css:688-745](file://assets/css/style.css#L688-L745)

## Detailed Component Analysis

### Modal Interface for Setting Memorization Ranges
- The modal contains two numeric inputs for start and end ayah numbers and action buttons to cancel or apply the range
- Inputs are constrained with min/max attributes to guide valid entry
- The modal is shown/hidden by toggling a hidden class managed by the application

Behavioral notes:
- Cancel closes the modal without changes
- Apply triggers validation and updates verse visibility accordingly

**Section sources**
- [index.html:116-130](file://index.html#L116-L130)
- [app.js:265-266](file://assets/js/app.js#L265-L266)

### Verse Locking and Hiding Mechanism
- The lock button toggles between unlock and lock modes
- When applying a lock:
  - The app collects the current ayah items (cached or queried from DOM)
  - Validates the entered range
  - Adds a hidden class to any ayah outside the selected range
  - Updates the lock icon and sets the locked state
- When unlocking:
  - Removes hidden classes from all ayah items
  - Resets the lock state and icons

Visual feedback:
- Locked state is indicated by changing the lock icon visibility
- Non-target verses become visually hidden via CSS class

**Section sources**
- [index.html:99-102](file://index.html#L99-L102)
- [app.js:523-526](file://assets/js/app.js#L523-L526)
- [style.css:327](file://assets/css/style.css#L327)

### State Management for Lock/Unlock Operations
- Application state includes:
  - isLocked: boolean indicating if a range is currently active
  - cachedAyahItems: array reference to ayah elements for efficient updates
  - currentZoomLevel: affects font scaling but not directly related to locking
- State transitions:
  - Unlock -> Apply -> Locked
  - Locked -> Unlock -> Unlocked
- Reset function clears the locked state and ensures all verses are visible

**Section sources**
- [app.js:251-266](file://assets/js/app.js#L251-L266)
- [app.js:523-526](file://assets/js/app.js#L523-L526)

### Validation Logic for Ayah Ranges
Validation rules enforced before applying a lock:
- Both start and end must be integers
- Start and end must be positive
- Start must be less than or equal to end
- End must not exceed the total number of ayah items currently displayed

Error handling:
- If validation fails, a toast message is shown informing the user that the range is invalid
- No changes are made to verse visibility until a valid range is applied

Edge cases:
- Empty ayah list results in an immediate toast indicating no verses available
- Input values outside expected bounds are rejected

**Section sources**
- [app.js:524-525](file://assets/js/app.js#L524-L525)
- [style.css:736-745](file://assets/css/style.css#L736-L745)

### Reset Functionality
- Resetting the lock state:
  - Clears the isLocked flag
  - Ensures all ayah items are visible by removing hidden classes
  - Restores the default lock/unlock icons

Integration points:
- Reset is invoked when unlocking or when switching surahs to ensure consistent state

**Section sources**
- [app.js:525-526](file://assets/js/app.js#L525-L526)

### Integration with Reading Interface
- The ayah list renders each verse as an item with a data attribute for its number
- Clicking an ayah updates last-read position, aiding continuity across sessions
- Locked mode focuses study by hiding non-target verses while preserving navigation and zoom controls
- The lock button resides in the detail toolbar alongside navigation and zoom controls

Example usage scenarios:
- Select a range (e.g., ayah 1 to 10) to practice memorizing those verses repeatedly
- Use zoom controls to adjust readability while focusing on the locked range
- Navigate between surahs; locking state resets automatically to avoid confusion

**Section sources**
- [index.html:91-113](file://index.html#L91-L113)
- [app.js:467-467](file://assets/js/app.js#L467-L467)
- [app.js:520-521](file://assets/js/app.js#L520-L521)

## Dependency Analysis
The memorization features depend on:
- DOM elements for the lock button, modal, and ayah list
- Application state for tracking lock status and caching ayah items
- CSS classes for hiding elements and styling modal inputs/buttons/toast
- Event bindings for user interactions

```mermaid
graph LR
LockBtn["Lock Button"] --> HandleLock["handleLockToggle()"]
HandleLock --> ModalShow["Show Modal"]
ModalShow --> ApplyLock["applyLock()"]
ApplyLock --> Validate["Validate Range"]
Validate --> |Valid| HideVerses["Hide Non-Target Verses"]
Validate --> |Invalid| Toast["Show Error Toast"]
HandleLock --> Unlock["unlockAyahs()"]
Unlock --> ResetState["resetLockState()"]
```

**Diagram sources**
- [index.html:99-130](file://index.html#L99-L130)
- [app.js:523-526](file://assets/js/app.js#L523-L526)
- [style.css:688-745](file://assets/css/style.css#L688-L745)

**Section sources**
- [index.html:99-130](file://index.html#L99-L130)
- [app.js:523-526](file://assets/js/app.js#L523-L526)
- [style.css:688-745](file://assets/css/style.css#L688-L745)

## Performance Considerations
- Caching ayah items reduces repeated DOM queries during lock/unlock operations
- Using CSS classes for visibility avoids expensive layout recalculations
- Debounced scroll handlers prevent excessive updates to last-read position
- Minimal state changes ensure smooth interactions even on lower-end devices

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid range input: Ensure start is less than or equal to end and both are within the ayah count; check toast messages for details
- No verses available: Verify that a surah detail view is loaded and ayah items exist before attempting to lock
- Modal not closing: Confirm that cancel or apply actions are triggered; check event bindings
- Locked state persists unexpectedly: Switch surahs or unlock to reset state; verify reset function is called appropriately

Error handling highlights:
- Toast notifications provide immediate feedback for invalid inputs or empty lists
- Safe storage helpers prevent crashes when local storage is unavailable

**Section sources**
- [app.js:524-525](file://assets/js/app.js#L524-L525)
- [style.css:736-745](file://assets/css/style.css#L736-L745)

## Conclusion
The memorization tools provide a streamlined way to focus on specific verse ranges for study and recitation. By combining a simple modal interface, robust validation, and clear visual feedback, users can efficiently lock and unlock verses to create focused study sessions. The integration with the reading interface ensures seamless navigation and customization through zoom controls, while state management guarantees consistent behavior across interactions.

[No sources needed since this section summarizes without analyzing specific files]