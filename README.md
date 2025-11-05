# Cushion Mockup Generator

A professional Next.js application that transforms your designs into realistic cushion mockups with advanced editing capabilities. Perfect for designers, artists, and businesses looking to showcase their products professionally.

## 🌟 Features

### Core Functionality
- 🖼️ **Smart Upload**: Click-to-upload with automatic mockup generation
- 🎨 **Realistic Rendering**: Canvas-based mockup generation with fabric integration
- 📱 **Responsive Design**: Works seamlessly across all devices
- ⬇️ **High-Quality Export**: Download mockups as PNG images

### Advanced Controls
- 🔄 **Visual Resize Mode**: Drag corner handles to resize your design interactively
- 🖱️ **Drag & Position**: Click and drag to reposition your design on the cushion
- 📏 **Precision Controls**: Fine-tune with sliders for scale, position, and effects
- 🎭 **Blend Modes**: Multiple blend modes (Multiply default for realistic fabric look)
- 💡 **Brightness/Contrast**: Adjust lighting to match the cushion perfectly
- 👁️ **Opacity Control**: Make designs semi-transparent for subtle effects

### User Experience
- ⚡ **Auto-Generation**: Mockups generate instantly upon image upload
- 🎯 **Intuitive Interface**: Toggle between drag-to-move and resize modes
- 💡 **Smart Defaults**: Multiply blend mode for professional-looking results
- 🖼️ **Base Preview**: See the cushion base before uploading your design

## 🚀 Live Demo

Visit the live application: [Cushion Mockup Generator](https://your-deployed-url.vercel.app)

## 📖 How to Use

1. **Upload Your Design**: Click on the cushion or "Choose Image" button to upload your design
2. **Auto-Generation**: Watch as your design is automatically placed on the cushion
3. **Customize**: Use the control panel to adjust your design:
   - Toggle **Visual Resize Mode** to drag corner handles
   - **Drag** the canvas to reposition your design
   - Adjust **scale, blend mode, opacity, brightness, and contrast**
4. **Download**: Click "Download Mockup" to save your creation

## 🛠️ Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript for type safety
- **Styling**: Tailwind CSS for responsive design
- **Canvas**: HTML5 Canvas API for image manipulation
- **State Management**: React Hooks (useState, useCallback, useEffect)
- **Package Manager**: npm

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn package manager

### Installation

1. Clone or download this repository
2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) (or the port shown in your terminal) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Usage

1. **Upload Your Design**: Click the upload area or drag and drop an image file
2. **Generate Mockup**: Click the "Generate Mockup" button to create your cushion mockup
3. **Download**: Once generated, click "Download Mockup" to save the image

## File Structure

```
cushion_mockup/
├── .github/
│   └── copilot-instructions.md
├── .vscode/
│   └── tasks.json
├── src/
│   └── app/
│       ├── globals.css
│       ├── layout.tsx
│       └── page.tsx
├── .eslintrc.json
├── next.config.js
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## Development

- Run `npm run dev` for development server
- Run `npm run build` to build for production
- Run `npm run lint` to run ESLint

## Customization

### Adding Different Mockup Styles

To add different cushion styles or orientations, modify the `generateMockup` function in `src/app/page.tsx`:

- Adjust canvas dimensions
- Modify the ellipse parameters for different cushion shapes
- Add different perspective transformations
- Include multiple cushion base images

### Styling Changes

The UI is built with Tailwind CSS. Customize the appearance by:

- Modifying classes in `src/app/page.tsx`
- Adding custom styles to `src/app/globals.css`
- Updating the Tailwind configuration in `tailwind.config.js`

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

For support, please open an issue in the GitHub repository or contact the development team.

---

**Perfect for**: Designers, print shops, e-commerce stores, and anyone who needs professional cushion mockups for their design presentations.
