import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Button, Platform } from 'react-native';
import { useEffect, useState } from 'react';
import { Audio } from 'expo-av';
import LiveAudioStream from 'react-native-live-audio-stream';
import Pitchfinder from 'pitchfinder';
import { Buffer } from 'buffer';

// --- HARMONICA FREQUENCY DICTIONARY ---
// Blow = ↑ , Draw = ↓
const HARMONICA_NOTES = [
  { min: 250, max: 275, target: 261.6, hole: "1", action: "↑", note: "C4" },
  { min: 280, max: 310, target: 293.7, hole: "1", action: "↓", note: "D4" },
  { min: 315, max: 345, target: 329.6, hole: "2", action: "↑", note: "E4" },
  { min: 375, max: 410, target: 392.0, hole: "2↓ / 3↑", action: " ", note: "G4" },
  { min: 475, max: 510, target: 493.9, hole: "3", action: "↓", note: "B4" },
  { min: 511, max: 550, target: 523.3, hole: "4", action: "↑", note: "C5" },
  { min: 560, max: 610, target: 587.3, hole: "4", action: "↓", note: "D5" },
  { min: 630, max: 675, target: 659.3, hole: "5", action: "↑", note: "E5" },
  { min: 680, max: 720, target: 698.5, hole: "5", action: "↓", note: "F5" },
  { min: 760, max: 810, target: 784.0, hole: "6", action: "↑", note: "G5" },
  { min: 850, max: 910, target: 880.0, hole: "6", action: "↓", note: "A5" },
  { min: 950, max: 1010, target: 987.8, hole: "7", action: "↓", note: "B5" },
  { min: 1020, max: 1080, target: 1046.5, hole: "7", action: "↑", note: "C6" },
  { min: 1140, max: 1210, target: 1174.7, hole: "8", action: "↓", note: "D6" },
  { min: 1280, max: 1360, target: 1318.5, hole: "8", action: "↑", note: "E6" },
  { min: 1365, max: 1440, target: 1396.9, hole: "9", action: "↓", note: "F6" },
  { min: 1520, max: 1620, target: 1568.0, hole: "9", action: "↑", note: "G6" },
  { min: 1700, max: 1830, target: 1760.0, hole: "10", action: "↓", note: "A6" },
  { min: 2000, max: 2200, target: 2093.0, hole: "10", action: "↑", note: "C7" },
];

export default function App() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [frequency, setFrequency] = useState(0);
  const [activeNote, setActiveNote] = useState(null);
  const [cents, setCents] = useState(0);

  const [permissionResponse, requestPermission] = Audio.usePermissions();

  const options = {
    sampleRate: 44100,
    channels: 1,
    bitsPerSample: 16,
    audioSource: 1,
    bufferSize: 2048
  };

  const detectPitch = Pitchfinder.YIN({ sampleRate: 44100 });

  useEffect(() => {
    LiveAudioStream.on('data', (data) => {
      const chunk = Buffer.from(data, 'base64');
      const float32Array = new Float32Array(chunk.length / 2);

      for (let i = 0; i < chunk.length / 2; i++) {
        const int16 = chunk.readInt16LE(i * 2);
        float32Array[i] = int16 / 32768.0;
      }

      const pitch = detectPitch(float32Array);

      if (pitch) {
        const currentHz = Math.round(pitch);
        setFrequency(currentHz);

        const foundNote = HARMONICA_NOTES.find(
          (n) => currentHz >= n.min && currentHz <= n.max
        );

        if (foundNote) {
          setActiveNote(foundNote);
          const exactPitch = pitch;
          const centsDeviation = Math.round(1200 * Math.log2(exactPitch / foundNote.target));
          const cappedCents = Math.max(-50, Math.min(50, centsDeviation));
          setCents(cappedCents);
        } else {
          setActiveNote(null);
          setCents(0);
        }
      }
    });

    return () => {
      LiveAudioStream.stop();
    };
  }, []);

  const toggleMicrophone = async () => {
    if (!permissionResponse || permissionResponse.status !== 'granted') {
      const response = await requestPermission();
      if (response.status !== 'granted') {
        alert('Microphone permission is required!');
        return;
      }
    }

    if (!isStreaming) {
      LiveAudioStream.init(options);
      LiveAudioStream.start();
      setIsStreaming(true);
    } else {
      LiveAudioStream.stop();
      setIsStreaming(false);
      setFrequency(0);
      setActiveNote(null);
      setCents(0);
    }
  };

  const isPerfect = Math.abs(cents) <= 10;
  const activeColor = isPerfect ? '#4ade80' : '#fb923c';

  return (
    <View style={styles.container}>

      <Text style={styles.title}>Harmonica Tuner 🎵</Text>

      <View style={[styles.tunerBox, activeNote ? { borderColor: activeColor, backgroundColor: isPerfect ? '#1a3a2a' : '#3a2a1a' } : null]}>
        {activeNote ? (
          <>
            <View style={styles.noteContainer}>
              <Text style={styles.holeText}>{activeNote.hole}</Text>
              <Text style={[styles.actionText, { color: activeColor }]}>{activeNote.action}</Text>
            </View>
            <Text style={styles.noteText}>{activeNote.note}</Text>
          </>
        ) : (
          <Text style={styles.waitingText}>
            {isStreaming ? "Play a note..." : "Stopped"}
          </Text>
        )}
      </View>

      <View style={styles.meterContainer}>
        <View style={styles.meterLine}>
          <View style={styles.meterCenter} />
          <View style={[
            styles.needle,
            {
              left: `${cents + 50}%`,
              backgroundColor: activeNote ? activeColor : '#666'
            }
          ]} />
        </View>

        <View style={styles.meterLabels}>
          <Text style={styles.meterLabelText}>Flat</Text>
          <Text style={[styles.meterLabelText, { color: activeNote ? activeColor : '#666', fontWeight: 'bold' }]}>
            {activeNote ? (cents > 0 ? `+${cents}` : cents) : "0"}
          </Text>
          <Text style={styles.meterLabelText}>Sharp</Text>
        </View>
      </View>

      <Text style={styles.hzText}>
        {frequency > 0 ? `${frequency} Hz (Target: ${activeNote ? activeNote.target : '--'})` : "-- Hz"}
      </Text>

      <Button
        title={isStreaming ? "Stop" : "Start Listening"}
        onPress={toggleMicrophone}
        color={isStreaming ? "#ef4444" : "#22c55e"}
      />

      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 30,
  },
  tunerBox: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    borderWidth: 5,
    borderColor: '#444',
  },
  noteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  holeText: {
    fontSize: 70,
    fontWeight: '900',
    color: '#ffffff',
    marginRight: 10,
  },
  actionText: {
    fontSize: 50,
    fontWeight: 'bold',
    marginTop: -5,
  },
  noteText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#aaaaaa',
    marginTop: 5,
  },
  waitingText: {
    fontSize: 22,
    color: '#666',
  },
  meterContainer: {
    width: '90%',
    marginBottom: 20,
  },
  meterLine: {
    height: 6,
    backgroundColor: '#333',
    borderRadius: 3,
    position: 'relative',
    justifyContent: 'center',
  },
  meterCenter: {
    position: 'absolute',
    left: '50%',
    width: 2,
    height: 20,
    backgroundColor: '#666',
    marginLeft: -1,
  },
  needle: {
    position: 'absolute',
    width: 14,
    height: 24,
    borderRadius: 7,
    marginLeft: -7,
  },
  meterLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  meterLabelText: {
    color: '#aaa',
    fontSize: 14,
  },
  hzText: {
    color: '#888',
    fontSize: 16,
    marginBottom: 30,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  }
});