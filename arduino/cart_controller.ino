#include <Servo.h>

Servo servoX;
Servo servoY;

const int CENTER = 90;

void setup() {
  Serial.begin(57600);
  servoX.attach(9);
  servoY.attach(10);
  servoX.write(CENTER);
  servoY.write(CENTER);
}

void loop() {
  if (Serial.available() >= 2) {
    int x = Serial.read();
    int y = Serial.read();
    servoX.write(constrain(x, 0, 180));
    servoY.write(constrain(y, 0, 180));
  }
}
