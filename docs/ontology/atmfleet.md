# Ontology: ATM & POS Fleet Intelligence Ontology (`atmfleet`)

> **Generated artefact** — single source of truth: `server/ontology/library/atmfleet/*.yaml`. Do not edit by hand.

- **Release ID:** `atmfleet@2-a94d1a7d`
- **Content Hash:** `a94d1a7df015972b`
- **Owner:** Head of Self-Service (Technical: ATM Fleet Engineering)
- **Agent:** `atm_fleet`
- **Concepts:** 64 · **Edges:** 7 · **Constraints:** 8 · **Competency Questions:** 12

## Core Concepts
| Concept | Kind | Status | Enum Group | Definition |
|---|---|---|---|---|
| `atmfleet:ATMDevice` | `class` | `active` | — | Physical ATM terminal composed of modules including dispenser, card reader, PIN pad, cassettes, UPS, and door sensors. |
| `atmfleet:POSTerminal` | `class` | `active` | — | Merchant POS terminal clustered by district, vendor, and carrier connectivity. |
| `atmfleet:ATMModule` | `class` | `active` | — | Replaceable or monitored hardware subsystem inside an ATMDevice. |
| `atmfleet:CashDispenser` | `class` | `active` | — | Cash note transport and dispensing mechanism. |
| `atmfleet:Cassette` | `class` | `active` | — | Denomination-specific ETB currency cassette loaded inside an ATM safe. |
| `atmfleet:CardReader` | `class` | `active` | — | Motorized or dip EMV card reader assembly monitored for faults and skimming anomalies. |
| `atmfleet:PinPad` | `class` | `active` | — | Encrypted PIN entry pad (EPP) module. |
| `atmfleet:ReceiptPrinter` | `class` | `active` | — | Thermal receipt printer and paper-stock sensor module. |
| `atmfleet:DepositModule` | `class` | `active` | — | Cash/cheque deposit acceptor module (if fitted). |
| `atmfleet:DoorSensor` | `class` | `active` | — | Fascia and cabinet door open/close contact sensor feeding tamper checks. |
| `atmfleet:Safe` | `class` | `active` | — | Physical currency vault monitored for unscheduled open/vibration events. |
| `atmfleet:UPS` | `class` | `active` | — | Uninterruptible power supply providing battery backup telemetry to separate power loss. |
| `atmfleet:NetworkInterface` | `class` | `active` | — | WAN/4G/VSAT network adapter connecting terminal to banking switch. |
| `atmfleet:Camera` | `class` | `active` | — | Security surveillance camera module health status. |
| `atmfleet:DeviceStatusEvent` | `class` | `active` | — | Sanitised inbound status or fault event reported by an ATM or POS terminal. |
| `atmfleet:DeviceState` | `class` | `active` | — | Canonical terminal operational state; telemetry gap yields Unknown, never OutOfService or PowerLoss. |
| `atmfleet:InService` | `enum_value` | `active` | `DeviceState` | Terminal accepts full normal transactions. |
| `atmfleet:InServiceLimited` | `enum_value` | `active` | `DeviceState` | Terminal operates with degraded features (e.g., receipt printer out or one cassette empty). |
| `atmfleet:OutOfService` | `enum_value` | `active` | `DeviceState` | Terminal actively refuses transactions due to confirmed fault or cash-out. |
| `atmfleet:Offline` | `enum_value` | `active` | `DeviceState` | Terminal has lost network connectivity to the monitoring/switch host. |
| `atmfleet:Maintenance` | `enum_value` | `active` | `DeviceState` | Scheduled maintenance or CIT replenishment window excluded from availability denominator per rule. |
| `atmfleet:Unknown` | `enum_value` | `active` | `DeviceState` | Telemetry gap state; never conflated with PowerLoss or OutOfService without corroborating signal. |
| `atmfleet:VendorErrorCode` | `class` | `active` | — | Raw vendor/device error code mapped via provenance table (never hard-coded). |
| `atmfleet:VendorCodeMapping` | `class` | `active` | — | Mapping entry with vendor, model, firmwareRange, vendorCode, canonicalClass, and verifiedBy. |
| `atmfleet:CanonicalFailure` | `class` | `active` | — | Closed failure taxonomy separating power loss, network down, hardware faults, and cash-out. |
| `atmfleet:FailureClass` | `class` | `active` | — | Closed canonical ATM/POS failure classification with verified individuals. |
| `atmfleet:CashDispenserFault` | `individual` | `active` | — | Jam, pick failure, or shutter fault inside CashDispenser module. |
| `atmfleet:CardReaderFault` | `individual` | `active` | — | Read/write or card capture jam in CardReader module. |
| `atmfleet:PinPadFault` | `individual` | `active` | — | EPP cryptographic or key-pad hardware fault. |
| `atmfleet:PrinterFault` | `individual` | `active` | — | Receipt printer paper jam or print head failure. |
| `atmfleet:NetworkDown` | `individual` | `active` | — | Local carrier or WAN link down confirmed by network telemetry. |
| `atmfleet:HostUnreachable` | `individual` | `active` | — | Network reachable but switch/host endpoint unresponsive. |
| `atmfleet:OutOfCash` | `individual` | `active` | — | All active dispensable cassettes depleted. |
| `atmfleet:CassetteLow` | `individual` | `active` | — | One or more cassettes crossed configured low-cash warning threshold. |
| `atmfleet:PowerLoss` | `individual` | `active` | — | Confirmed grid/UPS power outage corroborated by power telemetry. |
| `atmfleet:DoorOpenUnscheduled` | `individual` | `active` | — | Cabinet or safe door opened outside authorized maintenance window. |
| `atmfleet:SoftwareHang` | `individual` | `active` | — | Terminal application process unresponsive while OS/link remain active. |
| `atmfleet:HostDeclineSurge` | `individual` | `active` | — | Elevated ISO 8583 host declines indicating upstream switch/issuer issue rather than device fault. |
| `atmfleet:UnknownFault` | `individual` | `active` | — | Unmapped vendor code queued for SME review (never guessed). |
| `atmfleet:VendorModel` | `class` | `active` | — | Confirmed ATM/POS vendor hardware model (individuals added only after SME verification). |
| `atmfleet:FirmwareVersion` | `class` | `active` | — | Deployed terminal software/firmware build tracked for fault-rate correlation. |
| `atmfleet:RootCauseSplit` | `class` | `active` | — | Evidence-backed split separating power, network, device hardware, host, and decline-surge causes. |
| `atmfleet:AvailabilityMeasure` | `class` | `active` | — | In-service time divided by ScheduledServiceTime excluding maintenance per rule. |
| `atmfleet:ScheduledServiceTime` | `class` | `active` | — | Configured operating window for terminal availability calculations. |
| `atmfleet:ServiceTicket` | `class` | `active` | — | Field-maintenance or hardware repair ticket linked to an ATMDevice. |
| `atmfleet:DispatchProposal` | `class` | `active` | — | Batched field-service ticket proposal requiring dispatcher human gate before external notification. |
| `atmfleet:FieldEngineer` | `class` | `active` | — | Authorized field technician assigned by dispatcher region. |
| `atmfleet:SparePart` | `class` | `active` | — | Inventory spare part referenced during dispatch batching. |
| `atmfleet:CashLevel` | `class` | `active` | — | Remaining cassette cash balance with ISO 4217 currency (ETB) and note denomination. |
| `atmfleet:FailureRisk` | `class` | `active` | — | Predicted probability and horizon of impending ATMModule failure. |
| `atmfleet:TamperIndicator` | `class` | `active` | — | Restricted recommend-only physical/logical tamper signal (never auto-locks device). |
| `atmfleet:Site` | `class` | `active` | — | Physical location (branch, off-site kiosk, mobile) hosting ATM terminals. |
| `atmfleet:Branch` | `class` | `active` | — | Bank branch supervising on-site and nearby off-site ATM/POS devices. |
| `atmfleet:FleetCluster` | `class` | `active` | — | Regional or site cluster of ATM/POS devices sharing power or carrier dependencies. |
| `atmfleet:mapsToTaxonomy` | `object_property` | `active` | — | Provenance-backed lookup from vendor code to canonical taxonomy. |
| `atmfleet:triggersProposal` | `object_property` | `active` | — | Proposes batched engineer or CIT replenishment dispatch. |
| `atmfleet:hasModule` | `object_property` | `active` | — | Composition link from ATMDevice to hardware module. |
| `atmfleet:locatedAt` | `object_property` | `active` | — | Physical installation site for terminal. |
| `atmfleet:mappedToFailureClass` | `object_property` | `active` | — | Maps inbound event to closed FailureClass via VendorCodeMapping. |
| `atmfleet:coversTicket` | `object_property` | `active` | — | DispatchProposal batches one or more ServiceTickets within a travel radius. |
| `atmfleet:observedOnDevice` | `object_property` | `active` | — | Restricted tamper signal observed on terminal. |
| `atmfleet:availabilityPct` | `data_property` | `active` | — | In-service percentage over scheduled service time excluding maintenance rules. |
| `atmfleet:cashAmount` | `data_property` | `active` | — | Remaining cash amount carrying currency and note denomination. |
| `atmfleet:unmappedCodeRate` | `data_property` | `active` | — | Share of inbound vendor error events with no verified mapping (target <= 2%). |

## Constraints
| ID | Concept | Kind | Severity | Description |
|---|---|---|---|---|
| `ATM-C01` | `DeviceState` | `enum` | **block** | DeviceState must belong to closed enum InService|InServiceLimited|OutOfService|Offline|Maintenance|Unknown. |
| `ATM-C02` | `DeviceState` | `dependency` | **block** | A telemetry gap must yield DeviceState = Unknown, never OutOfService or PowerLoss without power signal. |
| `ATM-C03` | `VendorCodeMapping` | `requires_evidence` | **block** | Every mapped vendor code requires vendor, model, firmwareRange, canonicalClass, and verifiedBy provenance. |
| `ATM-C04` | `ATMDevice` | `negative` | **block** | P-ATM-01 forbids agents from sending cash, configuration, or security-setting commands remotely. |
| `ATM-C05` | `TamperIndicator` | `dependency` | **block** | TamperIndicator handling is restricted and recommend-only; never an automatic device lock or block (P-SEC-01). |
| `ATM-C06` | `RootCauseSplit` | `requires_evidence` | **block** | RootCauseSplit requires evidence of the deciding signal (power telemetry, link state, error sequence, or host response). |
| `ATM-C07` | `CashLevel` | `unit` | **block** | Cash amounts must declare ISO 4217 currency (ETB default) and denomination. |
| `ATM-C08` | `DispatchProposal` | `dependency` | **block** | DispatchProposal requires dispatcher human approval before any external notification to field teams. |

## Standards Anchors (Verification Status)
| Concept | Standard | Ref ID | Match Type | Verification | Verified By |
|---|---|---|---|---|---|
| `HostDeclineSurge` | ISO8583 | `ISO-8583-DE39` | `relatedMatch` | **proposed** | — |
| `TamperIndicator` | PCI-DSS | `PCI-PIN-Tamper` | `relatedMatch` | **proposed** | — |
| `CashLevel` | ISO4217 | `ETB` | `exactMatch` | **proposed** | — |
| `ATMDevice` | NDC-XFS | `Terminal-Mgmt-Neutral` | `relatedMatch` | **proposed** | — |

## Crosswalks
| ID | Source | Target | Relation | Status |
|---|---|---|---|---|
| `CW-ATM-LIQ-CASH` | `atmfleet.cash_level_etb` | `liquidity.atm_cash_etb` | `closeMatch` | **proposed** |
| `CW-ATM-BRANCH-CLUSTER` | `atmfleet.branch_location_id` | `orch.branch_cluster_signal` | `relatedMatch` | **proposed** |
