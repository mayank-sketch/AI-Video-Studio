
'use strict';


// ==============================
// APPLICATION STATE
// ==============================

const $ = id => document.getElementById(id);

const video = $('video');

const media = [];

let active = null;

let previewing = false;

let frame = null;


// ==============================
// HELPER FUNCTIONS
// ==============================

const clamp = (n, min, max) =>
    Math.min(max, Math.max(min, n));


const ready = () =>
    active &&
    !video.error &&
    video.readyState >= 1 &&
    Number.isFinite(video.duration) &&
    video.duration > 0;


// Convert seconds into readable time

function formatTime(s, precise = false) {

    if (!Number.isFinite(s)) {
        s = 0;
    }

    const cs = Math.floor(
        Math.max(0, s) * 100 + 1e-8
    );

    const whole = Math.floor(cs / 100);

    const pad = n => String(n).padStart(2, '0');

    const h = Math.floor(whole / 3600);

    const m = Math.floor(whole % 3600 / 60);

    return (h ? pad(h) + ':' : '') +
        pad(m) + ':' +
        pad(whole % 60) +
        (precise ? '.' + pad(cs % 100) : '');

}


// Display status messages

function status(message) {

    $('status').textContent = message;

}


// ==============================
// MEDIA LIBRARY
// ==============================

function renderLibrary() {

    $('library').replaceChildren();

    for (const item of media) {

        const button = document.createElement('button');

        button.className =
            'media' + (item === active ? ' active' : '');

        button.textContent = item.file.name;

        button.setAttribute(
            'aria-pressed',
            String(item === active)
        );

        const detail = document.createElement('small');

        detail.textContent =
            (item.file.size / 1048576).toFixed(1) + ' MB';

        button.append(detail);

        button.addEventListener('click', () => {

            selectMedia(item);

        });

        $('library').append(button);

    }

}


// Import multiple video files

$('files').addEventListener('change', event => {

    const added = Array.from(event.target.files).map(file => ({

        file: file,

        url: URL.createObjectURL(file),

        start: 0,

        end: null

    }));

    media.push(...added);

    if (added.length) {

        selectMedia(added[0]);

    }

    event.target.value = '';

});


// Select a video from the media library

function selectMedia(item) {

    stopPreview();

    video.pause();

    active = item;

    renderLibrary();

    $('empty').hidden = true;

    $('name').textContent = item.file.name;

    $('size').textContent =
        (item.file.size / 1048576).toFixed(2) + ' MB';

    $('resolution').textContent = '—';

    setEnabled(false);

    $('clock').textContent = '00:00 / 00:00';

    $('percent').textContent = '0.0%';

    $('progress').value = 0;

    $('selection').style.width = '0%';

    $('playhead').style.left = '0%';

    for (const id of ['start', 'end', 'startRange', 'endRange']) {

        $(id).max = 0;

        $(id).value = 0;

    }

    for (const id of ['original', 'selected', 'excluded']) {

        $(id).textContent = '00:00.00';

    }

    $('ruler').replaceChildren();

    $('trimStatus').textContent = 'Loading media…';

    status('Loading video…');

    video.src = item.url;

    video.load();

}


// Enable or disable editing controls

function setEnabled(enabled) {

    $('progress').disabled = !enabled;

    $('trimControls').disabled = !enabled;

    $('timelineControls').disabled = !enabled;

    $('track').setAttribute(
        'aria-disabled',
        String(!enabled)
    );

}


// ==============================
// VIDEO METADATA
// ==============================

function metadata() {

    if (!ready()) {
        return;
    }

    const d = video.duration;

    const gap = Math.min(0.1, d);

    active.start = clamp(

        active.start,

        0,

        d - gap

    );

    active.end = clamp(

        active.end ?? d,

        Math.min(d, active.start + gap),

        d

    );


    // Configure trimming inputs

    for (const id of ['start', 'end', 'startRange', 'endRange']) {

        $(id).max = d;

    }


    // Display video resolution

    $('resolution').textContent =
        video.videoWidth + ' × ' + video.videoHeight;

    $('track').setAttribute(
        'aria-valuemax',
        String(d)
    );


    // Generate timeline ruler

    $('ruler').replaceChildren();

    for (let i = 0; i <= 4; i++) {

        const tick = document.createElement('span');

        tick.textContent = formatTime(d * i / 4);

        $('ruler').append(tick);

    }


    // Enable controls

    setEnabled(true);

    video.playbackRate = Number($('speed').value);

    renderTrim();

    updateProgress();

    status('Video ready.');

    $('trimStatus').textContent =
        'Select the portion to keep.';

}


video.addEventListener('loadedmetadata', metadata);

video.addEventListener('durationchange', metadata);


// ==============================
// VIDEO PROGRESS
// ==============================

function updateProgress() {

    if (!ready()) {
        return;
    }

    const p = clamp(

        video.currentTime / video.duration * 100,

        0,

        100

    );

    $('progress').value = p;

    $('percent').textContent =
        p.toFixed(1) + '%';

    $('clock').textContent =
        formatTime(video.currentTime) +
        ' / ' +
        formatTime(video.duration);

    $('playhead').style.left = p + '%';

    $('track').setAttribute(
        'aria-valuenow',
        String(video.currentTime)
    );

    $('track').setAttribute(
        'aria-valuetext',
        formatTime(video.currentTime)
    );

}


// ==============================
// SEEKING
// ==============================

function seek(time) {

    if (!ready()) {
        return;
    }

    video.currentTime = clamp(

        time,

        previewing ? active.start : 0,

        previewing ? active.end : video.duration

    );

    updateProgress();

}


// ==============================
// PLAYBACK CONTROLS
// ==============================

function play() {

    if (!ready()) {
        return;
    }

    if (

        previewing &&

        (
            video.currentTime < active.start ||
            video.currentTime >= active.end
        )

    ) {

        video.currentTime = active.start;

    }

    video.play().catch(error => {

        if (error.name !== 'AbortError') {

            stopPreview();

            status('Playback failed: ' + error.message);

        }

    });

}


// Toggle play and pause

function togglePlay() {

    if (video.paused) {

        play();

    } else {

        video.pause();

    }

}


// Play button

$('play').onclick = play;


// Pause button

$('pause').onclick = () => {

    video.pause();

};


// Backward 10 seconds

$('back').onclick = () => {

    seek(video.currentTime - 10);

};


// Forward 10 seconds

$('forward').onclick = () => {

    seek(video.currentTime + 10);

};


// Restart video

$('restart').onclick = () => {

    stopPreview();

    seek(0);

    play();

};


// Progress bar seeking

$('progress').oninput = () => {

    if (ready()) {

        seek(

            Number($('progress').value) /
            100 *
            video.duration

        );

    }

};


// ==============================
// INTERACTIVE TIMELINE
// ==============================

$('track').addEventListener('pointerdown', event => {

    if (!ready()) {
        return;
    }

    const rect = $('track').getBoundingClientRect();

    const position =

        (event.clientX - rect.left) / rect.width;

    seek(position * video.duration);

});


// Timeline keyboard navigation

$('track').addEventListener('keydown', event => {

    if (!ready()) {
        return;
    }

    const actions = {

        ArrowLeft: () =>
            seek(video.currentTime - 1),

        ArrowRight: () =>
            seek(video.currentTime + 1),

        Home: () =>
            seek(0),

        End: () =>
            seek(video.duration)

    };

    if (actions[event.key]) {

        event.preventDefault();

        event.stopPropagation();

        actions[event.key]();

    }

});


// ==============================
// TRIMMING DISPLAY
// ==============================

function renderTrim() {

    if (!ready() || active.end === null) {
        return;
    }

    const d = video.duration;


    // Synchronise start controls

    for (const id of ['start', 'startRange']) {

        $(id).value = active.start;

    }


    // Synchronise end controls

    for (const id of ['end', 'endRange']) {

        $(id).value = active.end;

    }


    // Display durations

    $('original').textContent =
        formatTime(d, true);

    $('selected').textContent =
        formatTime(active.end - active.start, true);

    $('excluded').textContent =
        formatTime(
            d - (active.end - active.start),
            true
        );


    // Update selected timeline portion

    $('selection').style.left =
        100 * active.start / d + '%';

    $('selection').style.width =
        100 * (active.end - active.start) / d + '%';

}


// ==============================
// TRIMMING BOUNDARIES
// ==============================

function setBoundary(which, value) {

    if (!ready() || !Number.isFinite(value)) {
        return;
    }

    stopPreview();

    const gap = Math.min(0.1, video.duration);

    if (which === 'start') {

        active.start = clamp(

            value,

            0,

            Math.max(0, active.end - gap)

        );

    } else {

        active.end = clamp(

            value,

            Math.min(
                video.duration,
                active.start + gap
            ),

            video.duration

        );

    }

    renderTrim();

    $('trimStatus').textContent =
        'Selection updated.';

}


// Connect number inputs and range sliders

for (const which of ['start', 'end']) {

    $(which).addEventListener('change', () => {

        const value = $(which).valueAsNumber;

        if (Number.isFinite(value)) {

            setBoundary(which, value);

        } else {

            renderTrim();

        }

    });

    $(which + 'Range').oninput = () => {

        setBoundary(

            which,

            Number($(which + 'Range').value)

        );

    };

}


// Set start at current playback position

$('setStart').onclick = () => {

    setBoundary('start', video.currentTime);

};


// Set end at current playback position

$('setEnd').onclick = () => {

    setBoundary('end', video.currentTime);

};


// ==============================
// TRIM PREVIEW MONITORING
// ==============================

function cancelMonitor() {

    if (frame !== null) {

        cancelAnimationFrame(frame);

    }

    frame = null;

}


// Stop trim preview

function stopPreview() {

    if (previewing) {

        previewing = false;

        video.pause();

        $('trimStatus').textContent =
            'Preview stopped.';

    }

    cancelMonitor();

    $('stop').disabled = true;

}


// Check selected end boundary

function checkBoundary() {

    if (

        previewing &&

        ready() &&

        !video.seeking &&

        video.currentTime >= active.end

    ) {

        stopPreview();

        video.currentTime = active.end;

        updateProgress();

        $('trimStatus').textContent =
            'Trim preview completed.';

    }

}


// Monitor trim preview

function monitor() {

    frame = null;

    checkBoundary();

    if (previewing && !video.paused) {

        frame = requestAnimationFrame(monitor);

    }

}


// ==============================
// PREVIEW TRIMMED VIDEO
// ==============================

$('preview').onclick = () => {

    if (!ready()) {
        return;
    }

    stopPreview();

    video.pause();

    previewing = true;

    $('stop').disabled = false;

    video.currentTime = active.start;

    updateProgress();

    $('trimStatus').textContent =
        'Previewing selected clip…';

    play();

};


// Stop preview button

$('stop').onclick = stopPreview;


// Reset trim button

$('reset').onclick = () => {

    if (!ready()) {
        return;
    }

    stopPreview();

    active.start = 0;

    active.end = video.duration;

    renderTrim();

    $('trimStatus').textContent =
        'Full video selected.';

};


// Monitor playback

video.addEventListener('playing', () => {

    cancelMonitor();

    if (previewing) {

        frame = requestAnimationFrame(monitor);

    }

});


video.addEventListener('pause', () => {

    if (video.paused) {

        cancelMonitor();

    }

});


// Update playback and check trim boundary

for (const event of ['timeupdate', 'seeked', 'ended']) {

    video.addEventListener(event, () => {

        checkBoundary();

        updateProgress();

    });

}


// ==============================
// VOLUME CONTROLS
// ==============================

function updateVolume() {

    const p = video.muted
        ? 0
        : Math.round(video.volume * 100);

    $('volume').value = p;

    $('volumeText').textContent = p + '%';

    $('mute').textContent =
        p === 0 ? 'Unmute' : 'Mute';

}


// Set volume

function setVolume(v) {

    video.volume = clamp(v, 0, 100) / 100;

    video.muted = false;

    updateVolume();

}


// Toggle mute

function toggleMute() {

    if (video.muted || video.volume === 0) {

        if (video.volume === 0) {

            video.volume = 1;

        }

        video.muted = false;

    } else {

        video.muted = true;

    }

    updateVolume();

}


// Volume slider

$('volume').oninput = () => {

    setVolume(Number($('volume').value));

};


// Mute button

$('mute').onclick = toggleMute;


// Synchronise volume

video.addEventListener('volumechange', updateVolume);


// ==============================
// PLAYBACK SPEED
// ==============================

$('speed').onchange = () => {

    video.playbackRate =
        Number($('speed').value);

};


// ==============================
// FULLSCREEN
// ==============================

async function fullscreen() {

    try {

        if (document.fullscreenElement) {

            await document.exitFullscreen();

        } else {

            await $('player').requestFullscreen();

        }

    } catch (error) {

        status('Fullscreen unavailable.');

    }

}


$('fullscreen').onclick = fullscreen;


document.addEventListener('fullscreenchange', () => {

    $('fullscreen').textContent =

        document.fullscreenElement

        ? 'Exit fullscreen'

        : 'Fullscreen';

});


// ==============================
// KEYBOARD SHORTCUTS
// ==============================

document.addEventListener('keydown', event => {

    if (

        event.target.matches(
            'input, select, textarea, [contenteditable=true]'
        ) ||

        event.ctrlKey ||

        event.altKey ||

        event.metaKey ||

        (
            event.key === ' ' &&
            event.target.matches('button')
        )

    ) {

        return;

    }

    const key = event.key.toLowerCase();

    const actions = {

        ' ': togglePlay,

        k: togglePlay,

        arrowleft: () =>
            seek(video.currentTime - 10),

        arrowright: () =>
            seek(video.currentTime + 10),

        arrowup: () =>
            setVolume(
                (video.muted ? 0 : video.volume * 100) + 5
            ),

        arrowdown: () =>
            setVolume(
                (video.muted ? 0 : video.volume * 100) - 5
            ),

        m: toggleMute,

        f: fullscreen,

        i: () =>
            setBoundary('start', video.currentTime),

        o: () =>
            setBoundary('end', video.currentTime)

    };

    if (actions[key]) {

        event.preventDefault();

        if (!event.repeat || key.startsWith('arrow')) {

            actions[key]();

        }

    }

});


// ==============================
// ERROR HANDLING
// ==============================

video.addEventListener('error', () => {

    stopPreview();

    setEnabled(false);

    status(
        'Cannot load this video. Try a browser-supported MP4.'
    );

    $('trimStatus').textContent =
        'Media unavailable.';

});


// ==============================
// MEMORY MANAGEMENT
// ==============================

window.addEventListener('pagehide', event => {

    if (!event.persisted) {

        for (const item of media) {

            URL.revokeObjectURL(item.url);

        }

    }

});


// ==============================
// INITIALISE APPLICATION
// ==============================

updateVolume();
