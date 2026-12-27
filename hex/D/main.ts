function music1 () {
    if (uartData == "X3") {
        for (let angle1 = 0; angle1 <= 180; angle1++) {
            angle2 = angle2 - angle1
            if (angle2 < 60) {
                angle2 = 60
            }
            SuperBit.Servo2(SuperBit.enServo.S1, angle2)
        }
    } else if (uartData == "X4") {
        for (let angle12 = 0; angle12 <= 180; angle12++) {
            angle2 = angle2 + angle12
            if (angle2 > 240) {
                angle2 = 240
            }
            SuperBit.Servo2(SuperBit.enServo.S1, angle2)
        }
    }
}
function bluecontrol () {
    if (uartData == "A") {
        SuperBit.MotorRun(SuperBit.enMotors.M1, 255)
        SuperBit.MotorRun(SuperBit.enMotors.M3, 255)
    } else if (uartData == "B") {
        SuperBit.MotorRun(SuperBit.enMotors.M1, -255)
        SuperBit.MotorRun(SuperBit.enMotors.M3, -255)
    } else if (uartData == "C") {
        SuperBit.MotorRun(SuperBit.enMotors.M1, -255)
        SuperBit.MotorRun(SuperBit.enMotors.M3, 255)
    } else if (uartData == "D") {
        SuperBit.MotorRun(SuperBit.enMotors.M1, 255)
        SuperBit.MotorRun(SuperBit.enMotors.M3, -255)
    } else if (uartData == "0") {
        SuperBit.MotorRun(SuperBit.enMotors.M1, 0)
        SuperBit.MotorRun(SuperBit.enMotors.M3, 0)
    }
}
function BreathLED () {
    SuperBit.RGB_Program().clear()
    for (let k = 0; k <= 255; k++) {
        SuperBit.RGB_Program().setBrightness(k)
        SuperBit.RGB_Program().showColor(neopixel.colors(NeoPixelColors.Red))
        SuperBit.RGB_Program().show()
    }
    for (let l = 0; l <= 255; l++) {
        SuperBit.RGB_Program().setBrightness(255 - l)
        SuperBit.RGB_Program().showColor(neopixel.colors(NeoPixelColors.Red))
        SuperBit.RGB_Program().show()
    }
}
bluetooth.onBluetoothConnected(function () {
    basic.showIcon(IconNames.Happy)
    connected = 1
    while (connected == 1) {
        uartData = bluetooth.uartReadUntil(serial.delimiters(Delimiters.Hash))
        bluecontrol()
        servoControl()
        SevenColorLED()
        music2()
        extraIcons()
        ModeSelect()
        SevenWaterLED()
    }
})
bluetooth.onBluetoothDisconnected(function () {
    basic.showIcon(IconNames.Sad)
    connected = 0
})
function ModeSelect () {
    if (uartData == "S") {
        basic.showIcon(IconNames.House)
        g_mode = 1
    } else if (uartData == "T") {
        basic.showIcon(IconNames.Angry)
        g_mode = 2
    } else if (uartData == "U") {
        basic.showIcon(IconNames.EigthNote)
        g_mode = 3
    } else if (uartData == "V") {
        basic.showLeds(`
            . # . # .
            # # # # #
            # # # # #
            . # # # .
            . . # . .
            `)
        SuperBit.MotorRun(SuperBit.enMotors.M1, 0)
        SuperBit.MotorRun(SuperBit.enMotors.M3, 0)
        g_mode = 0
    }
}
function HorseLED () {
    SuperBit.RGB_Program().setBrightness(255)
    SuperBit.RGB_Program().setPixelColor(0, neopixel.colors(NeoPixelColors.Red))
    SuperBit.RGB_Program().setPixelColor(1, neopixel.colors(NeoPixelColors.Green))
    SuperBit.RGB_Program().setPixelColor(2, neopixel.colors(NeoPixelColors.Blue))
    SuperBit.RGB_Program().setPixelColor(3, neopixel.colors(NeoPixelColors.Violet))
    SuperBit.RGB_Program().show()
    basic.pause(100)
    SuperBit.RGB_Program().clear()
    SuperBit.RGB_Program().setPixelColor(0, neopixel.colors(NeoPixelColors.Green))
    SuperBit.RGB_Program().setPixelColor(1, neopixel.colors(NeoPixelColors.Blue))
    SuperBit.RGB_Program().setPixelColor(2, neopixel.colors(NeoPixelColors.Violet))
    SuperBit.RGB_Program().setPixelColor(3, neopixel.colors(NeoPixelColors.Red))
    SuperBit.RGB_Program().show()
    basic.pause(100)
    SuperBit.RGB_Program().clear()
    SuperBit.RGB_Program().setPixelColor(0, neopixel.colors(NeoPixelColors.Blue))
    SuperBit.RGB_Program().setPixelColor(1, neopixel.colors(NeoPixelColors.Violet))
    SuperBit.RGB_Program().setPixelColor(2, neopixel.colors(NeoPixelColors.Red))
    SuperBit.RGB_Program().setPixelColor(3, neopixel.colors(NeoPixelColors.Green))
    SuperBit.RGB_Program().show()
    basic.pause(100)
    SuperBit.RGB_Program().clear()
    SuperBit.RGB_Program().setPixelColor(0, neopixel.colors(NeoPixelColors.Violet))
    SuperBit.RGB_Program().setPixelColor(1, neopixel.colors(NeoPixelColors.Red))
    SuperBit.RGB_Program().setPixelColor(2, neopixel.colors(NeoPixelColors.Green))
    SuperBit.RGB_Program().setPixelColor(3, neopixel.colors(NeoPixelColors.Blue))
    SuperBit.RGB_Program().show()
    basic.pause(100)
    SuperBit.RGB_Program().clear()
    SuperBit.RGB_Program().show()
}
function WaterLED () {
    SuperBit.RGB_Program().setBrightness(255)
    SuperBit.RGB_Program().setPixelColor(0, neopixel.colors(NeoPixelColors.Violet))
    SuperBit.RGB_Program().show()
    basic.pause(100)
    SuperBit.RGB_Program().clear()
    SuperBit.RGB_Program().setPixelColor(1, neopixel.colors(NeoPixelColors.Violet))
    SuperBit.RGB_Program().show()
    basic.pause(100)
    SuperBit.RGB_Program().clear()
    SuperBit.RGB_Program().setPixelColor(2, neopixel.colors(NeoPixelColors.Violet))
    SuperBit.RGB_Program().show()
    basic.pause(100)
    SuperBit.RGB_Program().clear()
    SuperBit.RGB_Program().setPixelColor(3, neopixel.colors(NeoPixelColors.Violet))
    SuperBit.RGB_Program().show()
    basic.pause(100)
    SuperBit.RGB_Program().clear()
    SuperBit.RGB_Program().show()
}
function SevenColorLED () {
    if (uartData == "G") {
        SuperBit.RGB_Program().showColor(neopixel.colors(NeoPixelColors.Red))
        SuperBit.RGB_Program().show()
    } else if (uartData == "H") {
        SuperBit.RGB_Program().showColor(neopixel.colors(NeoPixelColors.Green))
        SuperBit.RGB_Program().show()
    } else if (uartData == "I") {
        SuperBit.RGB_Program().showColor(neopixel.colors(NeoPixelColors.Blue))
        SuperBit.RGB_Program().show()
    } else if (uartData == "J") {
        SuperBit.RGB_Program().showColor(neopixel.colors(NeoPixelColors.Yellow))
        SuperBit.RGB_Program().show()
    } else if (uartData == "K") {
        SuperBit.RGB_Program().showColor(neopixel.colors(NeoPixelColors.Indigo))
        SuperBit.RGB_Program().show()
    } else if (uartData == "L") {
        SuperBit.RGB_Program().showColor(neopixel.colors(NeoPixelColors.Violet))
        SuperBit.RGB_Program().show()
    } else if (uartData == "M") {
        SuperBit.RGB_Program().clear()
        SuperBit.RGB_Program().show()
    }
}
function SevenWaterLED () {
    if (uartData == "N") {
        g_RGBMode = 1
    } else if (uartData == "P") {
        g_RGBMode = 2
    } else if (uartData == "Q") {
        g_RGBMode = 3
    } else if (uartData == "R") {
        g_RGBMode = 4
    } else if (uartData == "W") {
        g_RGBMode = 5
    }
}
function music2 () {
    music.setBuiltInSpeakerEnabled(false)
    music.setVolume(127)
    if (uartData == "1") {
        music.playTone(262, music.beat(BeatFraction.Whole))
    } else if (uartData == "2") {
        music.playTone(294, music.beat(BeatFraction.Whole))
    } else if (uartData == "3") {
        music.playTone(330, music.beat(BeatFraction.Whole))
    } else if (uartData == "4") {
        music.playTone(349, music.beat(BeatFraction.Whole))
    } else if (uartData == "5") {
        music.playTone(392, music.beat(BeatFraction.Whole))
    } else if (uartData == "6") {
        music.playTone(440, music.beat(BeatFraction.Whole))
    } else if (uartData == "7") {
        music.playTone(494, music.beat(BeatFraction.Whole))
    } else if (uartData == "8") {
        music.playTone(523, music.beat(BeatFraction.Whole))
    } else if (uartData == "B1") {
        music.playTone(554, music.beat(BeatFraction.Whole))
    } else if (uartData == "B2") {
        music.playTone(622, music.beat(BeatFraction.Whole))
    } else if (uartData == "B3") {
        music.playTone(740, music.beat(BeatFraction.Whole))
    } else if (uartData == "B4") {
        music.playTone(831, music.beat(BeatFraction.Whole))
    } else if (uartData == "B5") {
        music.playTone(932, music.beat(BeatFraction.Whole))
    } else if (uartData == "O") {
        music.setVolume(0)
        SuperBit.MotorRun(SuperBit.enMotors.M1, 0)
        SuperBit.MotorRun(SuperBit.enMotors.M2, 0)
        SuperBit.MotorRun(SuperBit.enMotors.M3, 0)
        SuperBit.MotorRun(SuperBit.enMotors.M4, 0)
    }
}
let gBlue = 0
let g_Green = 0
let g_Red = 0
let g_mode = 0
let uartData = ""
let angle2 = 0
let connected = 0
let g_RGBMode = 0
let angle13 = 0
let m = 0
let i = 0
g_RGBMode = 0
connected = 0
let flag1 = 1
angle2 = 240
bluetooth.startUartService()
SuperBit.Servo2(SuperBit.enServo.S1, 240)
basic.showString("S")
basic.forever(function () {
    music1()
    if (g_RGBMode == 1) {
        SuperBit.RGB_Program().clear()
        WaterLED()
    } else if (g_RGBMode == 2) {
        SuperBit.RGB_Program().clear()
        HorseLED()
    } else if (g_RGBMode == 3) {
        SuperBit.RGB_Program().clear()
        BreathLED()
    } else if (g_RGBMode == 4) {
        SuperBit.RGB_Program().clear()
        SuperBit.RGB_Program().setBrightness(200)
        g_Red = randint(0, 256)
        g_Green = randint(0, 256)
        gBlue = randint(0, 256)
        SuperBit.RGB_Program().showColor(neopixel.rgb(g_Red, g_Green, gBlue))
        SuperBit.RGB_Program().show()
        g_RGBMode = 0
    } else if (g_RGBMode == 5) {
        SuperBit.RGB_Program().clear()
        SuperBit.RGB_Program().show()
    }
    basic.pause(10)
})
function servoControl () {
    if (uartData == "X1") {
        angle2 += -5
        if (angle2 < 60) {
            angle2 = 60
        }
        SuperBit.Servo2(SuperBit.enServo.S1, angle2)
    } else if (uartData == "X2") {
        angle2 += 5
        if (angle2 > 240) {
            angle2 = 240
        }
        SuperBit.Servo2(SuperBit.enServo.S1, angle2)
    }
}
function extraIcons () {
    if (uartData == "Z") {
        skullBlink = 1
    } else if (uartData == "S" || uartData == "T" || uartData == "U" || uartData == "V") {
        skullBlink = 0
    } else if (uartData == "Y") {
        skullBlink = 0
        basic.clearScreen()
    } else if (uartData.length == 6 && uartData.charAt(0) == "E") {
        skullBlink = 0
        for (let row = 0; row <= 4; row++) {
            let bits = "0123456789ABCDEFGHIJKLMNOPQRSTUV".indexOf(uartData.charAt(row + 1))
            for (let col = 0; col <= 4; col++) {
                if (bits > 0 && (bits & (16 >> col)) != 0) {
                    led.plot(col, row)
                } else {
                    led.unplot(col, row)
                }
            }
        }
    }
}
let skullBlink = 0
basic.forever(function () {
    if (skullBlink == 1 && connected == 1) {
        basic.showLeds(`
            . # # # .
            # . # . #
            # # # # #
            . # # # .
            . # # # .
            `)
        if (skullBlink == 1 && connected == 1) {
            basic.clearScreen()
            basic.pause(300)
        }
    } else {
        if (connected == 0) {
            skullBlink = 0
        }
        basic.pause(50)
    }
})
