---
title: "Sub-GHz LoRa Wireless Sensor Node (Final Project)"
subtitle: "End-to-end low-power 915 MHz wireless telemetry node combining RP2350A embedded control, solar Li-ion power management, and multi-modal environmental sensing."
summary: "Standalone embedded & RF engineering write-up for a solar-assisted 915 MHz LoRa/ISM wireless sensor node featuring RP2350A control, BQ24210/TPS62900 power architecture, and low-power sleep budgeting."
domain: "Embedded & PCB"
status: "Complete"
featured: true
order: 5
year: "2025–2026"
stack:
  - RP2350A (Cortex-M33)
  - 915 MHz Sub-GHz / LoRa
  - KiCad PCB
  - BQ24210 / TPS62900
  - BME280 / SHT4x / VEML7700
tags:
  - lora
  - sub-ghz-rf
  - low-power
  - sensor-node
  - power-management
sourceNote: "Standalone original engineering write-up; hardware schematics and field-test plots maintained privately."
consultingRelevance: "Reflects real-world low-power IoT/RF hardware architecture: solar energy harvesting, buck-boost rail selection, sub-GHz link budgets, and BOM cost optimization."
---

## Project Scope & Design Constraints

Designed as a capstone embedded & wireless systems project, this standalone **915 MHz sub-GHz / LoRa wireless sensor node** targets autonomous multi-day field telemetry under tight BOM cost, physical footprint, and solar energy-harvesting constraints.

> **Standalone Write-Up Note:** This page documents my original hardware architecture, power-delivery engineering, and RF/firmware design decisions independently of course template repositories.

## Hardware Architecture

The node partitions cleanly into four tightly coupled subsystems:

| Subsystem | Selected Components | Engineering Role |
| :--- | :--- | :--- |
| **Compute & Control** | Raspberry Pi **RP2350A** (Dual Cortex-M33, 150 MHz) | Low-power sensor acquisition, SPI/I2C bus arbitration, packet framing, and sleep scheduling |
| **Sub-GHz RF Link** | 915 MHz ISM / LoRa Transceiver Front-End | Long-range, low-duty-cycle telemetry in the US 902–928 MHz ISM band |
| **Solar Power & Regulation** | **TI BQ24210** Solar Li-Ion Charger + **TI TPS62900** Buck-Boost + 400 mAh Li-Ion | MPPT-friendly solar charging and high-efficiency regulated 3.3 V rail across the full Li-Ion discharge curve |
| **Environmental Sensing** | **Bosch BME280**, **Sensirion SHT40 / SHT45**, **Vishay VEML7700** | Precision temperature, relative humidity, barometric pressure, and ambient lux telemetry |

## Power & RF Link Budget Considerations

### 1. Duty-Cycled Energy Budget
For an autonomous solar-recharged node, average current draw is dominated by quiescent sleep current rather than brief RF transmit bursts:

$$
I_{\text{avg}} = \frac{I_{\text{tx}}\,t_{\text{tx}} + I_{\text{sense}}\,t_{\text{sense}} + I_{\text{sleep}}\,t_{\text{sleep}}}{T_{\text{cycle}}}
$$

Pairing the **TPS62900** high-efficiency converter with aggressive peripheral gating and deep sleep between telemetry intervals keeps the daily energy deficit well within the 400 mAh cell reserve and overcast solar recharge margin.

### 2. Sub-GHz Link Margin
Operating in the **915 MHz ISM band** provides substantially lower free-space path loss and stronger foliage/wall penetration than 2.4 GHz links:

$$
\mathrm{FSPL}_{\text{dB}} = 20\log_{10}(d) + 20\log_{10}(f) - 147.55
$$

At 915 MHz, careful ground-plane return continuity, 50 $\Omega$ feedline geometry, and antenna clearance are essential to preserve receiver sensitivity and minimize TX current waste from impedance mismatch.

## Next Iterations
Ongoing follow-on revisions in the SymplecticLabs sensor-node track expand this baseline with automated KiCad ERC/DRC verification scripts, site-specific solar irradiance modeling (`Solar-Audit`), and parametric FreeCAD weatherproof enclosures.
