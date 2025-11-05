# Cushion Mockup Generator

A modern Next.js application that allows users to upload their designs and generate beautiful cushion mockups that can be downloaded for use in portfolios, presentations, or marketing materials.

## Features

- 🖼️ **Image Upload**: Drag and drop or click to upload design images (PNG, JPG, GIF)
- 🎨 **Mockup Generation**: Automatically applies your design to a realistic cushion mockup
- 📱 **Responsive Design**: Works seamlessly on desktop and mobile devices
- ⬇️ **Download**: Save generated mockups as high-quality PNG images
- ⚡ **Fast**: Built with Next.js 15 for optimal performance
- 🎯 **Modern UI**: Clean, intuitive interface built with Tailwind CSS

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Canvas Manipulation**: HTML5 Canvas API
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
