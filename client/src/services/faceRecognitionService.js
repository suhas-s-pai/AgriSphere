import * as faceapi from '@vladmandic/face-api';

let modelsLoaded = false;
let modelsLoadingPromise = null;

export const FACE_MODEL_URL = '/models';

/**
 * Load TinyFaceDetector, 68-Point Landmark, and ResNet-34 Face Recognition models from /models.
 */
export async function loadFaceModels() {
  if (modelsLoaded) return true;
  if (modelsLoadingPromise) return modelsLoadingPromise;

  modelsLoadingPromise = (async () => {
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(FACE_MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(FACE_MODEL_URL),
      faceapi.nets.faceRecognitionNet.loadFromUri(FACE_MODEL_URL),
    ]);
    modelsLoaded = true;
    return true;
  })();

  try {
    return await modelsLoadingPromise;
  } catch (err) {
    modelsLoadingPromise = null;
    throw err;
  }
}

/**
 * Compute normalized horizontal head yaw ratio from 68-point facial landmarks.
 * Center facing camera is ~0.50.
 * In raw unmirrored video coordinates:
 * - Turning user's head to their LEFT moves nose tip toward the RIGHT of raw frame -> ratio increases (> 0.57).
 * - Turning user's head to their RIGHT moves nose tip toward the LEFT of raw frame -> ratio decreases (< 0.43).
 */
export function computeHeadYawRatio(landmarks) {
  const positions = landmarks?.positions;
  if (!positions || positions.length < 46) return 0.5;

  const leftEyeOuter = positions[36];
  const rightEyeOuter = positions[45];
  const noseTip = positions[30];

  const eyeSpan = rightEyeOuter.x - leftEyeOuter.x;
  if (!Number.isFinite(eyeSpan) || Math.abs(eyeSpan) < 8) {
    return 0.5;
  }

  const ratio = (noseTip.x - leftEyeOuter.x) / eyeSpan;
  return Number(ratio.toFixed(4));
}

/**
 * Analyze a single HTMLVideoElement frame.
 * Enforces single-face detection and extracts 128-d descriptor + yaw + quality score.
 */
export async function analyzeVideoFrame(videoElement) {
  if (!videoElement || videoElement.readyState < 2) {
    return { status: 'video_not_ready', faceCount: 0 };
  }

  await loadFaceModels();

  const detections = await faceapi
    .detectAllFaces(
      videoElement,
      new faceapi.TinyFaceDetectorOptions({
        inputSize: 320,
        scoreThreshold: 0.5,
      })
    )
    .withFaceLandmarks()
    .withFaceDescriptors();

  if (!detections || detections.length === 0) {
    return {
      status: 'no_face',
      faceCount: 0,
      message: 'No face detected. Position your face inside the frame.',
    };
  }

  if (detections.length > 1) {
    return {
      status: 'multiple_faces',
      faceCount: detections.length,
      message: 'Multiple faces detected. Only one person should be in the camera frame.',
    };
  }

  const det = detections[0];
  const box = det.detection.box;
  const score = Number(det.detection.score.toFixed(3));
  const yawRatio = computeHeadYawRatio(det.landmarks);

  // Basic face size quality check relative to video dimensions
  const vw = videoElement.videoWidth || 640;
  const widthRatio = box.width / vw;
  if (widthRatio < 0.14) {
    return {
      status: 'too_far',
      faceCount: 1,
      score,
      yawRatio,
      message: 'Move slightly closer to the camera so your face fills the frame.',
    };
  }

  return {
    status: 'ok',
    faceCount: 1,
    score,
    yawRatio,
    box: {
      x: Math.round(box.x),
      y: Math.round(box.y),
      width: Math.round(box.width),
      height: Math.round(box.height),
    },
    descriptor: Array.from(det.descriptor),
  };
}
