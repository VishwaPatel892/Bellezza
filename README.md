# BELLEZZA
### The Science Behind Your Glow


<p align="center">
  <img
    src="https://capsule-render.vercel.app/api?type=waving&color=0:F8F2EA,100:D9B99C&height=220&section=header&text=BELLEZZA&fontSize=60&fontColor=3E2723&animation=fadeIn&fontAlignY=35&desc=The%20Science%20of%20Beautiful%20Skin&descAlignY=58&descSize=20"
    width="100%"
  />
</p>

<p align="center">
  React Native · Expo · Node.js · Express.js · MongoDB · AI
</p>

---

## Overview

**Bellezza** is a full-stack, AI-powered skincare application designed to make skincare more personalized, intelligent, and science-driven.

The platform combines personalized skin assessments, ingredient intelligence, real product discovery, product comparisons, AI-powered skincare assistance, personalized routines, and progress tracking.

Bellezza helps users understand their skin, make informed product choices, and build skincare routines based on their individual needs rather than guesswork.

## Features

### 1. Personalized Skin Assessment
- Seven-step skin assessment.
- Identify skin type, concerns, and sensitivity.
- Generate personalized skin intelligence reports.
- Receive recommendations based on assessment results.
- Dermatological guidance based on identified concerns.

### 2. Ingredient Intelligence
- Detailed skincare ingredient information.
- Understand ingredient benefits and functions.
- Explore ingredient compatibility.
- Access scientific information and references.

### 3. Product Discovery
- Discover real skincare products.
- Explore product details and ingredient lists.
- Find products according to skin type and concerns.
- Make informed skincare decisions.

### 4. Product Comparison
- Side-by-side product comparison.
- Compare ingredients and product details.
- Evaluate suitability for individual skin concerns.
- Identify differences between skincare products.

### 5. AI Skincare Assistant
- AI-powered conversational assistance.
- Ask skincare-related questions.
- Get ingredient explanations and skincare insights.
- Receive personalized skincare guidance.

### 6. Personalized Routines
- Create morning and evening skincare routines.
- Organize products into skincare steps.
- Maintain consistent skincare habits.

### 7. Skin Progress Journal
- Daily skin check-ins.
- Upload progress photographs.
- Maintain skin progress history.
- Track changes over time.

### 8. Evidence-Based Home Remedies
- Explore natural skincare remedies.
- Understand potential benefits and precautions.
- Access available scientific references.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React Native, Expo |
| Framework | React 19.3 |
| Navigation | Expo Router |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Form Validation | Formik, Yup |
| Secure Storage | Expo Secure Store |
| Notifications | Expo Notifications |
| AI Integration | Google Gemini API |
| Product Database | Open Beauty Facts |
| Ingredient Database | PubChem |
| Research Database | PubMed |
| Language | JavaScript, JSX |

---

## Project Architecture

Bellezza follows a modular full-stack architecture with two independent applications.

- **Frontend:** React Native and Expo application for mobile and web.
- **Backend:** Node.js and Express.js REST API.
- **Database:** MongoDB for application data and user information.
- **External Integrations:** AI, skincare product databases, scientific research, and weather services.

```text
                    BELLEZZA
                       |
           -------------------------
           |                       |
        FRONTEND                BACKEND
           |                       |
    React Native              Node.js
       Expo                  Express.js
           |                       |
     Expo Router              REST APIs
           |                       |
    API Integration       Controllers & Services
                                   |
                              Mongoose
                                   |
                                MongoDB
                                   |
                    -------------------------
                    |       |       |       |
                  Gemini  PubChem  PubMed  Open Beauty
```

---

## Project Structure

```text
Bellezza/
│
├── frontend/
│   │
│   ├── app/                         # Application screens and navigation
│   │   ├── (auth)/                  # Login, registration and onboarding
│   │   ├── (tabs)/                  # Main tab navigation
│   │   ├── assessment.jsx           # Personalized skin assessment
│   │   ├── comparison.jsx           # Product comparison
│   │   ├── journal.jsx              # Skin progress journal
│   │   ├── remedy-detail.jsx        # Home remedy details
│   │   └── _layout.js               # Root layout and providers
│   │
│   ├── src/
│   │   ├── components/              # Reusable UI components
│   │   ├── constants/               # Colors, typography and spacing
│   │   ├── context/                 # Authentication context
│   │   ├── hooks/                   # Custom React hooks
│   │   ├── services/                # API services
│   │   └── utils/                   # Helpers and validation
│   │
│   ├── assets/                      # Application images and icons
│   ├── app.json                     # Expo configuration
│   ├── eas.json                     # EAS build configuration
│   └── package.json                 # Frontend dependencies
│
├── backend/
│   │
│   ├── src/
│   │   ├── config/                  # Database and environment setup
│   │   ├── controllers/             # Request handling
│   │   ├── integrations/            # External API integrations
│   │   ├── middleware/              # Authentication and validation
│   │   ├── models/                  # Mongoose database schemas
│   │   ├── routes/                  # REST API routes
│   │   ├── services/                # Business logic
│   │   ├── utils/                   # Helper functions
│   │   ├── app.js                   # Express application setup
│   │   └── server.js                # Server entry point
│   │
│   ├── package.json                 # Backend dependencies
│   ├── .env                         # Backend environment variables
│   └── test-*.js                    # Backend test files
│
├── assets/
│   └── bellezza-banner.png          # GitHub README banner
│
├── package.json                     # Root workspace scripts
└── .gitignore                       # Git ignore configuration
```

---

## Installation and Setup

### Prerequisites

- Node.js (LTS)
- npm
- MongoDB Atlas or local MongoDB
- Git
- Expo Go for mobile testing

### 1. Clone the Repository

```bash
git clone https://github.com/VishwaPatel892/Bellezza.git

cd Bellezza
```

### 2. Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend server:

```bash
npm start
```

Backend URL:

```text
http://localhost:5000
```

Health Check:

```text
http://localhost:5000/api/health
```

### 3. Configure the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory.

```env
EXPO_PUBLIC_API_URL=http://YOUR_LOCAL_IP:5000/api
```

Replace `YOUR_LOCAL_IP` with your computer's local IP address when testing on a physical device.

Start the Expo development server:

```bash
npx expo start
```

### 4. Run the Application

| Platform | Instructions |
|---|---|
| Web | Press `w` in the terminal |
| Android | Scan QR code using Expo Go |
| iOS | Open through Expo Go |

### 5. Root-Level Commands

```bash
npm run start:frontend
npm run start:backend
npm run test:all
```

---

## External Integrations

| Integration | Purpose |
|---|---|
| Google Gemini | AI-powered skincare assistance |
| Open Beauty Facts | Skincare product information |
| PubChem | Ingredient and chemical information |
| PubMed | Scientific research references |
| Weather API | Weather-related skincare insights |

---


## Future Enhancements

- Advanced AI-based skin analysis.
- Improved personalized product recommendations.
- Enhanced skin progress analytics.
- Dermatologist consultation integration.
- Product availability and price tracking.
- Advanced ingredient compatibility analysis.
- Automated skincare reminders and notifications.

---

