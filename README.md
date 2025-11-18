# AI Watermark Detector

## Features & Routes

- **Route**: `/` (Homepage)
- **Feature**: Single-page application that detects AI watermarks in pasted text
- **Functionality**:
  - Large textarea for pasting text from ChatGPT or other AI sources
  - Real-time detection of hidden watermarks and special characters
  - Highlights detected watermarks with yellow background and rounded borders
  - Shows Unicode values for each detected character
  - Displays detailed information about each watermark type and position
  - Shows success message when no watermarks are detected
- **Theme Support**: Dark mode by default with theme toggle button in header
- **Theme Support**: Dark mode by default with dropdown theme menu (Dark/Light/System)
- **Text Formatting**: Preserves original line breaks and formatting in processed text
- **Fixed Layout**: Textarea maintains fixed rectangular shape with scrollable content
- **Detection Filters**: Dropdown next to Execute with per-watermark switches to choose which characters to detect
- **Tabs**: View Original, Highlighted, and Cleaned versions
- **Normalization**: Options for NFKC, ASCII quotes/dashes, strip zero-widths
- **Export**: Copy cleaned text or download as .txt
- **Density**: Intensity badge with progress bar and stats summary
- **Keyboard**: Ctrl+Enter to Execute, Esc to Reset
