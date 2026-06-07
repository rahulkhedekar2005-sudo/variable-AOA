// =====================================
// SLIDER
// =====================================

const slider =
document.getElementById(
    'jammerSlider'
);

// =====================================
// UPDATE SYSTEM
// =====================================

async function updateSystem(){

    try{

        // -----------------------------
        // GET ANGLE
        // -----------------------------

        const jammerAngle =
        parseFloat(slider.value);

        // -----------------------------
        // UPDATE TEXT
        // -----------------------------

        document.getElementById(
            'jammerValue'
        ).innerHTML =
        jammerAngle;

        document.getElementById(
            'actualAngle'
        ).innerHTML =
        jammerAngle;

        // -----------------------------
        // UPDATE 3D JAMMER
        // -----------------------------

        window.updateJammer3D(
            jammerAngle
        );

        // -----------------------------
        // SEND TO PYTHON
        // -----------------------------

        const response =
        await fetch(

            'http://127.0.0.1:5000/music',

            {

                method:'POST',

                headers:{
                    'Content-Type':
                    'application/json'
                },

                body:JSON.stringify({

                    angle:jammerAngle
                })
            }
        );

        // -----------------------------
        // RECEIVE DATA
        // -----------------------------

        const data =
        await response.json();

        console.log(data);

        // -----------------------------
        // ESTIMATED ANGLE
        // -----------------------------

        document.getElementById(
            'estimatedAngle'
        ).innerHTML =

            data.estimated_angle
            .toFixed(2);

        // -----------------------------
        // CONVERT TO dB
        // -----------------------------

        const spectrumDB =
        data.music_spectrum.map(

            value =>

            10 *
            Math.log10(value)
        );

        // -----------------------------
        // CREATE GRAPH
        // -----------------------------

        const trace = {

            x:data.scan_angles,

            y:spectrumDB,

            type:'scatter',

            mode:'lines',

            line:{

                color:'cyan',

                width:3
            }
        };

        const layout = {

            title:
            'MUSIC AoA Spectrum',

            paper_bgcolor:'#111',

            plot_bgcolor:'#111',

            font:{
                color:'white'
            },

            xaxis:{

                title:
                'Angle (Degrees)'
            },

            yaxis:{

                title:
                'Spectrum Power (dB)'
            },

            shapes:[

                {

                    type:'line',

                    x0:data.estimated_angle,
                    x1:data.estimated_angle,

                    y0:Math.min(
                        ...spectrumDB
                    ),

                    y1:Math.max(
                        ...spectrumDB
                    ),

                    line:{

                        color:'red',

                        width:3,

                        dash:'dash'
                    }
                }
            ]
        };

        // -----------------------------
        // DRAW GRAPH
        // -----------------------------

        Plotly.react(

            'musicPlot',

            [trace],

            layout,

            {

                responsive:true,

                displayModeBar:false
            }
        );

    }

    catch(error){

        console.error(error);
    }
}

// =====================================
// SLIDER EVENT
// =====================================

slider.addEventListener(

    'input',

    updateSystem
);

// =====================================
// INITIAL START
// =====================================

updateSystem();