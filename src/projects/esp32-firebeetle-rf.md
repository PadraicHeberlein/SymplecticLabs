---
title: "ESP32 FireBeetle — 2.4 GHz Hidden SDR & Wi-Fi CSI Sensing"
subtitle: "Dual-mode RF workbench turning a commodity ESP32-WROOM-32D into a 2.2–2.7 GHz baseband I/Q spectrum analyzer and a real-time Wi-Fi CSI human-motion detector."
summary: "Switchable RF firmware suite for the DFRobot FireBeetle ESP32: undocumented baseband I/Q waterfall SDR capture (2.2–2.7 GHz) plus real-time Wi-Fi Channel State Information (CSI) Python DSP & web dashboard."
domain: "RF & Signal Processing"
status: "Complete"
featured: true
order: 4
year: "2026"
stack:
  - ESP32-WROOM-32D
  - ESP-IDF / C
  - 2.4 GHz RF / SDR
  - Wi-Fi CSI
  - Python DSP
tags:
  - rf-engineering
  - sdr
  - wifi-csi
  - spectrum-analysis
  - embedded-firmware
sourceNote: "Dual-firmware RF workbench with automated board detection and 15-second flash switching."
consultingRelevance: "Demonstrates hands-on 2.4 GHz RF firmware bring-up, baseband I/Q data streaming, real-time Python DSP dashboards, and wireless sensing pipelines."
---

## System Concept

Commodity Wi-Fi SoCs contain remarkably capable 2.4 GHz radio front-ends whose low-level PHY diagnostics are rarely exposed in application firmware. This project turns a **DFRobot FireBeetle (ESP32-WROOM-32D)** into a fast-switching dual-mode RF bench instrument—swapping between two dedicated radio firmwares in ~15 seconds via a single CLI script (`./scripts/flash.sh sdr` or `./scripts/flash.sh csi`).

## Mode 1 — Hidden 2.4 GHz SDR (Baseband I/Q Waterfall)

Built on top of `ESPARGOS/esp-sdr`, Mode 1 taps the ESP32's undocumented baseband I/Q capture path and streams complex baseband samples over high-speed USB-UART (1–2 Mbaud) into a live browser spectrum analyzer and waterfall viewer.

- **Tuning Range:** 2.2–2.7 GHz (covering Wi-Fi channels 1–14 across 2400–2484 MHz, Bluetooth LE advertising beacons, and 2.45 GHz ISM interference sources).
- **Throughput Resilience:** Supports rapid fallback from 2 Mbaud to 1 Mbaud for USB-UART bridges that exhibit frame drops under sustained I/Q bursts.

## Mode 2 — Wi-Fi Human Motion & Presence Detection (ESP-CSI)

Mode 2 pairs Espressif's **Channel State Information (CSI)** receiver (`csi_recv_router`) with an existing 2.4 GHz Wi-Fi access point and a custom Python real-time DSP server + Web Dashboard.

For each received OFDM packet across $K$ subcarriers, the receiver extracts the complex channel frequency response:

$$
H(f_k, t) = |H_k(t)|\,e^{j\phi_k(t)}, \qquad k = 1, \dots, K
$$

Human movement perturbs multipath reflections between the router and the FireBeetle, modulating both subcarrier amplitude variance and temporal phase dispersion.

### Signal Processing & Calibration Workflow
1. **Baseline Room Calibration:** A 10-second empty-room capture establishes per-subcarrier noise floors and static multipath envelopes.
2. **Real-Time Subcarrier Waterfall & Motion Triggering:** Incoming CSI frames are filtered, normalized against the calibrated baseline, and streamed over WebSockets to a live dashboard showing subcarrier waterfall shifts and presence/motion triggers.
3. **Hardware-Free Verification:** The Python DSP server supports a `--mock` synthetic CSI generator so DSP threshold tuning and UI verification run cleanly without hardware attached.

```bash
# Detect attached FireBeetle and flash either RF mode
./scripts/detect_board.sh
./scripts/flash.sh csi

# Launch real-time CSI DSP & web dashboard
cd csi_human_detect/dashboard
uv run python -m src.server --port /dev/ttyUSB0
```
