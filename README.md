
# AI Video Studio

AI Video Studio is a local, non-destructive video editing
frontend prototype built using HTML, CSS and JavaScript.

The project is the first phase of a planned AI-powered
video editing platform that will allow users to edit
videos through natural language instructions.

## Features

- Import multiple local video files.
- Interactive media library.
- Play, pause and restart controls.
- Forward and backward 10-second seeking.
- Real-time video progress tracking.
- Volume adjustment and mute controls.
- Variable playback speed.
- Fullscreen video preview.
- Interactive editing timeline.
- Video trimming with start and end points.
- Trimmed video preview.
- Individual trimming settings for each video.
- Video resolution and file size inspection.
- Keyboard shortcuts.
- Responsive dark-themed interface.
- Non-destructive editing.

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- HTML5 Media API
- Fullscreen API
- Git and GitHub

## Project Structure

    AI-Video-Studio/
    ├── index.html
    ├── style.css
    ├── script.js
    ├── README.md
    └── .gitignore

## Getting Started

1. Clone or download this repository.
2. Open the project folder in Visual Studio Code.
3. Open index.html in a modern web browser.
4. Alternatively, use the VS Code Live Server extension.
5. Import a browser-supported video file.
6. Use the playback and trimming controls to preview edits.

No additional dependencies or API keys are required.

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Space / K | Play or pause |
| Left Arrow | Seek backward 10 seconds |
| Right Arrow | Seek forward 10 seconds |
| Up Arrow | Increase volume |
| Down Arrow | Decrease volume |
| M | Mute or unmute |
| F | Toggle fullscreen |
| I | Set trimming start point |
| O | Set trimming end point |

When the timeline itself has keyboard focus, the left
and right arrow keys seek by one second. Home and End
seek to the beginning and end of the permitted range.

## Non-Destructive Editing

The original video files remain unchanged.

Editing operations are represented through structured
media objects containing the selected start and end
timestamps.

## Current Limitations

- Videos are processed locally within the browser.
- Editing settings are stored only during the current session.
- The timeline supports one active video track.
- Trimmed video previews are not frame accurate.
- Video rendering and export are not yet implemented.
- Artificial intelligence integration is planned for a
  future development phase.

## Future Roadmap

- React and TypeScript migration.
- Node.js and Express.js backend.
- Database integration.
- FFmpeg video processing and rendering.
- Multi-track editing timeline.
- Undo and redo functionality.
- Speech-to-text integration.
- Automatic subtitle generation.
- AI-powered natural language video editing.
- Cloud storage and background processing.
- Testing, deployment and performance optimisation.

## Project Status

Version 0.1.0 - Frontend Prototype

Phase 1: Web Development Fundamentals.

## Author

Mayank Bhardwaj
