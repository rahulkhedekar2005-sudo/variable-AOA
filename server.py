from flask import Flask, request, jsonify
from flask_cors import CORS

import numpy as np
from scipy.linalg import eigh

app = Flask(__name__)
CORS(app)

# =====================================================
# SYSTEM PARAMETERS
# =====================================================

NUM_ANTENNAS = 4
NUM_SAMPLES = 256

ROWS = 2
COLS = 2

D = 0.5

ELEVATION_DEG = 35
EL = np.radians(ELEVATION_DEG)

# =====================================================
# 2x2 URA POSITIONS
# =====================================================

positions = []

for r in range(ROWS):
    for c in range(COLS):
        positions.append([
            r * D,
            c * D
        ])

positions = np.array(positions)

# =====================================================
# MUSIC API
# =====================================================

@app.route("/music", methods=["POST"])
def music():

    data = request.get_json()

    jammer_angle = float(
        data["angle"]
    )

    az = np.radians(
        jammer_angle
    )

    # -------------------------------------------------
    # TRUE STEERING VECTOR
    # -------------------------------------------------

    kx = np.cos(EL) * np.cos(az)
    ky = np.cos(EL) * np.sin(az)

    steering_vector = []

    for pos in positions:

        x = pos[0]
        y = pos[1]

        phase = -2j * np.pi * (
            x * kx +
            y * ky
        )

        steering_vector.append(
            np.exp(phase)
        )

    steering_vector = np.array(
        steering_vector
    )

    # -------------------------------------------------
    # JAMMER SIGNAL
    # -------------------------------------------------

    t = np.arange(NUM_SAMPLES)

    signal = np.exp(
        1j *
        2 *
        np.pi *
        0.05 *
        t
    )

    # -------------------------------------------------
    # RECEIVED SIGNAL
    # -------------------------------------------------

    received_signal = np.outer(
        steering_vector,
        signal
    )

    # -------------------------------------------------
    # THERMAL NOISE
    # -------------------------------------------------

    thermal_noise = 0.20 * (
        np.random.randn(
            NUM_ANTENNAS,
            NUM_SAMPLES
        )
        +
        1j *
        np.random.randn(
            NUM_ANTENNAS,
            NUM_SAMPLES
        )
    )

    # -------------------------------------------------
    # IMPULSIVE NOISE
    # -------------------------------------------------

    impulsive_noise = np.zeros(
        (
            NUM_ANTENNAS,
            NUM_SAMPLES
        ),
        dtype=complex
    )

    mask = np.random.rand(
        NUM_ANTENNAS,
        NUM_SAMPLES
    ) < 0.03

    impulsive_noise[mask] = (

        3 *
        np.random.randn(
            np.sum(mask)
        )

        +

        1j *
        3 *
        np.random.randn(
            np.sum(mask)
        )
    )

    # -------------------------------------------------
    # PHASE NOISE
    # -------------------------------------------------

    phase_noise = np.cumsum(
        0.02 *
        np.random.randn(
            NUM_SAMPLES
        )
    )

    for m in range(NUM_ANTENNAS):

        received_signal[m, :] *= np.exp(
            1j * phase_noise
        )

    # -------------------------------------------------
    # MULTIPATH FADING
    # -------------------------------------------------

    fading = (

        1

        +

        0.25 *

        np.sin(
            2 *
            np.pi *
            np.arange(
                NUM_SAMPLES
            )
            /
            80
        )

        +

        0.10 *

        np.random.randn(
            NUM_SAMPLES
        )
    )

    received_signal *= fading

    # -------------------------------------------------
    # ADD NOISE
    # -------------------------------------------------

    received_signal += thermal_noise
    received_signal += impulsive_noise

    # -------------------------------------------------
    # COVARIANCE MATRIX
    # -------------------------------------------------

    R = (
        received_signal
        @
        received_signal.conj().T
    ) / NUM_SAMPLES

    # -------------------------------------------------
    # EIGEN DECOMPOSITION
    # -------------------------------------------------

    eigenvalues, eigenvectors = eigh(R)

    noise_subspace = eigenvectors[:, :-1]

    # -------------------------------------------------
    # MUSIC SCAN
    # -------------------------------------------------

    scan_angles = np.linspace(
        0,
        90,
        361
    )

    music_spectrum = []

    for angle in scan_angles:

        az_scan = np.radians(
            angle
        )

        kx = np.cos(EL) * np.cos(az_scan)
        ky = np.cos(EL) * np.sin(az_scan)

        a = []

        for pos in positions:

            x = pos[0]
            y = pos[1]

            phase = -2j * np.pi * (
                x * kx +
                y * ky
            )

            a.append(
                np.exp(phase)
            )

        a = np.array(a).reshape(
            -1,
            1
        )

        denominator = (

            a.conj().T
            @
            noise_subspace
            @
            noise_subspace.conj().T
            @
            a
        )

        p_music = 1 / np.abs(
            denominator
        )

        music_spectrum.append(
            float(
                p_music[0, 0]
            )
        )

    estimated_angle = float(
        scan_angles[
            np.argmax(
                music_spectrum
            )
        ]
    )

    return jsonify({

        "scan_angles":
            scan_angles.tolist(),

        "music_spectrum":
            music_spectrum,

        "estimated_angle":
            estimated_angle,

        "antenna1":
            received_signal[0].real.tolist(),

        "antenna2":
            received_signal[1].real.tolist(),

        "antenna3":
            received_signal[2].real.tolist(),

        "antenna4":
            received_signal[3].real.tolist()
    })


# =====================================================
# START SERVER
# =====================================================

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )