# Robot Controller — Product Requirements Document

## Overview

A web app that connects to Arduino-compatible robot boards via Bluetooth or USB and provides a mobile/desktop-friendly control interface. Supports multiple board types and three distinct control modes.

---

## Problem

Controlling a robot cart requires a reliable, cross-platform interface that works on both phones and laptops without needing a native app install. Existing solutions are either too rigid (single board, single protocol) or require platform-specific apps.

---

## Goals

- Connect to robot boards wirelessly (Bluetooth) or wired (USB Serial) from any device
- Support multiple board types with a unified command protocol
- Provide three intuitive control modes suited to different use cases
- Work on iOS (via Bluefy), Android, and desktop browsers
- Deploy as a static web app on Vercel — no backend required

---

## Out of Scope

- Manual servo slider controls
- Unit tests (deferred)
- Server-side logic or authentication
- Native mobile app

---

## Supported Boards

| Board | Bluetooth | USB Serial |
|---|---|---|
| Arduino Uno (+ HC-05/HC-06) | SPP via Web Bluetooth | Web Serial |
| BBC micro:bit | BLE GATT | Web Serial |
| Calliope Mini | BLE GATT | Web Serial |

Board is selected via a dropdown on the connect button. USB Serial works day-1 for all boards. Bluetooth connection handshake varies by board type and is abstracted behind a common interface.

---

## Command Protocol

All control modes send a unified string command over the active connection:

```
X:000,Y:000\n
```

- Range: `0–180` for both axes
- Center (stop): `X:090,Y:090`
- Sent at ~10hz while input is active
- Maps directly to `servo.write()` on the Arduino — no conversion needed

---

## Control Modes

### 1. D-Pad Mode

- On-screen directional pad with 8 fixed positions
- Horn button in the center
- Each direction snaps to fixed X/Y values:

| Direction | X | Y |
|---|---|---|
| Forward | 090 | 000 |
| Back | 090 | 180 |
| Left | 000 | 090 |
| Right | 180 | 090 |
| Forward-Left | 000 | 000 |
| Forward-Right | 180 | 000 |
| Back-Left | 000 | 180 |
| Back-Right | 180 | 180 |
| Stop (release) | 090 | 090 |

- Horn sends a designated command (TBD on Arduino side, currently byte `5`)
- Keyboard arrow keys supported on desktop

### 2. Analog Stick Mode

- Draggable knob within a circular boundary
- Knob position maps continuously to X/Y (0–180)
- Variable speed — magnitude of stick affects servo speed
- Sends X/Y at ~10hz while knob is held
- Returns to center (90,90) on release

### 3. Accelerometer Mode

- Uses `DeviceOrientationEvent` to read phone tilt
- Dead zone: tilt < 10° from center → sends stop (90,90)
- Active zone: tilt > 20° → sends directional X/Y at ~10hz
- Smooth threshold between 10–20° (lerp)
- iOS 13+ requires explicit permission prompt — handled automatically on mode activation
- Not available on desktop (gracefully disabled with explanation)

---

## Connection UI

- Controls visible immediately on load (no separate connection screen)
- Prominent connect button at top of UI
- Board selector dropdown: Uno, micro:bit, Calliope Mini
- Connection type selector: Bluetooth / USB
- Status indicator with color states:
  - Gray — disconnected
  - Yellow — connecting
  - Green — connected
  - Red — error / lost connection
- iOS users shown a note to use Bluefy browser for Bluetooth

---

## Responsive Design

- Mobile-first layout — controls sized for thumbs
- Desktop layout adapts with larger hit targets and keyboard support
- D-pad and analog stick scale to screen size
- Accelerometer mode only shown on mobile

---

## Architecture

### Tech Stack

| Concern | Choice |
|---|---|
| Framework | Vite + React |
| Styling | Tailwind CSS |
| Deployment | Vercel (static) |
| Linting | ESLint (Airbnb config) |
| Formatting | Prettier |
| Git hooks | Husky (pre-commit lint) |

### Folder Structure

```
robot-controller/
├── arduino/
│   └── cart_controller.ino       ← optimized Arduino sketch
├── docs/
│   └── PRD.md
└── src/
    ├── connection/
    │   ├── bluetooth.js           ← Web Bluetooth (SPP + BLE GATT)
    │   ├── serial.js              ← Web Serial
    │   └── index.js              ← board-agnostic interface
    ├── modes/
    │   ├── DPad.jsx
    │   ├── AnalogStick.jsx
    │   └── Accelerometer.jsx
    ├── components/
    │   ├── ConnectButton.jsx
    │   ├── StatusIndicator.jsx
    │   └── ModeSelector.jsx
    ├── hooks/
    │   ├── useConnection.js
    │   └── useCommandSender.js
    └── App.jsx
```

### Key Principles

- All hardware side-effects live in custom hooks — components stay dumb
- One entry point for all commands: `sendCommand(x, y)`
- Connection abstraction isolates board-specific logic from control UI
- No Web Bluetooth or Web Serial calls inside JSX

---

## Arduino Sketch

Located at `arduino/cart_controller.ino`. Rewrites the existing sketch to:

- Parse `X:000,Y:000\n` string protocol
- Drive two servos directly via parsed values
- Single unified parser — no mode switching on hardware side
- Replaces legacy integer-byte protocol

---

## Future Considerations

- Variable speed in D-pad mode
- Additional board support (ESP32, Raspberry Pi Pico)
- Unit tests for connection and command serialization layers
- OTA firmware update flow
