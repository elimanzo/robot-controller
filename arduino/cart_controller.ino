#include <Servo.h>

Servo servoX; // pin 9 — controls left/right axis
Servo servoY; // pin 10 — controls forward/back axis

const int CENTER = 90;
const int BAUD = 57600;

void setup() {
  Serial.begin(BAUD);
  servoX.attach(9);
  servoY.attach(10);
  servoX.write(CENTER);
  servoY.write(CENTER);
}

// Parses "X:090,Y:090\n" and writes servo values directly.
// Returns false if the packet is malformed.
bool parseAndDrive(String line) {
  line.trim();

  int xIdx = line.indexOf("X:");
  int commaIdx = line.indexOf(",");
  int yIdx = line.indexOf("Y:");

  if (xIdx == -1 || commaIdx == -1 || yIdx == -1) return false;

  int x = line.substring(xIdx + 2, commaIdx).toInt();
  int y = line.substring(yIdx + 2).toInt();

  x = constrain(x, 0, 180);
  y = constrain(y, 0, 180);

  servoX.write(x);
  servoY.write(y);
  return true;
}

void loop() {
  if (Serial.available() > 0) {
    String line = Serial.readStringUntil('\n');
    parseAndDrive(line);
  }
}
