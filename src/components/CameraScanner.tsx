import { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import styles from '../App.module.css';

export default function CameraScanner() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraAccess, setHasCameraAccess] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [currentFace, setCurrentFace] = useState<string>('Front (Green)');

  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' } // Prefer back camera on mobile
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setHasCameraAccess(true);
        }
      } catch (err) {
        console.error('Error accessing camera:', err);
        setError('Unable to access camera. Please ensure permissions are granted.');
      }
    }

    startCamera();

    return () => {
      // Cleanup: stop all tracks when component unmounts
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCapture = () => {
    // In a full implementation, this would grab a frame from the video,
    // analyze the 9 squares, and store the colors.
    console.log('Captured face:', currentFace);
    // Cycle to next face
    const faces = ['Front (Green)', 'Right (Red)', 'Back (Blue)', 'Left (Orange)', 'Top (White)', 'Bottom (Yellow)'];
    const nextIdx = (faces.indexOf(currentFace) + 1) % faces.length;
    setCurrentFace(faces[nextIdx]);
  };

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      {error ? (
        <div style={{ color: '#ef4444', textAlign: 'center', padding: '2rem' }}>
          {error}
        </div>
      ) : (
        <div style={{ position: 'relative', width: '100%', maxWidth: '400px', aspectRatio: '1/1', background: '#000', borderRadius: '1rem', overflow: 'hidden' }}>
          <video 
            ref={videoRef}
            autoPlay 
            playsInline 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          
          {/* Scanning Grid Overlay */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '80%',
            height: '80%',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gridTemplateRows: 'repeat(3, 1fr)',
            gap: '4px'
          }}>
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} style={{ border: '2px solid rgba(255, 255, 255, 0.5)', borderRadius: '4px' }} />
            ))}
          </div>

          <div style={{
            position: 'absolute',
            top: '1rem',
            left: '0',
            width: '100%',
            textAlign: 'center',
            background: 'rgba(0,0,0,0.5)',
            padding: '0.5rem 0',
            color: '#fff',
            fontWeight: 'bold'
          }}>
            Scan {currentFace} face
          </div>
        </div>
      )}

      <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
        <button className={styles.actionButton} onClick={handleCapture} disabled={!hasCameraAccess}>
          <Camera size={20} />
          Capture Face
        </button>
      </div>
    </div>
  );
}
