# BuildUp - Smart Resume Builder

<div align="center">
  <h3>AI-Powered Resume Optimization & Parsing</h3>
  <p>An intelligent platform for crafting standout resumes, featuring smart PDF parsing via Apache PDFBox, AI-driven content optimization with Google Gemini, and dynamic ATS scoring.</p>
</div>

## 🌟 Key Features

- **AI-Powered Resume Parsing**: Upload existing PDFs and instantly parse them into distinct schema elements using **Apache PDFBox** and **Google Gemini AI**.
- **Real-Time ATS Scoring**: Seamlessly evaluate your resume against current job descriptions to maximize your hiring potential.
- **Smart Optimization**: Get actionable suggestions from an integrated AI assistant to enhance bullet points, metrics, and phrasing.
- **Premium Templates**: High-conversion templates tailored for ATS readability, built dynamically with **React** and **Tailwind CSS**.
- **Secure Infrastructure**: Full-stack architecture backed by **Spring Boot**, **MongoDB**, **JWT Authentication**, and integrated with **Razorpay** for payment processing.

---

## 🛠️ Tech Stack

### Frontend (`resumeBuilder-FrontEnd`)
- **Framework**: React 19 + Vite
- **Styling**: Tailwind CSS + PostCSS
- **Routing**: React Router DOM
- **Utility**: `jspdf` & `html2canvas` (for localized PDF generation), `lucide-react` & `react-icons` (icons)
- **Networking**: Axios

### Backend (`resumeBuilder-BackEnd`)
- **Framework**: Java 21 + Spring Boot 4.x
- **Database**: MongoDB (Spring Data MongoDB)
- **Security**: Spring Security + JWT (JSON Web Tokens)
- **AI & Parsing**: Apache PDFBox 3.0.1, Google Gemini API
- **Integrations**: Razorpay (Payments), Cloudinary (Image/Asset management), Spring Boot Mail (Email services)

---

## 📂 Project Structure

This project uses a monorepo structure separating the client-side UI and server API:

```text
resumeBuilder/
├── resumeBuilder-FrontEnd/    # React/Vite web application
│   ├── src/                   # Source components, pages, and context
│   ├── package.json           # Dependencies and scripts -> 'npm run dev'
│   └── tailwind.config.js     # Tailwind setup
│
├── resumeBuilder-BackEnd/     # Spring Boot REST API
│   ├── src/main/java          # Controllers, Services, Models, Security configs
│   ├── src/main/resources     # application.properties, static assets
│   └── pom.xml                # Maven dependencies
│
└── README.md                  # Project documentation (You are here)
```

---

## 🚀 Getting Started

### Option A: GitHub Codespaces / Dev Containers (Zero local software required)
Open the repository on GitHub → **Code → Codespaces → Create codespace on main** (or open in VS Code with the *Dev Containers* extension).
Java 21, Node 20, and a local MongoDB 7 container are provisioned automatically via `.devcontainer/`.
Fill in optional API keys in `resumeBuilder-BackEnd/.env` (created from `.env.example`), then run:
```bash
./scripts/start-dev.sh
```
Open the forwarded port **`3000`** (Vite proxies `/api` to `http://localhost:8080` automatically).

### Option B: Full-Stack Docker (Only Docker required — no Java, Maven, Node, or local MongoDB needed)
```bash
docker compose up --build
```
*(Optional: set `GEMINI_API_KEY`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `CLOUDINARY_*`, `RAZORPAY_*`, and `JWT_SECRET` in your shell or a root `.env` file.)*
Open **`http://localhost:3000`**.

### Option C: Local Native Run

#### Prerequisites
- [Node.js](https://nodejs.org/en) (v18+)
- [Java Development Kit 21](https://jdk.java.net/21/)
- [Maven](https://maven.apache.org/)
- [MongoDB](https://www.mongodb.com/) (Local or Atlas instance)

### 1. Running the Backend

Open a terminal and navigate to the backend folder:

```bash
cd resumeBuilder-BackEnd
```

Configure your environment variables (e.g., `.env` or `application.properties`):
- `SPRING_DATA_MONGODB_URI`
- `JWT_SECRET`
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`
- `CLOUDINARY_URL`
- `GEMINI_API_KEY` (if used in properties)

Run the backend server:
```bash
./mvnw spring-boot:run
```
*(The API will typically be exposed on `http://localhost:8080` check your log for constraints).*

### 2. Running the Frontend

Open a second terminal and navigate to the frontend folder:

```bash
cd resumeBuilder-FrontEnd
```

Install dependencies and start the Vite development server:
```bash
npm install
npm run dev
```

The React app will be accessible at `http://localhost:3000` (or `http://127.0.0.1:3000`).

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request
