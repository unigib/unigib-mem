# Gibraltar Cores: 16-Bit Address & 8-Bit Data Bus Simulator

An interactive, high-fidelity hardware circuit simulation environment engineered for undergraduate Computer Science students. This sandbox visualizes physical voltage propagation across multi-lane data trunks and provides an integrated look into control unit signalling.

## 🛠️ System Features

* **16-Bit Address Trunk Execution:** Translates raw hexadecimal pointers into real-time physical trace voltage maps (Pins A₁₅–A₀).
* **8-Bit Bidirectional Data Bus:** Illustrates directional data read/write bus states with animated vector arrow indicators (Pins D₇–D₀).
* **Hardware Control Sub-Bus Logic:** Real-time tracking monitors for R/W (Read/Write), M/IO (Memory/IO peripheral selection), and ALE (Address Latch Enable) pulse wires.
* **Interactive 64KB Core Silicon Matrix Modal:** Click on the RAM subsystem block to generate a full hardware dump of the memory space with jump-to-hex search indexing.

## 📂 Project Repository Tree

```text
├── index.html        # App interface structure and control dashboard nodes
├── style.css         # Visual styles, color themes, and responsive design
└── app.js            # Hardware state tracking engine and canvas layout controller
```

## 🚀 Quick Setup Instructions

1. Clone or download this project folder directory to your storage device.
2. Ensure all three core files (`index.html`, `style.css`, and `app.js`) reside inside the same folder context.
3. Open `index.html` directly inside any standard modern web browser—**no local servers, compilation steps, or external framework installs are required.**

## 📖 Recommended Laboratory Experiments

### Exercise 1: Address Decoding Verification
* **Action:** Enter Address `0A12` in the input panel and click **RAM Read**.
* **Observation:** Examine the red address traces. Pointers resolve to binary `0000 1010 0001 0010`. Students will observe exactly three address copper traces switch on (high voltage), demonstrating physical binary lines mapping in real time.

### Exercise 2: Simulating Peripheral Redirection
* **Action:** Toggle the System Mode Select dropdown to **I/O Peripherals Access (M/IO = 0)**.
* **Observation:** Notice the M/IO line drops to 0 (purple trace). The RAM box morphs into an active external device communications module. Attempting to open the RAM inspector map will block the user, illustrating hardware address decoupling.
