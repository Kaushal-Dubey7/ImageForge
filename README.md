
# 🔥 ImageForge

**ImageForge** is an AI-powered image generation platform built with a modern full-stack architecture (React + Node.js + TypeScript + Tailwind CSS). Input a text prompt and instantly generate unique images using AI.

> This project makes it easy to create and explore stunning AI art directly from your browser.

---

## 🚀 Features

✨ Generate images from text prompts  
🧠 Smart prompt enhancements (chatbot or assistive suggestions)  
📁 Clean frontend and backend separation  
🛠 Built with TypeScript, Tailwind CSS, Vite, and Node.js  
📦 Ready for deployment (Replit support included)  

---

## 🧱 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express (or similar) |
| Shared | Shared utilities or types |
| AI | OpenAI (or another AI image API) |
| Styling | Tailwind CSS |
| Deployment | Replit / Vercel / Netlify |

---

## 📁 Repository Structure



/
├── client/ # React frontend
├── server/ # API server
├── shared/ # Shared helpers/types
├── .gitignore
├── replit.md # Replit setup guide
├── package.json
└── tailwind.config.ts


---

## 🛠 Installation

### Clone the repo

```bash
git clone https://github.com/Kaushal-Dubey7/ImageForge.git
cd ImageForge

Install dependencies

Install both client and server:

# Root (if using workspace)
npm install

# Frontend
cd client
npm install

# Backend
cd ../server
npm install

⚙️ Configuration

Create a .env file in the server folder with:

OPENAI_API_KEY=your_openai_api_key
PORT=5000


(If you’re using Cloudinary or other services add those keys here too.)

🤖 Running Locally
Frontend
cd client
npm run dev

Backend
cd server
npm start


Now open your browser and go to:

http://localhost:5173

🧪 Usage

Enter a name and image prompt

Click Generate

Preview and download AI images

(Optional) Use the prompt helper for better results

🤝 Contributing

Contributions are welcome! You can:

✔ Fix bugs
✔ Add features
✔ Improve UI/UX
✔ Update documentation
