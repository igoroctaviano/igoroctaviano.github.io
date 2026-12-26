/**
 * Every size used by the 3D model, the drawings and the cut list. Millimetres and degrees.
 * The object below is plain JSON so that cad/make_drawings.py can read it too.
 * Sources and confidence for each number are in docs/dimensions.md.
 */
window.PULSE_PARAMS = {
  "U": 44.45,
  "panelW": 482.6,

  "gilmour": {
    "rack": {
      "W": 1085, "H": 1020, "D": 700,
      "wall": 35, "divider": 35, "units": 18, "baseZone": 125
    },
    "board": {
      "W": 483, "L": 380, "t": 12, "angle": 22,
      "setback": 85, "gap": 110,
      "cheekT": 15, "cheekInset": 40, "nose": 30
    },
    "leftBay": [
      {"n": "Furman PL-8", "u": 1, "f": "furman", "o": {"tape": true}, "c": "#0c0c0e", "note": "Power conditioner and light module"},
      {"n": "MIDI display", "u": 1, "f": "mididisp", "c": "#070708", "note": "Cornish patch display, MIDI ch 16"},
      {"n": "Guitar / effects routing unit", "u": 5, "f": "routing5", "c": "#070708", "note": "Pete Cornish, s/n 216/A, Feb 1994. Loops 1 to 10 and 19 to 24."},
      {"n": "Routing unit, loops 11 to 18", "u": 2, "f": "routing2", "c": "#070708", "note": "Pete Cornish, s/n 259, Jan 1994"},
      {"n": "Voice box / EQ / master volume / Doppola speed", "u": 2, "f": "voicebox", "c": "#070708", "note": "Pete Cornish, s/n 263, Feb 1994"},
      {"n": "Send / return / acoustic D.I.", "u": 1, "f": "sendret", "c": "#070708", "note": "Pete Cornish, s/n 265"},
      {"n": "Alembic F-2B", "u": 1, "f": "f2b", "c": "#09090b", "note": "Two-channel valve preamp"},
      {"n": "Peterson R450 strobe tuner", "u": 3, "f": "peterson", "c": "#0a0a0c"},
      {"n": "EMO power distribution", "u": 2, "f": "emo", "c": "#09090b", "note": "10 amp filter"}
    ],
    "rightBay": [
      {"n": "Furman PL-8", "u": 1, "f": "furman", "o": {"tape": true, "tube": 11974326}, "c": "#0c0c0e", "note": "Power conditioner and light module"},
      {"n": "TC Electronic 2290", "u": 2, "f": "tc2290", "o": {"tape": "ch 4"}, "c": "#0b0b0d", "note": "Dynamic digital delay, MIDI ch 4"},
      {"n": "Uni-Vibe (rack)", "u": 1, "f": "univibe", "c": "#050506", "note": "Rehoused by Pete Cornish"},
      {"n": "DigiTech IPS 33B", "u": 1, "f": "ips33b", "c": "#201b22", "note": "Super Harmony Machine"},
      {"n": "Lexicon PCM 70", "u": 1, "f": "pcm70", "c": "#0c0c0e", "note": "Digital effects processor"},
      {"n": "MXR Delay System II", "u": 2, "f": "mxr", "c": "#09090b"},
      {"n": "Vent", "u": 1, "f": "vent", "c": "#0c0c0d", "vent": true},
      {"n": "Electric Mistress / chorus / tremulator", "u": 1, "f": "mistress", "c": "#060607", "note": "Pete Cornish rack unit, s/n 264"},
      {"n": "Dynacord CLS-222", "u": 1, "f": "dynacord", "o": {"trim": true}, "c": "#dddcd7", "note": "Rotary speaker simulator, with added speed trims"},
      {"n": "Vent", "u": 1, "f": "vent", "c": "#0c0c0d", "vent": true},
      {"n": "Samson UR-5D wireless", "u": 1, "f": "samson", "c": "#a9a8b6", "note": "Two receivers: electric and acoustic"},
      {"n": "Peterson R450 strobe tuner", "u": 3, "f": "peterson", "c": "#0a0a0c"},
      {"n": "Voltage panel 240 / 120 / 12 V", "u": 2, "f": "volts", "c": "#09090b"}
    ],
    "leftBoard": [
      {"p": "dyna", "x": 34, "s": 22, "plugs": ["grey", "purple"]},
      {"p": "cp9", "x": 136, "s": 22, "plugs": ["red", "green"]},
      {"p": "mz2", "x": 250, "s": 22, "plugs": ["yellow", "orange"]},
      {"p": "td", "x": 345, "s": 22, "label": "Tube Driver #1", "o": {"knob": "red", "tag": "# 1"}, "plugs": ["orange", "blue"]},
      {"p": "cs2", "x": 30, "s": 180, "plugs": ["orange", "yellow"]},
      {"p": "rat", "x": 124, "s": 190, "plugs": ["blue", "orange"]},
      {"p": "pcmuff", "x": 248, "s": 180, "plugs": ["green", "yellow"]},
      {"p": "ge7", "x": 370, "s": 215, "label": "Boss GE-7, on the RAT", "o": {"sticker": {"t": ["RAT"], "bg": "#111", "ink": "#fff"}}, "plugs": ["yellow", "blue"]},
      {"p": "ant", "x": 28, "s": 322},
      {"p": "lite", "x": 164, "s": 344}
    ],
    "rightBoard": [
      {"p": "softsus", "x": 21, "s": 88, "plugs": ["blue", "blue"]},
      {"p": "ge7", "x": 168, "s": 24, "label": "Boss GE-7 C (treble and bass)", "o": {"sticker": {"t": ["GRAPHIC C", "T & B"], "bg": "#111", "ink": "#fff"}}, "plugs": ["orange", "orange"]},
      {"p": "ge7", "x": 282, "s": 24, "label": "Boss GE-7 A (bass)", "o": {"sticker": {"t": ["GRAPHIC A", "BASS"], "bg": "#111", "ink": "#fff"}}, "plugs": ["orange", "red"]},
      {"p": "ge7", "x": 394, "s": 24, "label": "Boss GE-7 B (mid)", "o": {"sticker": {"t": ["GRAPHIC B", "MID"], "bg": "#111", "ink": "#fff"}}, "plugs": ["orange", "yellow"]},
      {"p": "muff", "x": 172, "s": 160, "plugs": ["green", "green"]},
      {"p": "td", "x": 346, "s": 172, "label": "Tube Driver #2", "o": {"tag": "# 2"}, "plugs": ["orange", "blue"]},
      {"p": "lite", "x": 186, "s": 346},
      {"p": "ant", "x": 388, "s": 348}
    ]
  },

  "mine": {
    "rack": {
      "W": 555, "D": 510, "units": 22, "frame": 30, "caster": 100, "wall": 12
    },
    "board": {
      "angle": 22, "t": 12,
      "sideMargin": 10, "frontSetback": 15, "rearMargin": 10,
      "cheekT": 15, "cheekInset": 30, "nose": 25,
      "cleat": 20, "cleatBack": 40, "cleatFront": 30, "lip": 10
    },
    "bay": [
      {"n": "Furman PL-8", "u": 1, "f": "furman", "c": "#0c0c0e", "note": "Power conditioner and light module"},
      {"n": "AAT PWC-2 CI G2", "u": 1, "f": "aat", "c": "#0d0d0f", "note": "Power conditioner"},
      {"n": "TC Electronic 2290", "u": 2, "f": "tc2290", "o": {"v4": "375"}, "c": "#0b0b0d", "note": "Dynamic digital delay"},
      {"n": "DigiTech IPS 33B", "u": 1, "f": "ips33b", "c": "#201b22", "note": "Super Harmony Machine"},
      {"n": "Lexicon PCM 70", "u": 1, "f": "pcm70", "o": {"disp": "0.0 CONCERT HALL"}, "c": "#0c0c0e", "note": "Digital effects processor"},
      {"n": "MXR Delay System II", "u": 2, "f": "mxr", "o": {"disp": "0440"}, "c": "#09090b"},
      {"n": "Alesis Quadraverb", "u": 1, "f": "quadraverb", "c": "#101012"},
      {"n": "Skrydstrup R&D MR9 loop system", "u": 1, "f": "mr9", "c": "#21388e"},
      {"n": "Dynacord CLS 222", "u": 1, "f": "dynacord", "o": {"handles": true}, "c": "#dddcd7", "note": "Rotary speaker simulator"},
      {"n": "Mesa/Boogie Studio Preamp", "u": 2, "f": "mesa", "c": "#0b0b0d"},
      {"n": "Two-channel valve preamp (F-2B type)", "u": 1, "f": "f2b", "o": {"style": "mine"}, "c": "#09090b"},
      {"n": "Empty", "u": 1, "f": "empty", "c": "#030304", "vent": true},
      {"n": "Rane SM 26B", "u": 1, "f": "rane", "c": "#0c0c0e", "note": "Splitter mixer"},
      {"n": "Rane SM 26B", "u": 1, "f": "rane", "c": "#0c0c0e", "note": "Splitter mixer"},
      {"n": "Peterson R450 strobe tuner", "u": 3, "f": "peterson", "o": {"handles": true}, "c": "#0a0a0c"},
      {"n": "Drawer", "u": 2, "f": "drawer", "c": "#0b0b0c"}
    ],
    "zones": [
      {"rows": [
        {"gap": 28, "pedals": ["ge7", "ge7", "ge7", "ge7"]},
        {"gap": 31, "pedals": ["cs2", "dyna", "cp9", "mz2"]}
      ]},
      {"rows": [
        {"pedals": ["p2"], "after": 6},
        {"pedals": ["rat"]}
      ]}
    ],
    "zoneGap": 30,
    "back": {"gap": 20, "pedals": ["ss2", "td", "td", "muff"]},
    "extras": [ {"p": "lite", "behind": 1, "dx": -22}, {"p": "lite", "behind": 2, "dx": 22, "o": {"flip": true}} ],
    "plugs": {
      "ge7": ["orange", "orange"], "cs2": ["orange", "yellow"], "dyna": ["grey", "purple"], "cp9": ["red", "green"], "mz2": ["yellow", "orange"],
      "p2": ["yellow", "green"], "rat": ["blue", "orange"], "ss2": ["blue", "blue"], "td": ["orange", "blue"], "muff": ["green", "green"]
    },
    "pedalOpts": {
      "ge7": {"sticker": {"t": ["ANALOG.MAN"], "bg": "#fff", "ink": "#c8201c", "outline": "#111"}},
      "muff": {"worn": true, "tape": true}
    },
    "rowGap": 12, "frontMargin": 12, "plugRoom": 30
  },

  "pedals": {
    "ge7":     {"n": "Boss GE-7 Equalizer", "sn": "Boss GE-7",              "w": 73,  "l": 129, "h": 59, "c": "#e4e1d6", "src": "maker's size"},
    "cs2":     {"n": "Boss CS-2 Compression Sustainer", "sn": "Boss CS-2",  "w": 73,  "l": 129, "h": 59, "c": "#2460c4", "src": "maker's size"},
    "mz2":     {"n": "Boss MZ-2 Digital Metalizer", "sn": "Boss MZ-2",      "w": 73,  "l": 129, "h": 59, "c": "#19191b", "src": "maker's size"},
    "hm2":     {"n": "Boss HM-2 Heavy Metal", "sn": "Boss HM-2",            "w": 73,  "l": 129, "h": 59, "c": "#19191b", "src": "maker's size"},
    "dyna":    {"n": "MXR Dyna Comp",                    "w": 61,  "l": 112, "h": 50, "c": "#c2382a", "src": "standard MXR box"},
    "cp9":     {"n": "Ibanez CP9 Compressor/Limiter", "sn": "Ibanez CP9",    "w": 74,  "l": 124, "h": 53, "c": "#c5302a", "src": "Ibanez 9-series size"},
    "rat":     {"n": "ProCo RAT",                        "w": 89,  "l": 103, "h": 73, "jacks": "back", "c": "#161618", "src": "dealer listings and photos"},
    "td":      {"n": "Chandler Tube Driver", "sn": "Tube Driver",             "w": 105, "l": 171, "h": 78, "jacks": "back", "c": "#e6e0ca", "src": "a measured 1988 unit; height from photos"},
    "muff":    {"n": "Sovtek Big Muff (Civil War)", "sn": "Sovtek Big Muff",      "w": 135, "l": 170, "h": 82, "jacks": "back", "c": "#d6d4ca", "src": "scaled from photos"},
    "pcmuff":  {"n": "Pete Cornish Big Muff",            "w": 82,  "l": 153, "h": 64, "c": "#131315", "src": "scaled from photos against the RAT beside it; close to a standard 153 × 82 × 50 die-cast box"},
    "softsus": {"n": "Pete Cornish Soft Sustain",        "w": 120, "l": 188, "h": 63, "jacks": "back", "c": "#6c6f75", "src": "scaled from photos"},
    "p2":      {"n": "Pete Cornish P-2 (Deluxe series)", "sn": "Cornish P-2", "w": 121, "l": 171, "h": 72, "c": "#111113", "src": "maker's size, 171 × 121 × 55 box"},
    "ss2":     {"n": "Pete Cornish SS-2 (Gilmour's Soft Sustain without the equaliser)", "sn": "Cornish SS-2", "w": 120, "l": 188, "h": 63, "jacks": "back", "c": "#6c6f75", "src": "scaled from photos of Gilmour's"},
    "tcboost": {"n": "TC Electronic Booster+ Distortion", "sn": "TC Booster+ Distortion", "w": 124, "l": 98, "h": 56, "c": "#151517", "src": "scaled from photos"},
    "lite":    {"n": "Littlite gooseneck lamp, 12 inch", "sn": "Lamp", "w": 76,  "l": 25,  "h": 38, "c": "#101012", "fix": true, "note": "Littlite L-series lamp on its dimmer base, 76 × 25 × 38 mm (maker's 3 × 1 × 1.5 in). At the back edge of each of Gilmour's boards, and two at the back edge of mine"},
    "ant":     {"n": "Antenna",                          "w": 90,  "l": 34,  "h": 14, "c": "#141416", "fix": true, "note": "Whip antenna on a plate, at the back of each board"}
  }
};
