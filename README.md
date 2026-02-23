<div align="center">
  <h1>🎵 Harmonica Tuner</h1>
  <p>A highly accurate, real-time pitch detection app for the 10-hole Diatonic Harmonica (Key of C).</p>
  
  <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native" />
  <img src="https://img.shields.io/badge/Expo-1B1F23?style=for-the-badge&logo=expo&logoColor=white" alt="Expo" />
  <img src="https://img.shields.io/badge/Android-3DDC84?style=for-the-badge&logo=android&logoColor=white" alt="Android" />
  <img src="https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge" alt="License" />
</div>

<br />

## ✨ Key Features

- **🎙️ Real-Time Pitch Detection:** Captures raw audio input and analyzes frequencies in milliseconds.
- **🎯 Smart Note Mapping:** Automatically identifies the hole number and action (**Blow ↑** or **Draw ↓**).
- **🎛️ Precision Tuning Needle:** Calculates exact pitch deviation in **Cents** to indicate sharp/flat notes.
- **⚡ High Performance:** Bridges Android's native `AudioRecord` with the JavaScript thread for zero-latency feedback.
- **🌙 Minimalist UI:** Distraction-free, dark-themed design perfect for practice sessions.

## 🛠️ Built With

- **[React Native (Expo)](https://expo.dev/)** - Frontend framework (Bare Workflow via Prebuild).
- **[react-native-live-audio-stream](https://github.com/imxiqi/react-native-live-audio-stream)** - Native PCM audio buffering.
- **[pitchfinder](https://github.com/peterkhayes/pitchfinder)** - DSP and YIN algorithm implementation.
- **[buffer](https://nodejs.org/api/buffer.html)** - Binary data handling.

## 🧠 How It Works (The Math)

The app utilizes the **YIN algorithm** to estimate the fundamental frequency ($f_{measured}$) of the incoming audio wave. 

To determine how accurate the player's embouchure is, we calculate the deviation from the perfect mathematical target frequency ($f_{target}$) using the standard musical cents formula:

$$Cents = 1200 \times \log_2\left(\frac{f_{measured}}{f_{target}}\right)$$

This value dynamically drives the tuning needle UI, helping players build muscle memory for clean single notes and precise note-bending.

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) and [Expo CLI](https://docs.expo.dev/get-started/installation/) installed.

### Installation

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/Emirucgun/harmonica-tuner.git](https://github.com/Emirucgun/harmonica-tuner.git)
   cd harmonica-tuner
