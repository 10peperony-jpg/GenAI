# **App Name**: GenAI

## Core Features:

- User Authentication: Secure user authentication with Firebase Email/Password and Google Sign-In, including account creation, login, and protected routes to ensure data privacy.
- AI Chat Interface: Engage in AI-powered conversations via an interactive, futuristic chat terminal, with conversation history saved to Firestore and streaming responses using the Anthropic Claude API tool.
- AI Image Generator: Generate unique images from text prompts using various artistic styles and aspect ratios, powered by Together AI or Replicate API, with saving to Firebase Storage.
- Secure Cloud Storage: Upload, manage, and view user files (images, PDFs, documents) securely within a dedicated storage section in Firebase Storage, with metadata tracked in Firestore.
- Dynamic User Dashboard: A personalized dashboard providing seamless navigation between AI Chat, Image Generation, and Storage features, including user profile management and settings.

## Style Guidelines:

- Primary color: Electric Cyan (#00f0ff). A vibrant and energetic hue derived from a deep-space aesthetic, perfect for key interactive elements.
- Main background: Deep Space Nebula. A base composed of near-black (#03040a) and deep navy (#070b1a) to evoke the vastness of space, subtly integrated with a dark, desaturated variant of the primary color (#101516) for harmony.
- Accent color: Celestial Green (#0de089). An analogous, vibrant green-cyan to complement the primary, ideal for secondary interactive elements and highlights.
- Secondary accent colors: Vivid Violet (#7b2fff) and Hot Magenta (#ff2d78), to be used sparingly for visual intrigue and additional neon flair, particularly for gradients and glowing effects.
- Headlines and display text: 'Orbitron' (sans-serif) for a modern, futuristic, and tech-savvy feel. Note: currently only Google Fonts are supported.
- Body text: 'Rajdhani' (sans-serif) to ensure readability and maintain the contemporary aesthetic throughout the application. Note: currently only Google Fonts are supported.
- Use minimalist, outline-based icons from 'lucide-react', consistent with a clean and futuristic interface, possibly with subtle neon glows on interaction.
- A dark deep-space background featuring an animated starfield. Content presented in 'glassmorphism' cards (rgba(255,255,255,0.04) background, 1px rgba(0,240,255,0.15) border, backdrop-filter blur) to create a sophisticated, ethereal UI.
- Responsive navigation includes a top navbar and a full sidebar for desktop, transitioning to an icon-only strip on tablet and a bottom tab bar on mobile devices.
- A dynamic suite of animations, including an animated starfield background, floating nebula gradient blobs, shooting stars, and pulsing neon rings for loading states, to enhance the galactic futuristic theme.
- Interactive elements feature smooth transitions: button hovers with scale (1.03) and intensified box-shadow glows, card hovers with subtle translateY(-4px), and message bubbles scaling in on send.