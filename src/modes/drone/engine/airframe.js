// Drag of the airframe without rotors, and the thrust lost on the arms (download).
// Checked against NASA wind tunnel runs of four quadcopters (Russell et al., AHS Forum 72, 2016).

const BODY_DRAG = 1.0; // box with rounded edges and cables
const ARM_DRAG = 1.3; // sharp rectangular bar across the flow
const TUBE_DRAG = 1.1;
const MOTOR_DRAG = 0.9;
const LEG_AND_CABLE_SHARE = 0.15;
const DOWNLOAD_FACTOR = 0.6;

// All sizes in metres. Returns drag areas (Cd * A) seen from the front and from above.
export function dragAreas({ frame, layout, motorDiameter, motorHeight, payloadDragArea }) {
  if (frame.dragArea) {
    return { front: frame.dragArea + payloadDragArea, top: frame.dragArea * 2.2 + payloadDragArea };
  }
  const isTube = frame.armProfile === 'tube';
  const armFactor = isTube ? TUBE_DRAG : ARM_DRAG;
  const armHeight = isTube ? frame.armWidth : frame.armThickness;
  // Arms are seen at 45 degrees on average and the rear pair sits in the wake
  const armSpan = frame.armLength * layout.armCount * 0.7 * 0.8;
  const body = BODY_DRAG * frame.bodyWidth * frame.bodyHeight;
  const arms = armFactor * armSpan * armHeight;
  const motors = MOTOR_DRAG * layout.rotors.length * motorDiameter * motorHeight * 0.85;
  const front = (body + arms + motors) * (1 + LEG_AND_CABLE_SHARE) + payloadDragArea;

  const bodyTop = BODY_DRAG * frame.bodyWidth * frame.bodyLength;
  const armTop = armFactor * frame.armLength * layout.armCount * frame.armWidth;
  const motorTop = MOTOR_DRAG * layout.rotors.length * (Math.PI / 4) * motorDiameter ** 2;
  const top = (bodyTop + armTop + motorTop) * (1 + LEG_AND_CABLE_SHARE) + payloadDragArea;
  return { front, top };
}

export function dragAreaAtTilt(areas, tilt) {
  return areas.front * Math.abs(Math.cos(tilt)) + areas.top * Math.abs(Math.sin(tilt));
}

// Fraction of the rotor thrust lost on the arm below it. NASA measured 5 % (thin arms) to 15 % (thick).
export function downloadFraction({ frame, propellerRadius, motorDiameter }) {
  const covered = Math.min(frame.armLength, propellerRadius) * frame.armWidth;
  const motor = (Math.PI / 8) * motorDiameter ** 2;
  const share = (covered + motor) / (Math.PI * propellerRadius ** 2);
  return Math.min(Math.max(DOWNLOAD_FACTOR * share, 0.02), 0.15);
}
