"""Turn Yahboom's "Bluetooth APP control" programs into silent-servo versions.

In the original programs, keys "1"-"4" both play a tone and move the servo.
Here the piano keys only play tones and the servo gets its own commands
"X1"-"X4", which make no sound.

Usage: python -I make_projects.py <dir with extracted A..E sources> <out dir>
Each input folder holds main.ts and pxt.json as extracted from the hex files.
"""
import json
import os
import re
import sys

SUPERBIT = "github:josef-pones/SuperBit#v2.0.1"

NOTES = [
    ("1", 262), ("2", 294), ("3", 330), ("4", 349), ("5", 392), ("6", 440),
    ("7", 494), ("8", 523), ("B1", 554), ("B2", 622), ("B3", 740), ("B4", 831),
    ("B5", 932),
]


def servo_set(angle):
    return [f"SuperBit.Servo2(SuperBit.enServo.S1, {angle})"]


D_STEP_DOWN = [
    "angle2 += -5",
    "if (angle2 < 60) {",
    "    angle2 = 60",
    "}",
    "SuperBit.Servo2(SuperBit.enServo.S1, angle2)",
]
D_STEP_UP = [
    "angle2 += 5",
    "if (angle2 > 240) {",
    "    angle2 = 240",
    "}",
    "SuperBit.Servo2(SuperBit.enServo.S1, angle2)",
]

# Robot C shovel, measured on the robot: it touches the ground at 135° (lower
# angles push the car up) and can rise to 265°. The original program started at 120°.
C_GROUND_ANGLE, C_TOP_ANGLE = 135, 265
C_STEP = lambda d, limit, cmp: [
    f"shovelAngle += {d}",
    f"if (shovelAngle {cmp} {limit}) {{",
    f"    shovelAngle = {limit}",
    "}",
    "SuperBit.Servo2(SuperBit.enServo.S1, shovelAngle)",
]
C_SET = lambda a: [f"shovelAngle = {a}", "SuperBit.Servo2(SuperBit.enServo.S1, shovelAngle)"]

# Global variables the servo actions need, declared after servoControl().
DECLS = {"C": [f"let shovelAngle = {C_GROUND_ANGLE}"]}
# Start positions changed from the original programs: (key, original line, new line).
START = {"C": ("SuperBit.Servo2(SuperBit.enServo.S1, 120)\nbluetooth.startUartService",
               f"SuperBit.Servo2(SuperBit.enServo.S1, {C_GROUND_ANGLE})\nbluetooth.startUartService")}

# Servo actions per robot, taken from the original programs (robot C reworked, see above).
# Robot D also sweeps on "X3"/"X4"; its music1() loop handles those.
ROBOTS = {
    "A": ("Pretty-car", {"X1": servo_set(0), "X2": servo_set(60)}),
    "B": ("Robot-with-clip", {"X1": servo_set(0), "X2": servo_set(60)}),
    "C": ("Proficient-Carrier", {
        "X1": C_STEP(5, C_TOP_ANGLE, ">"), "X2": C_STEP(-5, C_GROUND_ANGLE, "<"),
        "X3": C_SET(C_GROUND_ANGLE), "X4": C_SET(C_TOP_ANGLE)}),
    "D": ("Skilled-remover", {"X1": D_STEP_DOWN, "X2": D_STEP_UP}),
    "E": ("Mobile-shooter", {"X1": servo_set(135), "X2": servo_set(105)}),
}


def if_chain(cases, indent="    "):
    out = []
    for n, (code, body) in enumerate(cases):
        head = "if" if n == 0 else "} else if"
        out.append(f'{indent}{head} (uartData == "{code}") {{')
        out += [indent + "    " + line for line in body]
    out.append(indent + "}")
    return out


def music2(volume, o_body):
    cases = [(c, [f"music.playTone({f}, music.beat(BeatFraction.Whole))"]) for c, f in NOTES]
    cases.append(("O", o_body))
    return "\n".join(
        ["function music2 () {",
         "    music.setBuiltInSpeakerEnabled(false)",
         f"    music.setVolume({volume})"]
        + if_chain(cases) + ["}"]
    )


def servo_control(actions):
    return "\n".join(["function servoControl () {"] + if_chain(list(actions.items())) + ["}"])


# "Z" makes a skull blink on the display until another picture (S/T/U/V) is
# chosen, "Y" clears the display, or the phone disconnects. The blinking runs
# in its own forever loop, so the Bluetooth loop keeps reading commands meanwhile.
SKULL = [
    ". # # # .",
    "# . # . #",
    "# # # # #",
    ". # # # .",
    ". # # # .",
]


def extra_icons():
    return "\n".join([
        "function extraIcons () {",
        '    if (uartData == "Z") {',
        "        skullBlink = 1",
        '    } else if (uartData == "S" || uartData == "T" || uartData == "U" || uartData == "V") {',
        "        skullBlink = 0",
        '    } else if (uartData == "Y") {',
        "        skullBlink = 0",
        "        basic.clearScreen()",
        '    } else if (uartData.length == 6 && uartData.charAt(0) == "E") {',
        "        skullBlink = 0",
        "        for (let row = 0; row <= 4; row++) {",
        '            let bits = "0123456789ABCDEFGHIJKLMNOPQRSTUV".indexOf(uartData.charAt(row + 1))',
        "            for (let col = 0; col <= 4; col++) {",
        "                if (bits > 0 && (bits & (16 >> col)) != 0) {",
        "                    led.plot(col, row)",
        "                } else {",
        "                    led.unplot(col, row)",
        "                }",
        "            }",
        "        }",
        "    }",
        "}",
        "let skullBlink = 0",
        "basic.forever(function () {",
        "    if (skullBlink == 1 && connected == 1) {",
        "        basic.showLeds(`",
    ] + ["            " + r for r in SKULL] + [
        "            `)",
        "        if (skullBlink == 1 && connected == 1) {",
        "            basic.clearScreen()",
        "            basic.pause(300)",
        "        }",
        "    } else {",
        "        if (connected == 0) {",
        "            skullBlink = 0",
        "        }",
        "        basic.pause(50)",
        "    }",
        "})",
    ])


def replace_function(src, name, new):
    m = re.search(rf"^function {name} \(\) \{{\n.*?^\}}\n", src, re.S | re.M)
    if not m:
        raise SystemExit(f"function {name} not found")
    return src[:m.start()] + new + "\n" + src[m.end():]


def convert(key, src_dir, out_dir):
    name, actions = ROBOTS[key]
    with open(os.path.join(src_dir, "main.ts"), encoding="utf-8") as f:
        src = f.read().replace("\r\n", "\n")
    vol = re.search(r"function music2 \(\) \{.*?music\.setVolume\((\d+)\)", src, re.S).group(1)
    # Keep whatever the original "O" (mute) branch did; robot D also stops its motors there.
    o = re.search(r'uartData == "O"\) \{\n(.*?)\n    \}\n\}', src, re.S).group(1)
    o_body = [line.strip() for line in o.split("\n") if line.strip()]
    src = replace_function(src, "music2", music2(vol, o_body))
    src = src.replace("        bluecontrol()\n", "        bluecontrol()\n        servoControl()\n", 1)
    if "servoControl()" not in src:
        raise SystemExit("bluetooth loop not found")
    # Before ModeSelect, so blinking stops before ModeSelect draws the new picture.
    src = src.replace("        ModeSelect()\n", "        extraIcons()\n        ModeSelect()\n", 1)
    if "extraIcons()" not in src:
        raise SystemExit("ModeSelect call not found")
    if key == "D":
        # music1() sweeps the platform to the end while the last command is "3"/"4";
        # move those sweeps to "X3"/"X4" so the piano keys stay silent for the servo.
        m = re.search(r"^function music1 \(\) \{\n.*?^\}\n", src, re.S | re.M)
        body = m.group(0).replace('uartData == "3"', 'uartData == "X3"').replace('uartData == "4"', 'uartData == "X4"')
        assert 'uartData == "X3"' in body and 'uartData == "X4"' in body
        src = src[:m.start()] + body + src[m.end():]
    if key in START:
        old, new = START[key]
        assert src.count(old) == 1, f"start position not found for {key}"
        src = src.replace(old, new)
    decls = "".join(line + "\n" for line in DECLS.get(key, []))
    src = src.rstrip("\n") + "\n" + servo_control(actions) + "\n" + decls + extra_icons() + "\n"

    with open(os.path.join(src_dir, "pxt.json"), encoding="utf-8") as f:
        cfg = json.load(f)
    cfg["name"] = f"{name}-Bluetooth-tichy-servo"
    cfg["description"] = "Running:bit Bluetooth control, silent servo commands X1-X4"
    cfg["dependencies"]["SuperBit"] = SUPERBIT
    cfg["files"] = ["main.blocks", "main.ts", "README.md"]
    cfg.pop("targetVersions", None)

    dest = os.path.join(out_dir, key)
    os.makedirs(dest, exist_ok=True)
    with open(os.path.join(dest, "main.ts"), "w", encoding="utf-8", newline="\n") as f:
        f.write(src)
    with open(os.path.join(dest, "pxt.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(cfg, f, indent=4, ensure_ascii=False)
        f.write("\n")
    # Empty blocks file: MakeCode rebuilds the blocks from main.ts when the project is opened.
    open(os.path.join(dest, "main.blocks"), "w").close()
    with open(os.path.join(dest, "README.md"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"# {name}: Bluetooth ovládání\n\nUpravený program od Yahboomu: servo se ovládá tichými příkazy X1–X4.\n")


if __name__ == "__main__":
    for key in ROBOTS:
        convert(key, os.path.join(sys.argv[1], key), sys.argv[2])
        print("ok", key)
