// Generated from config/battle-presentation.json by tools/build-battle-presentation.mjs.
export const defaultPresentation = {
  "version": 1,
  "profiles": {
    "swing": {
      "name": "振り抜き",
      "priority": 10,
      "cooldownMs": 0,
      "variation": {
        "cents": 18,
        "gain": 0.04
      },
      "voices": [
        {
          "wave": "noise",
          "atMs": 0,
          "durationMs": 90,
          "gain": 0.35,
          "pitch": [
            {
              "at": 0,
              "value": 1900
            },
            {
              "at": 1,
              "value": 1900,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.044444444444444446,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "bandpass",
            "frequency": 1900,
            "q": 0.65
          }
        },
        {
          "wave": "triangle",
          "atMs": 7,
          "durationMs": 106,
          "gain": 0.23,
          "pitch": [
            {
              "at": 0,
              "value": 290
            },
            {
              "at": 1,
              "value": 130,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.05,
              "value": 1
            },
            {
              "at": 0.36,
              "value": 0.56
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 10
    },
    "bow": {
      "name": "弓の射出",
      "priority": 40,
      "cooldownMs": 0,
      "variation": {
        "cents": 18,
        "gain": 0.04
      },
      "voices": [
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 90,
          "gain": 0.33,
          "pitch": [
            {
              "at": 0,
              "value": 310
            },
            {
              "at": 1,
              "value": 120,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.044444444444444446,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "triangle",
          "atMs": 8,
          "durationMs": 84,
          "gain": 0.19,
          "pitch": [
            {
              "at": 0,
              "value": 910
            },
            {
              "at": 1,
              "value": 350,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.05,
              "value": 1
            },
            {
              "at": 0.36,
              "value": 0.56
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 7
    },
    "slash": {
      "name": "斬撃",
      "priority": 40,
      "cooldownMs": 0,
      "variation": {
        "cents": 18,
        "gain": 0.04
      },
      "voices": [
        {
          "wave": "noise",
          "atMs": 0,
          "durationMs": 75,
          "gain": 0.33,
          "pitch": [
            {
              "at": 0,
              "value": 3200
            },
            {
              "at": 1,
              "value": 3200,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.05333333333333334,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "bandpass",
            "frequency": 3200,
            "q": 0.65
          }
        },
        {
          "wave": "sine",
          "atMs": 0,
          "durationMs": 130,
          "gain": 0.2475,
          "pitch": [
            {
              "at": 0,
              "value": 170
            },
            {
              "at": 1,
              "value": 65,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.030769230769230767,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "variants": [
        [
          {
            "wave": "noise",
            "atMs": 0,
            "durationMs": 75,
            "gain": 0.3135,
            "pitch": [
              {
                "at": 0,
                "value": 3200
              },
              {
                "at": 1,
                "value": 3200,
                "curve": "exponential"
              }
            ],
            "envelope": [
              {
                "at": 0,
                "value": 0
              },
              {
                "at": 0.05333333333333334,
                "value": 1
              },
              {
                "at": 0.4,
                "value": 0.57
              },
              {
                "at": 1,
                "value": 0
              }
            ],
            "filter": {
              "type": "bandpass",
              "frequency": 3200,
              "q": 0.65
            }
          },
          {
            "wave": "sine",
            "atMs": 0,
            "durationMs": 130,
            "gain": 0.2351,
            "pitch": [
              {
                "at": 0,
                "value": 170
              },
              {
                "at": 1,
                "value": 65,
                "curve": "exponential"
              }
            ],
            "envelope": [
              {
                "at": 0,
                "value": 0
              },
              {
                "at": 0.030769230769230767,
                "value": 1
              },
              {
                "at": 0.4,
                "value": 0.57
              },
              {
                "at": 1,
                "value": 0
              }
            ]
          }
        ]
      ],
      "trimDb": 8
    },
    "pierce": {
      "name": "刺突",
      "priority": 40,
      "cooldownMs": 0,
      "variation": {
        "cents": 18,
        "gain": 0.04
      },
      "voices": [
        {
          "wave": "noise",
          "atMs": 0,
          "durationMs": 55,
          "gain": 0.3145,
          "pitch": [
            {
              "at": 0,
              "value": 4700
            },
            {
              "at": 1,
              "value": 4700,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.07272727272727272,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "bandpass",
            "frequency": 4700,
            "q": 0.65
          }
        },
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 100,
          "gain": 0.2035,
          "pitch": [
            {
              "at": 0,
              "value": 980
            },
            {
              "at": 1,
              "value": 350,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.04,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 11
    },
    "heavy": {
      "name": "打撃",
      "priority": 70,
      "cooldownMs": 0,
      "variation": {
        "cents": 18,
        "gain": 0.04
      },
      "voices": [
        {
          "wave": "sine",
          "atMs": 0,
          "durationMs": 240,
          "gain": 0.336,
          "pitch": [
            {
              "at": 0,
              "value": 135
            },
            {
              "at": 1,
              "value": 42,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.016666666666666666,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "noise",
          "atMs": 0,
          "durationMs": 130,
          "gain": 0.21,
          "pitch": [
            {
              "at": 0,
              "value": 850
            },
            {
              "at": 1,
              "value": 850,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.030769230769230767,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "bandpass",
            "frequency": 850,
            "q": 0.65
          }
        },
        {
          "wave": "triangle",
          "atMs": 13,
          "durationMs": 106,
          "gain": 0.24,
          "pitch": [
            {
              "at": 0,
              "value": 630
            },
            {
              "at": 1,
              "value": 290,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.045,
              "value": 1
            },
            {
              "at": 0.38,
              "value": 0.58
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 5
    },
    "critical": {
      "name": "会心・ズバババ！ドンッ！",
      "priority": 80,
      "cooldownMs": 0,
      "variation": {
        "cents": 18,
        "gain": 0.04
      },
      "voices": [
        {
          "wave": "noise",
          "atMs": 0,
          "durationMs": 407,
          "gain": 0.48,
          "pitch": [
            {
              "at": 0,
              "value": 4100
            },
            {
              "at": 1,
              "value": 880
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.007371,
              "value": 0.6758081
            },
            {
              "at": 0.056511,
              "value": 0.3987268
            },
            {
              "at": 0.113022,
              "value": 0
            },
            {
              "at": 0.152334,
              "value": 0
            },
            {
              "at": 0.159705,
              "value": 0.5744369
            },
            {
              "at": 0.199017,
              "value": 0.3389177
            },
            {
              "at": 0.248157,
              "value": 0
            },
            {
              "at": 0.292383,
              "value": 0
            },
            {
              "at": 0.299754,
              "value": 0.5947111
            },
            {
              "at": 0.336609,
              "value": 0.3508795
            },
            {
              "at": 0.380835,
              "value": 0
            },
            {
              "at": 0.422604,
              "value": 0
            },
            {
              "at": 0.429975,
              "value": 0.6758081
            },
            {
              "at": 0.481572,
              "value": 0.3987268
            },
            {
              "at": 0.540541,
              "value": 0
            },
            {
              "at": 0.695332,
              "value": 0
            },
            {
              "at": 0.697789,
              "value": 0.595
            },
            {
              "at": 0.717445,
              "value": 0.5474
            },
            {
              "at": 0.749386,
              "value": 0.44625
            },
            {
              "at": 0.791155,
              "value": 0.19635
            },
            {
              "at": 0.862408,
              "value": 0.05355
            },
            {
              "at": 0.918919,
              "value": 0
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "bandpass",
            "frequency": 3300,
            "q": 0.78,
            "cutoff": [
              {
                "at": 0,
                "value": 4900
              },
              {
                "at": 0.113022,
                "value": 1380
              },
              {
                "at": 0.152334,
                "value": 4000
              },
              {
                "at": 0.248157,
                "value": 1350
              },
              {
                "at": 0.292383,
                "value": 3600
              },
              {
                "at": 0.380835,
                "value": 1210
              },
              {
                "at": 0.422604,
                "value": 4400
              },
              {
                "at": 0.540541,
                "value": 970
              },
              {
                "at": 0.695332,
                "value": 2600
              },
              {
                "at": 0.719902,
                "value": 1900
              },
              {
                "at": 0.771499,
                "value": 1220
              },
              {
                "at": 0.847666,
                "value": 650
              },
              {
                "at": 1,
                "value": 410
              }
            ]
          }
        },
        {
          "wave": "sawtooth",
          "atMs": 0,
          "durationMs": 455,
          "gain": 0.49,
          "pitch": [
            {
              "at": 0,
              "value": 520
            },
            {
              "at": 0.101099,
              "value": 126
            },
            {
              "at": 0.136264,
              "value": 478
            },
            {
              "at": 0.221978,
              "value": 145
            },
            {
              "at": 0.261538,
              "value": 455
            },
            {
              "at": 0.340659,
              "value": 134
            },
            {
              "at": 0.378022,
              "value": 510
            },
            {
              "at": 0.483516,
              "value": 105
            },
            {
              "at": 0.621978,
              "value": 316
            },
            {
              "at": 0.63956,
              "value": 211
            },
            {
              "at": 0.681319,
              "value": 168
            },
            {
              "at": 0.758242,
              "value": 136
            },
            {
              "at": 0.841758,
              "value": 112
            },
            {
              "at": 0.931868,
              "value": 92
            },
            {
              "at": 1,
              "value": 85
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.006593,
              "value": 0.5092431
            },
            {
              "at": 0.050549,
              "value": 0.3004534
            },
            {
              "at": 0.101099,
              "value": 0
            },
            {
              "at": 0.136264,
              "value": 0
            },
            {
              "at": 0.142857,
              "value": 0.4328567
            },
            {
              "at": 0.178022,
              "value": 0.2553854
            },
            {
              "at": 0.221978,
              "value": 0
            },
            {
              "at": 0.261538,
              "value": 0
            },
            {
              "at": 0.268132,
              "value": 0.448134
            },
            {
              "at": 0.301099,
              "value": 0.264399
            },
            {
              "at": 0.340659,
              "value": 0
            },
            {
              "at": 0.378022,
              "value": 0
            },
            {
              "at": 0.384615,
              "value": 0.5092431
            },
            {
              "at": 0.430769,
              "value": 0.3004534
            },
            {
              "at": 0.483516,
              "value": 0
            },
            {
              "at": 0.621978,
              "value": 0
            },
            {
              "at": 0.626374,
              "value": 0.425
            },
            {
              "at": 0.657143,
              "value": 0.35275
            },
            {
              "at": 0.692308,
              "value": 0.25925
            },
            {
              "at": 0.745055,
              "value": 0.30175
            },
            {
              "at": 0.797802,
              "value": 0.289
            },
            {
              "at": 0.859341,
              "value": 0.1615
            },
            {
              "at": 0.918681,
              "value": 0.07225
            },
            {
              "at": 0.986813,
              "value": 0
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "lowpass",
            "frequency": 1650,
            "q": 0.76,
            "cutoff": [
              {
                "at": 0,
                "value": 1850
              },
              {
                "at": 0.483516,
                "value": 1380
              },
              {
                "at": 0.621978,
                "value": 2400
              },
              {
                "at": 0.665934,
                "value": 1870
              },
              {
                "at": 0.758242,
                "value": 1280
              },
              {
                "at": 0.87033,
                "value": 760
              },
              {
                "at": 1,
                "value": 360
              }
            ]
          }
        },
        {
          "wave": "square",
          "atMs": 0,
          "durationMs": 460,
          "gain": 0.5,
          "pitch": [
            {
              "at": 0,
              "value": 320
            },
            {
              "at": 0.026087,
              "value": 192
            },
            {
              "at": 0.104348,
              "value": 99
            },
            {
              "at": 0.543478,
              "value": 99
            },
            {
              "at": 0.615217,
              "value": 195
            },
            {
              "at": 0.630435,
              "value": 145
            },
            {
              "at": 0.66087,
              "value": 111
            },
            {
              "at": 0.706522,
              "value": 91
            },
            {
              "at": 0.815217,
              "value": 76
            },
            {
              "at": 0.913043,
              "value": 64
            },
            {
              "at": 1,
              "value": 58
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.004348,
              "value": 0.564884
            },
            {
              "at": 0.032609,
              "value": 0.4519072
            },
            {
              "at": 0.093478,
              "value": 0.0815944
            },
            {
              "at": 0.102174,
              "value": 0
            },
            {
              "at": 0.615217,
              "value": 0
            },
            {
              "at": 0.621739,
              "value": 0.417384
            },
            {
              "at": 0.645652,
              "value": 0.564696
            },
            {
              "at": 0.682609,
              "value": 0.679272
            },
            {
              "at": 0.726087,
              "value": 0.8184
            },
            {
              "at": 0.784783,
              "value": 0.8184
            },
            {
              "at": 0.830435,
              "value": 0.712008
            },
            {
              "at": 0.886957,
              "value": 0.523776
            },
            {
              "at": 0.943478,
              "value": 0.24552
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "distortion": 1.6,
          "filter": {
            "type": "lowpass",
            "frequency": 1200,
            "q": 0.72,
            "cutoff": [
              {
                "at": 0,
                "value": 515
              },
              {
                "at": 0.026087,
                "value": 310
              },
              {
                "at": 0.102174,
                "value": 180
              },
              {
                "at": 0.480435,
                "value": 180
              },
              {
                "at": 0.615217,
                "value": 1680
              },
              {
                "at": 0.682609,
                "value": 1180
              },
              {
                "at": 0.826087,
                "value": 710
              },
              {
                "at": 1,
                "value": 340
              }
            ]
          }
        }
      ],
      "trimDb": 7.6,
      "duckAtMs": 283
    },
    "guard": {
      "name": "防御",
      "priority": 40,
      "cooldownMs": 0,
      "variation": {
        "cents": 18,
        "gain": 0.04
      },
      "voices": [
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 160,
          "gain": 0.28,
          "pitch": [
            {
              "at": 0,
              "value": 880
            },
            {
              "at": 1,
              "value": 820,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.025,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "sine",
          "atMs": 0,
          "durationMs": 130,
          "gain": 0.14,
          "pitch": [
            {
              "at": 0,
              "value": 1320
            },
            {
              "at": 1,
              "value": 1220,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.030769230769230767,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "noise",
          "atMs": 0,
          "durationMs": 35,
          "gain": 0.18,
          "pitch": [
            {
              "at": 0,
              "value": 4800
            },
            {
              "at": 1,
              "value": 4800,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.11428571428571428,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "bandpass",
            "frequency": 4800,
            "q": 0.65
          }
        }
      ],
      "trimDb": 6
    },
    "heal": {
      "name": "回復",
      "priority": 40,
      "cooldownMs": 0,
      "variation": {
        "cents": 0,
        "gain": 0.04
      },
      "voices": [
        {
          "wave": "sine",
          "atMs": 0,
          "durationMs": 220,
          "gain": 0.1395,
          "pitch": [
            {
              "at": 0,
              "value": 660
            },
            {
              "at": 1,
              "value": 660,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.01818181818181818,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "sine",
          "atMs": 55,
          "durationMs": 220,
          "gain": 0.124,
          "pitch": [
            {
              "at": 0,
              "value": 880
            },
            {
              "at": 1,
              "value": 880,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.01818181818181818,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "sine",
          "atMs": 110,
          "durationMs": 260,
          "gain": 0.1085,
          "pitch": [
            {
              "at": 0,
              "value": 1320
            },
            {
              "at": 1,
              "value": 1320,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.015384615384615384,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "reverb": {
            "durationMs": 300,
            "mix": 0.14
          }
        }
      ],
      "trimDb": 4
    },
    "fire": {
      "name": "炎",
      "priority": 40,
      "cooldownMs": 0,
      "variation": {
        "cents": 18,
        "gain": 0.04
      },
      "voices": [
        {
          "wave": "noise",
          "atMs": 0,
          "durationMs": 240,
          "gain": 0.39,
          "pitch": [
            {
              "at": 0,
              "value": 650
            },
            {
              "at": 1,
              "value": 650,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.016666666666666666,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "bandpass",
            "frequency": 650,
            "q": 0.65
          }
        },
        {
          "wave": "sine",
          "atMs": 0,
          "durationMs": 240,
          "gain": 0.27,
          "pitch": [
            {
              "at": 0,
              "value": 115
            },
            {
              "at": 1,
              "value": 40,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.016666666666666666,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 6
    },
    "ice": {
      "name": "氷",
      "priority": 40,
      "cooldownMs": 0,
      "variation": {
        "cents": 18,
        "gain": 0.04
      },
      "voices": [
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 180,
          "gain": 0.22,
          "pitch": [
            {
              "at": 0,
              "value": 1480
            },
            {
              "at": 1,
              "value": 720,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.022222222222222223,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "sine",
          "atMs": 25,
          "durationMs": 150,
          "gain": 0.14,
          "pitch": [
            {
              "at": 0,
              "value": 2220
            },
            {
              "at": 1,
              "value": 1100,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.02666666666666667,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "noise",
          "atMs": 0,
          "durationMs": 70,
          "gain": 0.24,
          "pitch": [
            {
              "at": 0,
              "value": 5900
            },
            {
              "at": 1,
              "value": 5900,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.05714285714285714,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "bandpass",
            "frequency": 5900,
            "q": 0.65
          }
        }
      ],
      "trimDb": 7
    },
    "lightning": {
      "name": "雷",
      "priority": 40,
      "cooldownMs": 0,
      "variation": {
        "cents": 18,
        "gain": 0.04
      },
      "voices": [
        {
          "wave": "noise",
          "atMs": 0,
          "durationMs": 55,
          "gain": 0.352,
          "pitch": [
            {
              "at": 0,
              "value": 4200
            },
            {
              "at": 1,
              "value": 4200,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.07272727272727272,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "bandpass",
            "frequency": 4200,
            "q": 0.65
          }
        },
        {
          "wave": "sine",
          "atMs": 0,
          "durationMs": 160,
          "gain": 0.288,
          "pitch": [
            {
              "at": 0,
              "value": 110
            },
            {
              "at": 1,
              "value": 45,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.025,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "noise",
          "atMs": 45,
          "durationMs": 45,
          "gain": 0.176,
          "pitch": [
            {
              "at": 0,
              "value": 3200
            },
            {
              "at": 1,
              "value": 3200,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.08888888888888889,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "bandpass",
            "frequency": 3200,
            "q": 0.65
          }
        },
        {
          "wave": "triangle",
          "atMs": 3,
          "durationMs": 78,
          "gain": 0.19,
          "pitch": [
            {
              "at": 0,
              "value": 940
            },
            {
              "at": 1,
              "value": 430,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.045,
              "value": 1
            },
            {
              "at": 0.38,
              "value": 0.58
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 7
    },
    "defeat": {
      "name": "撃破",
      "priority": 80,
      "cooldownMs": 0,
      "variation": {
        "cents": 18,
        "gain": 0.04
      },
      "voices": [
        {
          "wave": "noise",
          "atMs": 0,
          "durationMs": 320,
          "gain": 0.208,
          "pitch": [
            {
              "at": 0,
              "value": 650
            },
            {
              "at": 1,
              "value": 650,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.0125,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "bandpass",
            "frequency": 650,
            "q": 0.65
          }
        },
        {
          "wave": "sine",
          "atMs": 0,
          "durationMs": 320,
          "gain": 0.256,
          "pitch": [
            {
              "at": 0,
              "value": 100
            },
            {
              "at": 1,
              "value": 28,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.0125,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "triangle",
          "atMs": 18,
          "durationMs": 136,
          "gain": 0.17,
          "pitch": [
            {
              "at": 0,
              "value": 690
            },
            {
              "at": 1,
              "value": 320,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.045,
              "value": 1
            },
            {
              "at": 0.38,
              "value": 0.58
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 5
    },
    "material_flesh": {
      "name": "肉体",
      "priority": 25,
      "cooldownMs": 35,
      "variation": {
        "cents": 35,
        "gain": 0.08
      },
      "voices": [
        {
          "wave": "sine",
          "atMs": 0,
          "durationMs": 100,
          "gain": 0.28,
          "pitch": [
            {
              "at": 0,
              "value": 95
            },
            {
              "at": 1,
              "value": 35,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.03,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "triangle",
          "atMs": 2,
          "durationMs": 72,
          "gain": 0.3,
          "pitch": [
            {
              "at": 0,
              "value": 640
            },
            {
              "at": 1,
              "value": 310,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.045,
              "value": 1
            },
            {
              "at": 0.38,
              "value": 0.58
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 3
    },
    "material_metal": {
      "name": "金属",
      "priority": 25,
      "cooldownMs": 35,
      "variation": {
        "cents": 35,
        "gain": 0.08
      },
      "voices": [
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 180,
          "gain": 0.252,
          "pitch": [
            {
              "at": 0,
              "value": 1880
            },
            {
              "at": 1,
              "value": 1240,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.03,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 3
    },
    "material_shield": {
      "name": "盾",
      "priority": 25,
      "cooldownMs": 35,
      "variation": {
        "cents": 35,
        "gain": 0.08
      },
      "voices": [
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 160,
          "gain": 0.28,
          "pitch": [
            {
              "at": 0,
              "value": 1040
            },
            {
              "at": 1,
              "value": 880,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.03,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 4
    },
    "material_stone": {
      "name": "石",
      "priority": 25,
      "cooldownMs": 35,
      "variation": {
        "cents": 35,
        "gain": 0.08
      },
      "voices": [
        {
          "wave": "noise",
          "atMs": 0,
          "durationMs": 140,
          "gain": 0.4,
          "pitch": [
            {
              "at": 0,
              "value": 950
            },
            {
              "at": 1,
              "value": 650,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.03,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "lowpass",
            "frequency": 1800,
            "q": 0.6
          }
        },
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 88,
          "gain": 0.25,
          "pitch": [
            {
              "at": 0,
              "value": 480
            },
            {
              "at": 1,
              "value": 185,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.05,
              "value": 1
            },
            {
              "at": 0.36,
              "value": 0.56
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 5
    },
    "material_wood": {
      "name": "木",
      "priority": 25,
      "cooldownMs": 35,
      "variation": {
        "cents": 35,
        "gain": 0.08
      },
      "voices": [
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 100,
          "gain": 0.28,
          "pitch": [
            {
              "at": 0,
              "value": 310
            },
            {
              "at": 1,
              "value": 95,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.03,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "triangle",
          "atMs": 6,
          "durationMs": 75,
          "gain": 0.13,
          "pitch": [
            {
              "at": 0,
              "value": 780
            },
            {
              "at": 1,
              "value": 345,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.05,
              "value": 1
            },
            {
              "at": 0.36,
              "value": 0.56
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 5
    },
    "material_water": {
      "name": "水",
      "priority": 25,
      "cooldownMs": 35,
      "variation": {
        "cents": 35,
        "gain": 0.08
      },
      "voices": [
        {
          "wave": "noise",
          "atMs": 0,
          "durationMs": 220,
          "gain": 0.35,
          "pitch": [
            {
              "at": 0,
              "value": 1700
            },
            {
              "at": 1,
              "value": 400,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.03,
              "value": 1
            },
            {
              "at": 0.4,
              "value": 0.57
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "lowpass",
            "frequency": 1800,
            "q": 0.6
          }
        },
        {
          "wave": "sine",
          "atMs": 12,
          "durationMs": 112,
          "gain": 0.14,
          "pitch": [
            {
              "at": 0,
              "value": 720
            },
            {
              "at": 1,
              "value": 260,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.05,
              "value": 1
            },
            {
              "at": 0.36,
              "value": 0.56
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 5
    },
    "charge": {
      "name": "魔力の溜め",
      "priority": 35,
      "cooldownMs": 50,
      "variation": {
        "cents": 4,
        "gain": 0.02
      },
      "voices": [
        {
          "wave": "sawtooth",
          "atMs": 0,
          "durationMs": 650,
          "gain": 0.175,
          "pitch": [
            {
              "at": 0,
              "value": 110
            },
            {
              "at": 0.7,
              "value": 440,
              "curve": "exponential"
            },
            {
              "at": 1,
              "value": 220,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.7,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "lowpass",
            "frequency": 700,
            "q": 1.5,
            "cutoff": [
              {
                "at": 0,
                "value": 350
              },
              {
                "at": 1,
                "value": 2200
              }
            ]
          },
          "vibrato": {
            "hz": 7,
            "cents": 25
          },
          "echo": {
            "delayMs": 100,
            "gain": 0.15,
            "taps": 2
          }
        }
      ],
      "trimDb": 6
    },
    "ally_attack_start": {
      "name": "味方の攻撃開始",
      "priority": 45,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "square",
          "atMs": 0,
          "durationMs": 114,
          "gain": 0.155,
          "pitch": [
            {
              "at": 0,
              "value": 246
            },
            {
              "at": 0.26,
              "value": 226,
              "curve": "step"
            },
            {
              "at": 0.51,
              "value": 294,
              "curve": "step"
            },
            {
              "at": 0.76,
              "value": 254,
              "curve": "step"
            },
            {
              "at": 1,
              "value": 254,
              "curve": "step"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.019,
              "value": 0.92
            },
            {
              "at": 0.19,
              "value": 0.76
            },
            {
              "at": 0.39,
              "value": 0.33
            },
            {
              "at": 0.47,
              "value": 0.07
            },
            {
              "at": 0.515,
              "value": 0.98
            },
            {
              "at": 0.71,
              "value": 0.9
            },
            {
              "at": 0.89,
              "value": 0.51
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "lowpass",
            "frequency": 1390,
            "q": 0.72
          }
        },
        {
          "wave": "triangle",
          "atMs": 3,
          "durationMs": 107,
          "gain": 0.218,
          "pitch": [
            {
              "at": 0,
              "value": 170
            },
            {
              "at": 0.21,
              "value": 120
            },
            {
              "at": 0.48,
              "value": 104
            },
            {
              "at": 0.58,
              "value": 152
            },
            {
              "at": 1,
              "value": 101
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.033,
              "value": 1
            },
            {
              "at": 0.25,
              "value": 0.77
            },
            {
              "at": 0.48,
              "value": 0.24
            },
            {
              "at": 0.57,
              "value": 0.98
            },
            {
              "at": 0.82,
              "value": 0.8
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 3
    },
    "enemy_attack_start": {
      "name": "敵の攻撃開始",
      "priority": 45,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "sawtooth",
          "atMs": 0,
          "durationMs": 117,
          "gain": 0.21,
          "pitch": [
            {
              "at": 0,
              "value": 198
            },
            {
              "at": 0.23,
              "value": 180,
              "curve": "step"
            },
            {
              "at": 0.34,
              "value": 166,
              "curve": "step"
            },
            {
              "at": 0.62,
              "value": 149,
              "curve": "step"
            },
            {
              "at": 0.72,
              "value": 138,
              "curve": "step"
            },
            {
              "at": 1,
              "value": 127,
              "curve": "step"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.026,
              "value": 0.83
            },
            {
              "at": 0.18,
              "value": 0.75
            },
            {
              "at": 0.27,
              "value": 0.14
            },
            {
              "at": 0.35,
              "value": 0.93
            },
            {
              "at": 0.52,
              "value": 0.85
            },
            {
              "at": 0.63,
              "value": 0.13
            },
            {
              "at": 0.72,
              "value": 1
            },
            {
              "at": 0.9,
              "value": 0.7
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "lowpass",
            "frequency": 1190,
            "q": 0.72
          }
        },
        {
          "wave": "triangle",
          "atMs": 1,
          "durationMs": 115,
          "gain": 0.225,
          "pitch": [
            {
              "at": 0,
              "value": 140
            },
            {
              "at": 0.33,
              "value": 102
            },
            {
              "at": 0.51,
              "value": 116
            },
            {
              "at": 0.74,
              "value": 87
            },
            {
              "at": 1,
              "value": 79
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.055,
              "value": 0.65
            },
            {
              "at": 0.24,
              "value": 0.7
            },
            {
              "at": 0.29,
              "value": 0.29
            },
            {
              "at": 0.39,
              "value": 0.93
            },
            {
              "at": 0.64,
              "value": 0.43
            },
            {
              "at": 0.73,
              "value": 1
            },
            {
              "at": 0.89,
              "value": 0.81
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 4
    },
    "ally_attack_start_v1": {
      "name": "初版・味方の上昇音",
      "priority": 45,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 46,
          "gain": 0.14,
          "pitch": [
            {
              "at": 0,
              "value": 510
            },
            {
              "at": 1,
              "value": 700,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.08,
              "value": 1
            },
            {
              "at": 0.55,
              "value": 0.64
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "sine",
          "atMs": 34,
          "durationMs": 54,
          "gain": 0.17,
          "pitch": [
            {
              "at": 0,
              "value": 760
            },
            {
              "at": 1,
              "value": 1040,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.08,
              "value": 1
            },
            {
              "at": 0.55,
              "value": 0.64
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ]
    },
    "enemy_attack_start_v1": {
      "name": "初版・敵の下降音",
      "priority": 45,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 97,
          "gain": 0.21,
          "pitch": [
            {
              "at": 0,
              "value": 405
            },
            {
              "at": 1,
              "value": 175,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.08,
              "value": 1
            },
            {
              "at": 0.55,
              "value": 0.64
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "sine",
          "atMs": 9,
          "durationMs": 75,
          "gain": 0.1,
          "pitch": [
            {
              "at": 0,
              "value": 580
            },
            {
              "at": 1,
              "value": 255,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.08,
              "value": 1
            },
            {
              "at": 0.55,
              "value": 0.64
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ]
    },
    "water_drop": {
      "name": "雨粒の打点",
      "priority": 52,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "sine",
          "atMs": 0,
          "durationMs": 85,
          "gain": 0.384,
          "pitch": [
            {
              "at": 0,
              "value": 980
            },
            {
              "at": 1,
              "value": 350
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "sine",
          "atMs": 44,
          "durationMs": 85,
          "gain": 0.216,
          "pitch": [
            {
              "at": 0,
              "value": 690
            },
            {
              "at": 1,
              "value": 260
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 4
    },
    "frost_snap": {
      "name": "氷片の一射目",
      "priority": 52,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 95,
          "gain": 0.36,
          "pitch": [
            {
              "at": 0,
              "value": 2280
            },
            {
              "at": 1,
              "value": 1290
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "sine",
          "atMs": 16,
          "durationMs": 90,
          "gain": 0.15,
          "pitch": [
            {
              "at": 0,
              "value": 3420
            },
            {
              "at": 1,
              "value": 2080
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 7
    },
    "frost_crack": {
      "name": "氷の二射目",
      "priority": 52,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 125,
          "gain": 0.364,
          "pitch": [
            {
              "at": 0,
              "value": 1360
            },
            {
              "at": 1,
              "value": 540
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "square",
          "atMs": 17,
          "durationMs": 63,
          "gain": 0.104,
          "pitch": [
            {
              "at": 0,
              "value": 510
            },
            {
              "at": 1,
              "value": 160
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 7
    },
    "piper_call": {
      "name": "ハーメルンの二音笛",
      "priority": 52,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "sine",
          "atMs": 0,
          "durationMs": 100,
          "gain": 0.248,
          "pitch": [
            {
              "at": 0,
              "value": 920
            },
            {
              "at": 1,
              "value": 1040
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "sine",
          "atMs": 121,
          "durationMs": 135,
          "gain": 0.248,
          "pitch": [
            {
              "at": 0,
              "value": 1240
            },
            {
              "at": 1,
              "value": 1340
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 3
    },
    "piper_signal": {
      "name": "標的を指す合図笛",
      "priority": 52,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "sine",
          "atMs": 0,
          "durationMs": 162,
          "gain": 0.315,
          "pitch": [
            {
              "at": 0,
              "value": 1180
            },
            {
              "at": 1,
              "value": 820
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 4
    },
    "rat_feet": {
      "name": "駆け寄る足音",
      "priority": 52,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 32,
          "gain": 0.33,
          "pitch": [
            {
              "at": 0,
              "value": 155
            },
            {
              "at": 1,
              "value": 75
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "triangle",
          "atMs": 44,
          "durationMs": 35,
          "gain": 0.3,
          "pitch": [
            {
              "at": 0,
              "value": 205
            },
            {
              "at": 1,
              "value": 105
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "triangle",
          "atMs": 35,
          "durationMs": 46,
          "gain": 0.13,
          "pitch": [
            {
              "at": 0,
              "value": 670
            },
            {
              "at": 1,
              "value": 370,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.05,
              "value": 1
            },
            {
              "at": 0.36,
              "value": 0.56
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 6
    },
    "smoke_hiss": {
      "name": "煙幕の噴出",
      "priority": 52,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "noise",
          "atMs": 0,
          "durationMs": 260,
          "gain": 0.448,
          "pitch": [
            {
              "at": 0,
              "value": 2900
            },
            {
              "at": 1,
              "value": 470
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "bandpass",
            "frequency": 2900,
            "q": 0.9,
            "cutoff": [
              {
                "at": 0,
                "value": 2900
              },
              {
                "at": 1,
                "value": 470
              }
            ]
          }
        }
      ],
      "trimDb": 8
    },
    "soot_scrape": {
      "name": "尾で煤を集める音",
      "priority": 52,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "noise",
          "atMs": 0,
          "durationMs": 190,
          "gain": 0.462,
          "pitch": [
            {
              "at": 0,
              "value": 1100
            },
            {
              "at": 1,
              "value": 420
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "bandpass",
            "frequency": 1100,
            "q": 0.9,
            "cutoff": [
              {
                "at": 0,
                "value": 1100
              },
              {
                "at": 1,
                "value": 420
              }
            ]
          }
        },
        {
          "wave": "triangle",
          "atMs": 12,
          "durationMs": 98,
          "gain": 0.12,
          "pitch": [
            {
              "at": 0,
              "value": 320
            },
            {
              "at": 1,
              "value": 146,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.05,
              "value": 1
            },
            {
              "at": 0.36,
              "value": 0.56
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 10
    },
    "log_light": {
      "name": "流木一本目",
      "priority": 52,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 83,
          "gain": 0.432,
          "pitch": [
            {
              "at": 0,
              "value": 410
            },
            {
              "at": 1,
              "value": 145
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 5
    },
    "log_heavy": {
      "name": "流木二本目",
      "priority": 52,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 147,
          "gain": 0.38,
          "pitch": [
            {
              "at": 0,
              "value": 233
            },
            {
              "at": 1,
              "value": 70
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "triangle",
          "atMs": 7,
          "durationMs": 55,
          "gain": 0.12,
          "pitch": [
            {
              "at": 0,
              "value": 490
            },
            {
              "at": 1,
              "value": 135
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 5
    },
    "dam_surge": {
      "name": "堰から走る水",
      "priority": 52,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "noise",
          "atMs": 0,
          "durationMs": 300,
          "gain": 0.476,
          "pitch": [
            {
              "at": 0,
              "value": 430
            },
            {
              "at": 1,
              "value": 1600
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "bandpass",
            "frequency": 430,
            "q": 0.9,
            "cutoff": [
              {
                "at": 0,
                "value": 430
              },
              {
                "at": 1,
                "value": 1600
              }
            ]
          }
        },
        {
          "wave": "triangle",
          "atMs": 10,
          "durationMs": 172,
          "gain": 0.24,
          "pitch": [
            {
              "at": 0,
              "value": 230
            },
            {
              "at": 1,
              "value": 120,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.05,
              "value": 1
            },
            {
              "at": 0.36,
              "value": 0.56
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 9
    },
    "wick_spark": {
      "name": "灯芯の点火",
      "priority": 52,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "noise",
          "atMs": 0,
          "durationMs": 90,
          "gain": 0.468,
          "pitch": [
            {
              "at": 0,
              "value": 2150
            },
            {
              "at": 1,
              "value": 760
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 1,
              "value": 0
            }
          ],
          "filter": {
            "type": "bandpass",
            "frequency": 2150,
            "q": 0.9,
            "cutoff": [
              {
                "at": 0,
                "value": 2150
              },
              {
                "at": 1,
                "value": 760
              }
            ]
          }
        },
        {
          "wave": "triangle",
          "atMs": 6,
          "durationMs": 54,
          "gain": 0.16,
          "pitch": [
            {
              "at": 0,
              "value": 1430
            },
            {
              "at": 1,
              "value": 610,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.05,
              "value": 1
            },
            {
              "at": 0.36,
              "value": 0.56
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 12
    },
    "ally_cast_start": {
      "name": "味方の詠唱・三音",
      "priority": 48,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "square",
          "atMs": 0,
          "durationMs": 25,
          "gain": 0.136,
          "pitch": [
            {
              "at": 0,
              "value": 480
            },
            {
              "at": 1,
              "value": 480
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 0.74,
              "value": 0.72
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "square",
          "atMs": 32,
          "durationMs": 24,
          "gain": 0.15,
          "pitch": [
            {
              "at": 0,
              "value": 664
            },
            {
              "at": 1,
              "value": 664
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 0.74,
              "value": 0.72
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "triangle",
          "atMs": 64,
          "durationMs": 49,
          "gain": 0.32,
          "pitch": [
            {
              "at": 0,
              "value": 872
            },
            {
              "at": 1,
              "value": 872
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 0.74,
              "value": 0.72
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 2
    },
    "enemy_cast_start": {
      "name": "敵の詠唱・三音",
      "priority": 48,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "square",
          "atMs": 0,
          "durationMs": 25,
          "gain": 0.136,
          "pitch": [
            {
              "at": 0,
              "value": 392
            },
            {
              "at": 1,
              "value": 392
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 0.74,
              "value": 0.72
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "square",
          "atMs": 32,
          "durationMs": 24,
          "gain": 0.15,
          "pitch": [
            {
              "at": 0,
              "value": 304
            },
            {
              "at": 1,
              "value": 304
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 0.74,
              "value": 0.72
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "triangle",
          "atMs": 64,
          "durationMs": 49,
          "gain": 0.32,
          "pitch": [
            {
              "at": 0,
              "value": 224
            },
            {
              "at": 1,
              "value": 224
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.09,
              "value": 1
            },
            {
              "at": 0.74,
              "value": 0.72
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 2
    },
    "attack_spell_charge": {
      "name": "攻撃魔法の溜め",
      "priority": 48,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 110,
          "gain": 0.39,
          "pitch": [
            {
              "at": 0,
              "value": 100
            },
            {
              "at": 1,
              "value": 231,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.27,
              "value": 1
            },
            {
              "at": 0.64,
              "value": 0.78
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "sawtooth",
          "atMs": 0,
          "durationMs": 88,
          "gain": 0.12,
          "pitch": [
            {
              "at": 0,
              "value": 208
            },
            {
              "at": 1,
              "value": 367,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.24,
              "value": 1
            },
            {
              "at": 0.64,
              "value": 0.62
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 4
    },
    "arrow_impact": {
      "name": "矢が食い込む衝撃",
      "priority": 52,
      "cooldownMs": 0,
      "voices": [
        {
          "wave": "triangle",
          "atMs": 0,
          "durationMs": 165,
          "gain": 0.4416,
          "pitch": [
            {
              "at": 0,
              "value": 220
            },
            {
              "at": 1,
              "value": 90,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.028,
              "value": 1
            },
            {
              "at": 0.64,
              "value": 0.38
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        },
        {
          "wave": "square",
          "atMs": 0,
          "durationMs": 85,
          "gain": 0.1325,
          "pitch": [
            {
              "at": 0,
              "value": 425
            },
            {
              "at": 1,
              "value": 230,
              "curve": "exponential"
            }
          ],
          "envelope": [
            {
              "at": 0,
              "value": 0
            },
            {
              "at": 0.04,
              "value": 1
            },
            {
              "at": 0.64,
              "value": 0.33
            },
            {
              "at": 1,
              "value": 0
            }
          ]
        }
      ],
      "trimDb": 5
    }
  },
  "particles": {
    "slash": {
      "name": "斬撃",
      "color": "#ffe4a1",
      "count": 4,
      "durationMs": 240,
      "size": 8,
      "speed": 220,
      "directionDeg": 0,
      "spreadDeg": 360,
      "gravity": 0,
      "shape": "spark",
      "scale": [
        {
          "at": 0,
          "value": 0.5
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0.7
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0
        }
      ]
    },
    "pierce": {
      "name": "刺突",
      "color": "#c7eaff",
      "count": 4,
      "durationMs": 240,
      "size": 8,
      "speed": 220,
      "directionDeg": 0,
      "spreadDeg": 360,
      "gravity": 0,
      "shape": "spark",
      "scale": [
        {
          "at": 0,
          "value": 0.5
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0.7
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0
        }
      ]
    },
    "heavy": {
      "name": "打撃",
      "color": "#ffc078",
      "count": 7,
      "durationMs": 240,
      "size": 8,
      "speed": 220,
      "directionDeg": 0,
      "spreadDeg": 360,
      "gravity": 0,
      "shape": "spark",
      "scale": [
        {
          "at": 0,
          "value": 0.5
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0.7
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0
        }
      ],
      "ring": {
        "durationMs": 240,
        "from": 0.3,
        "to": 1.45,
        "opacity": 0.65
      }
    },
    "critical": {
      "name": "会心",
      "color": "#ffdf74",
      "count": 10,
      "durationMs": 300,
      "size": 13,
      "speed": 220,
      "directionDeg": 0,
      "spreadDeg": 360,
      "gravity": 0,
      "shape": "spark",
      "scale": [
        {
          "at": 0,
          "value": 0.5
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0.7
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0
        }
      ],
      "ring": {
        "durationMs": 240,
        "from": 0.3,
        "to": 1.45,
        "opacity": 0.65
      }
    },
    "guard": {
      "name": "防御",
      "color": "#a9d9ff",
      "count": 4,
      "durationMs": 240,
      "size": 8,
      "speed": 220,
      "directionDeg": 0,
      "spreadDeg": 360,
      "gravity": 0,
      "shape": "spark",
      "scale": [
        {
          "at": 0,
          "value": 0.5
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0.7
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0
        }
      ],
      "ring": {
        "durationMs": 240,
        "from": 0.3,
        "to": 1.45,
        "opacity": 0.65
      }
    },
    "heal": {
      "name": "回復",
      "color": "#9df7c2",
      "count": 8,
      "durationMs": 420,
      "size": 4,
      "speed": 100,
      "directionDeg": -90,
      "spreadDeg": 70,
      "gravity": 0,
      "shape": "circle",
      "scale": [
        {
          "at": 0,
          "value": 0.5
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0.7
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0
        }
      ],
      "ring": {
        "durationMs": 300,
        "from": 0.3,
        "to": 1.45,
        "opacity": 0.65
      }
    },
    "fire": {
      "name": "炎",
      "color": "#ff945d",
      "count": 4,
      "durationMs": 240,
      "size": 8,
      "speed": 220,
      "directionDeg": 0,
      "spreadDeg": 360,
      "gravity": 0,
      "shape": "spark",
      "scale": [
        {
          "at": 0,
          "value": 0.5
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0.7
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0
        }
      ]
    },
    "ice": {
      "name": "氷",
      "color": "#aeeaff",
      "count": 4,
      "durationMs": 240,
      "size": 8,
      "speed": 220,
      "directionDeg": 0,
      "spreadDeg": 360,
      "gravity": 0,
      "shape": "spark",
      "scale": [
        {
          "at": 0,
          "value": 0.5
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0.7
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0
        }
      ]
    },
    "lightning": {
      "name": "雷",
      "color": "#e8ceff",
      "count": 4,
      "durationMs": 240,
      "size": 8,
      "speed": 220,
      "directionDeg": 0,
      "spreadDeg": 360,
      "gravity": 0,
      "shape": "spark",
      "scale": [
        {
          "at": 0,
          "value": 0.5
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0.7
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0
        }
      ]
    },
    "defeat": {
      "name": "撃破",
      "color": "#bda68b",
      "count": 8,
      "durationMs": 360,
      "size": 4,
      "speed": 80,
      "directionDeg": 90,
      "spreadDeg": 150,
      "gravity": 300,
      "shape": "square",
      "scale": [
        {
          "at": 0,
          "value": 0.5
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0.2
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0
        },
        {
          "at": 0.15,
          "value": 1
        },
        {
          "at": 1,
          "value": 0
        }
      ]
    },
    "raindrops": {
      "name": "水しぶき",
      "color": "#65d1ff",
      "count": 9,
      "durationMs": 340,
      "size": 5,
      "speed": 139,
      "directionDeg": -90,
      "spreadDeg": 100,
      "gravity": 610,
      "shape": "circle",
      "scale": [
        {
          "at": 0,
          "value": 0.5
        },
        {
          "at": 0.35,
          "value": 1
        },
        {
          "at": 1,
          "value": 0.65
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0
        },
        {
          "at": 0.12,
          "value": 1
        },
        {
          "at": 1,
          "value": 0
        }
      ]
    },
    "smoke_puffs": {
      "name": "煙幕の煙",
      "color": "#99939f",
      "count": 11,
      "durationMs": 340,
      "size": 17,
      "speed": 100,
      "directionDeg": -88,
      "spreadDeg": 138,
      "gravity": -140,
      "shape": "circle",
      "scale": [
        {
          "at": 0,
          "value": 0.5
        },
        {
          "at": 0.35,
          "value": 1
        },
        {
          "at": 1,
          "value": 0.65
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0
        },
        {
          "at": 0.12,
          "value": 1
        },
        {
          "at": 1,
          "value": 0
        }
      ]
    },
    "soot_grains": {
      "name": "尾の煤",
      "color": "#6e657a",
      "count": 9,
      "durationMs": 340,
      "size": 7,
      "speed": 75,
      "directionDeg": -90,
      "spreadDeg": 100,
      "gravity": 105,
      "shape": "circle",
      "scale": [
        {
          "at": 0,
          "value": 0.5
        },
        {
          "at": 0.35,
          "value": 1
        },
        {
          "at": 1,
          "value": 0.65
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0
        },
        {
          "at": 0.12,
          "value": 1
        },
        {
          "at": 1,
          "value": 0
        }
      ]
    },
    "wood_chips": {
      "name": "流木の木端",
      "color": "#c39659",
      "count": 5,
      "durationMs": 340,
      "size": 6,
      "speed": 88,
      "directionDeg": -90,
      "spreadDeg": 100,
      "gravity": 300,
      "shape": "square",
      "scale": [
        {
          "at": 0,
          "value": 0.5
        },
        {
          "at": 0.35,
          "value": 1
        },
        {
          "at": 1,
          "value": 0.65
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0
        },
        {
          "at": 0.12,
          "value": 1
        },
        {
          "at": 1,
          "value": 0
        }
      ]
    },
    "wick_embers": {
      "name": "灯芯の火粉",
      "color": "#ff983e",
      "count": 5,
      "durationMs": 340,
      "size": 6,
      "speed": 85,
      "directionDeg": -90,
      "spreadDeg": 100,
      "gravity": -70,
      "shape": "spark",
      "scale": [
        {
          "at": 0,
          "value": 0.5
        },
        {
          "at": 0.35,
          "value": 1
        },
        {
          "at": 1,
          "value": 0.65
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0
        },
        {
          "at": 0.12,
          "value": 1
        },
        {
          "at": 1,
          "value": 0
        }
      ]
    },
    "cleanse_release": {
      "name": "解けて落ちる状態の印",
      "color": "#b7f4e0",
      "count": 5,
      "durationMs": 340,
      "size": 5,
      "speed": 65,
      "directionDeg": 90,
      "spreadDeg": 90,
      "gravity": 480,
      "shape": "square",
      "scale": [
        {
          "at": 0,
          "value": 0.5
        },
        {
          "at": 0.35,
          "value": 1
        },
        {
          "at": 1,
          "value": 0.65
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0
        },
        {
          "at": 0.12,
          "value": 1
        },
        {
          "at": 1,
          "value": 0
        }
      ]
    },
    "ally_cast_start": {
      "name": "味方の詠唱輪",
      "color": "#94e7ff",
      "count": 4,
      "durationMs": 118,
      "size": 3,
      "speed": 28,
      "directionDeg": -90,
      "spreadDeg": 105,
      "gravity": -12,
      "shape": "square",
      "scale": [
        {
          "at": 0,
          "value": 0.8
        },
        {
          "at": 1,
          "value": 0.2
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0.82
        },
        {
          "at": 1,
          "value": 0
        }
      ],
      "ring": {
        "durationMs": 115,
        "from": 1.05,
        "to": 0.26,
        "opacity": 0.62
      }
    },
    "enemy_cast_start": {
      "name": "敵の詠唱輪",
      "color": "#ffc588",
      "count": 4,
      "durationMs": 118,
      "size": 3,
      "speed": 28,
      "directionDeg": -90,
      "spreadDeg": 105,
      "gravity": -12,
      "shape": "square",
      "scale": [
        {
          "at": 0,
          "value": 0.8
        },
        {
          "at": 1,
          "value": 0.2
        }
      ],
      "alpha": [
        {
          "at": 0,
          "value": 0.82
        },
        {
          "at": 1,
          "value": 0
        }
      ],
      "ring": {
        "durationMs": 115,
        "from": 1.05,
        "to": 0.26,
        "opacity": 0.62
      }
    }
  },
  "paths": {
    "arc": {
      "name": "弧と残像",
      "color": "#f4d49c",
      "width": 28,
      "height": 4,
      "durationMs": 300,
      "arc": -80,
      "trail": 5
    },
    "beam": {
      "name": "光線",
      "color": "#bde9ff",
      "width": 8,
      "height": 4,
      "durationMs": 260,
      "arc": 0,
      "trail": 0,
      "beam": true
    },
    "arrow": {
      "name": "弓矢の弧と残像",
      "color": "#f4d49c",
      "width": 28,
      "height": 3,
      "durationMs": 130,
      "arc": -18,
      "trail": 3
    },
    "water_rush": {
      "name": "堰からの水流",
      "color": "#64c9ed",
      "width": 48,
      "height": 10,
      "durationMs": 225,
      "arc": -12,
      "trail": 4
    },
    "soot_return": {
      "name": "跳ね返った煤玉",
      "color": "#625569",
      "width": 13,
      "height": 13,
      "durationMs": 145,
      "arc": -26,
      "trail": 2
    }
  },
  "timelines": {
    "swing": {
      "name": "振り抜き",
      "tracks": [
        {
          "kind": "synth",
          "atMs": 0,
          "profile": "swing",
          "target": "target"
        }
      ]
    },
    "bow": {
      "name": "弓の射出",
      "tracks": [
        {
          "kind": "synth",
          "atMs": 0,
          "profile": "bow",
          "target": "target"
        }
      ]
    },
    "slash": {
      "name": "斬撃",
      "tracks": [
        {
          "kind": "synth",
          "atMs": 0,
          "profile": "slash",
          "target": "target"
        },
        {
          "kind": "particles",
          "atMs": 0,
          "profile": "slash",
          "target": "target"
        }
      ]
    },
    "pierce": {
      "name": "刺突",
      "tracks": [
        {
          "kind": "synth",
          "atMs": 0,
          "profile": "pierce",
          "target": "target"
        },
        {
          "kind": "particles",
          "atMs": 0,
          "profile": "pierce",
          "target": "target"
        }
      ]
    },
    "heavy": {
      "name": "打撃",
      "tracks": [
        {
          "kind": "synth",
          "atMs": 0,
          "profile": "heavy",
          "target": "target"
        },
        {
          "kind": "particles",
          "atMs": 0,
          "profile": "heavy",
          "target": "target"
        }
      ]
    },
    "critical": {
      "name": "会心・ズバババ！ドンッ！",
      "tracks": [
        {
          "kind": "synth",
          "atMs": 0,
          "profile": "critical",
          "target": "target"
        },
        {
          "kind": "particles",
          "atMs": 0,
          "profile": "critical",
          "target": "target"
        }
      ]
    },
    "guard": {
      "name": "防御",
      "tracks": [
        {
          "kind": "synth",
          "atMs": 0,
          "profile": "guard",
          "target": "target"
        },
        {
          "kind": "particles",
          "atMs": 0,
          "profile": "guard",
          "target": "target"
        }
      ]
    },
    "heal": {
      "name": "回復",
      "tracks": [
        {
          "kind": "synth",
          "atMs": 0,
          "profile": "heal",
          "target": "target"
        },
        {
          "kind": "particles",
          "atMs": 0,
          "profile": "heal",
          "target": "target"
        }
      ]
    },
    "fire": {
      "name": "炎",
      "tracks": [
        {
          "kind": "synth",
          "atMs": 0,
          "profile": "fire",
          "target": "target"
        },
        {
          "kind": "particles",
          "atMs": 0,
          "profile": "fire",
          "target": "target"
        }
      ]
    },
    "ice": {
      "name": "氷",
      "tracks": [
        {
          "kind": "synth",
          "atMs": 0,
          "profile": "ice",
          "target": "target"
        },
        {
          "kind": "particles",
          "atMs": 0,
          "profile": "ice",
          "target": "target"
        }
      ]
    },
    "lightning": {
      "name": "雷",
      "tracks": [
        {
          "kind": "synth",
          "atMs": 0,
          "profile": "lightning",
          "target": "target"
        },
        {
          "kind": "particles",
          "atMs": 0,
          "profile": "lightning",
          "target": "target"
        }
      ]
    },
    "defeat": {
      "name": "撃破",
      "tracks": [
        {
          "kind": "synth",
          "atMs": 0,
          "profile": "defeat",
          "target": "target"
        },
        {
          "kind": "particles",
          "atMs": 0,
          "profile": "defeat",
          "target": "target"
        }
      ]
    },
    "arc_demo": {
      "name": "曲射と着弾",
      "tracks": [
        {
          "kind": "path",
          "profile": "arc",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "synth",
          "profile": "bow",
          "atMs": 0,
          "target": "source"
        },
        {
          "kind": "synth",
          "profile": "pierce",
          "atMs": 300,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "pierce",
          "atMs": 300,
          "target": "target"
        }
      ]
    },
    "beam_demo": {
      "name": "光線と連続火花",
      "tracks": [
        {
          "kind": "path",
          "profile": "beam",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "synth",
          "profile": "lightning",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "lightning",
          "atMs": 30,
          "target": "target",
          "repeat": 3,
          "intervalMs": 80
        }
      ]
    },
    "ally_attack_start": {
      "name": "味方の攻撃開始・高いパルス",
      "tracks": [
        {
          "kind": "sound",
          "atMs": 0,
          "sound": "se_chip_ally",
          "target": "target",
          "priority": 60,
          "spatial": {
            "pan": 0,
            "distance": 0
          }
        }
      ]
    },
    "enemy_attack_start": {
      "name": "敵の攻撃開始・低いパルス",
      "tracks": [
        {
          "kind": "sound",
          "atMs": 0,
          "sound": "se_chip_enemy",
          "target": "target",
          "priority": 60,
          "spatial": {
            "pan": 0,
            "distance": 0
          }
        }
      ]
    },
    "rain_hit": {
      "name": "雨呼び矢の着水",
      "tracks": [
        {
          "kind": "synth",
          "profile": "water_drop",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "raindrops",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "synth",
          "atMs": 0,
          "profile": "arrow_impact",
          "target": "target"
        }
      ]
    },
    "frost_hit": {
      "name": "霜羽の一射目",
      "tracks": [
        {
          "kind": "synth",
          "profile": "frost_snap",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "ice",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "synth",
          "atMs": 0,
          "profile": "arrow_impact",
          "target": "target"
        }
      ]
    },
    "frost_finish": {
      "name": "霜羽の二射目",
      "tracks": [
        {
          "kind": "synth",
          "profile": "frost_crack",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "ice",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "synth",
          "atMs": 0,
          "profile": "arrow_impact",
          "target": "target"
        }
      ]
    },
    "piper_call": {
      "name": "ネズミへの号令",
      "tracks": [
        {
          "kind": "synth",
          "profile": "piper_call",
          "atMs": 0,
          "target": "target"
        }
      ]
    },
    "piper_signal": {
      "name": "合図笛",
      "tracks": [
        {
          "kind": "synth",
          "profile": "piper_signal",
          "atMs": 0,
          "target": "target"
        }
      ]
    },
    "rat_run": {
      "name": "号令に応じる足音",
      "tracks": [
        {
          "kind": "synth",
          "profile": "rat_feet",
          "atMs": 0,
          "target": "target"
        }
      ]
    },
    "smoke_screen": {
      "name": "煙幕の噴出",
      "tracks": [
        {
          "kind": "synth",
          "profile": "smoke_hiss",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "smoke_puffs",
          "atMs": 0,
          "target": "target"
        }
      ]
    },
    "soot_gather": {
      "name": "煤玉の予告",
      "tracks": [
        {
          "kind": "synth",
          "profile": "soot_scrape",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "soot_grains",
          "atMs": 0,
          "target": "target"
        }
      ]
    },
    "soot_return": {
      "name": "煤玉返し",
      "tracks": [
        {
          "kind": "synth",
          "profile": "log_light",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "soot_grains",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "path",
          "profile": "soot_return",
          "atMs": 0,
          "target": "target"
        }
      ]
    },
    "soot_wash": {
      "name": "煤を洗い落とす",
      "tracks": [
        {
          "kind": "synth",
          "profile": "water_drop",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "raindrops",
          "atMs": 0,
          "target": "target"
        }
      ]
    },
    "dam_first": {
      "name": "流木一本",
      "tracks": [
        {
          "kind": "synth",
          "profile": "log_light",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "wood_chips",
          "atMs": 0,
          "target": "target"
        }
      ]
    },
    "dam_second": {
      "name": "流木二本",
      "tracks": [
        {
          "kind": "synth",
          "profile": "log_heavy",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "wood_chips",
          "atMs": 0,
          "target": "target"
        }
      ]
    },
    "dam_break": {
      "name": "流木が崩れる",
      "tracks": [
        {
          "kind": "synth",
          "profile": "log_light",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "wood_chips",
          "atMs": 0,
          "target": "target"
        }
      ]
    },
    "dam_rush": {
      "name": "濁流",
      "tracks": [
        {
          "kind": "synth",
          "profile": "dam_surge",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "raindrops",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "path",
          "profile": "water_rush",
          "atMs": 0,
          "target": "target"
        }
      ]
    },
    "wick_ignite": {
      "name": "灯芯に着火",
      "tracks": [
        {
          "kind": "synth",
          "profile": "wick_spark",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "wick_embers",
          "atMs": 0,
          "target": "target"
        }
      ]
    },
    "ally_cast_start": {
      "name": "味方の詠唱開始",
      "tracks": [
        {
          "kind": "synth",
          "profile": "ally_cast_start",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "ally_cast_start",
          "atMs": 0,
          "target": "target"
        }
      ]
    },
    "enemy_cast_start": {
      "name": "敵の詠唱開始",
      "tracks": [
        {
          "kind": "synth",
          "profile": "enemy_cast_start",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "enemy_cast_start",
          "atMs": 0,
          "target": "target"
        }
      ]
    },
    "ally_attack_cast_start": {
      "name": "味方の攻撃詠唱",
      "tracks": [
        {
          "kind": "synth",
          "profile": "ally_cast_start",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "ally_cast_start",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "synth",
          "profile": "attack_spell_charge",
          "atMs": 0,
          "target": "target"
        }
      ]
    },
    "enemy_attack_cast_start": {
      "name": "敵の攻撃詠唱",
      "tracks": [
        {
          "kind": "synth",
          "profile": "enemy_cast_start",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "particles",
          "profile": "enemy_cast_start",
          "atMs": 0,
          "target": "target"
        },
        {
          "kind": "synth",
          "profile": "attack_spell_charge",
          "atMs": 0,
          "target": "target"
        }
      ]
    }
  },
  "bindings": {
    "swing": "swing",
    "bow": "bow",
    "slash": "slash",
    "pierce": "pierce",
    "heavy": "heavy",
    "critical": "critical",
    "guard": "guard",
    "heal": "heal",
    "fire": "fire",
    "ice": "ice",
    "lightning": "lightning",
    "defeat": "defeat",
    "ally_attack_start": "ally_attack_start",
    "enemy_attack_start": "enemy_attack_start",
    "ally_cast_start": "ally_cast_start",
    "enemy_cast_start": "enemy_cast_start",
    "ally_attack_cast_start": "ally_attack_cast_start",
    "enemy_attack_cast_start": "enemy_attack_cast_start"
  },
  "materials": {
    "flesh": "material_flesh",
    "metal": "material_metal",
    "shield": "material_shield",
    "stone": "material_stone",
    "wood": "material_wood",
    "water": "material_water"
  },
  "materialSprites": {
    "construct": "metal",
    "skeleton": "stone",
    "slime": "water",
    "monster_guard_2": "stone",
    "monster_guard_2_elite": "stone",
    "monster_battlefield_bonebeast": "stone",
    "monster_kagaribi_ash_guard": "stone",
    "monster_kagaribi_chain_bone": "stone",
    "monster_kagaribi_patrol_guard": "stone",
    "monster_kagaribi_ossuary_bone": "stone",
    "monster_kagaribi_ossuary_remnant": "stone"
  },
  "mixer": {
    "maxSynthVoices": 24,
    "maxRecordedVoices": 8,
    "duckGain": 0.64,
    "duckHoldMs": 70,
    "duckReleaseMs": 120,
    "duckPriority": 70,
    "compressor": {
      "threshold": -6,
      "knee": 8,
      "ratio": 8,
      "attack": 0.003,
      "release": 0.12
    }
  }
};
