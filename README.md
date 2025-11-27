# YouTube Shorts AI Creator

Transform football videos into engaging YouTube Shorts using AI-powered video editing.

## Features

### Current Features (UI/UX Complete)

- **Modern Video Editor Interface**: Clean, professional UI inspired by VN Editor and Canva
- **Video Upload**: Drag-and-drop interface for uploading football videos
- **Video Preview**: Portrait-mode video player optimized for YouTube Shorts (9:16 aspect ratio)
- **Timeline Controls**: Visual timeline with trimming and splitting controls
- **Video Settings**:
  - Aspect ratio selection (9:16, 16:9, 1:1, 4:5)
  - Quality settings (4K, 1080p, 720p, 480p)
  - Video adjustments (brightness, contrast, saturation)
- **Metadata Editor**: Add titles, descriptions, and hashtags
- **Export Options**: Download processed videos

### Upcoming Features (To Be Implemented)

- **AI-Powered Analysis**:
  - Automatically detect best moments in football videos
  - Identify goals, saves, skills, and exciting plays
  - Smart trimming based on action detection
- **AI Content Generation**:
  - Auto-generate engaging titles
  - Create compelling descriptions
  - Suggest trending hashtags
  - Generate eye-catching thumbnails

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd youtube-short-ai
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
youtube-short-ai/
├── app/
│   ├── page.tsx          # Main video editor interface
│   ├── layout.tsx        # Root layout with metadata
│   └── globals.css       # Global styles and theme
├── components/
│   └── ui/               # Reusable UI components (shadcn/ui)
├── lib/
│   └── utils.ts          # Utility functions
└── public/               # Static assets
```

## UI Components

The application features a three-column layout:

### Left Sidebar
- **Upload Section**: Drag-and-drop video upload
- **AI Features Panel**: Future ML/AI capabilities (currently placeholders)
- **Project Stats**: Video duration, format, and quality info

### Center Panel
- **Video Preview**: Portrait-mode video player with 9:16 aspect ratio
- **Video Controls**: Play/pause, timeline scrubber, trim tools
- **Timeline Editor**: Visual timeline with split and trim functionality

### Right Sidebar
- **Video Settings**: Format, quality, and adjustment controls
- **Metadata Editor**: Title, description, and hashtag inputs
- **Export Panel**: Download and generate options

## Development Roadmap

### Phase 1: UI/UX Foundation ✅ (Complete)
- [x] NextJS project setup
- [x] Modern video editor interface
- [x] Upload component
- [x] Video preview and player
- [x] Timeline controls
- [x] Settings panels
- [x] Export options

### Phase 2: Video Processing (Upcoming)
- [ ] Implement video upload functionality
- [ ] Video player with controls
- [ ] Trimming and splitting logic
- [ ] Aspect ratio conversion
- [ ] Video export/download

### Phase 3: AI/ML Integration (Future)
- [ ] Video analysis for best moments
- [ ] Action detection (goals, saves, etc.)
- [ ] AI title generation
- [ ] Hashtag suggestions
- [ ] Thumbnail generation

## Design Inspiration

The UI is inspired by professional video editing platforms:
- **VN Editor**: Clean interface, intuitive controls
- **Canva**: Modern design, gradient accents, card-based layout
- **Professional color scheme**: Purple and blue gradients for primary actions, green for export

## Contributing

This project is currently in active development. Stay tuned for contribution guidelines!

## License

[Add your license here]
