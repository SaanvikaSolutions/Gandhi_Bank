# 🏦 Gandhi Co-operative Urban Bank Portal & Admin Dashboard

Welcome to the official repository for the **Gandhi Co-operative Urban Bank** web application. This project is a full-stack, enterprise-grade banking portal combined with a powerful administrative Content Management System (CMS). It allows the bank to manage its services, loans, interest rates, public auctions, careers, annual reports, and customer inquiries dynamically.

---

## 🚀 Project Overview

This application is split into two primary components:
1. **Frontend Portal & Admin Dashboard**: A responsive user interface built using **React**, **TypeScript**, **TailwindCSS (v4)**, and **Framer Motion** for smooth interactions and modern design.
2. **Backend API**: A secure and scalable RESTful API built using **Node.js**, **Express**, **MongoDB** (with Mongoose), and **Cloudinary** for cloud-based media and document storage.

---

## ✨ Features

### 🌐 Public Banking Portal
- **Interactive Home Page**: Dynamic hero banners, quick links, and a clean professional banking interface.
- **Dynamic Interest Rates**: Always up-to-date interest rates for different deposit types and periods.
- **Loans & Services Catalog**: Detailed breakdowns of various loan types (gold loans, housing loans, etc.) and customer services.
- **Careers Portal**: View current job openings and submit applications with resume uploads directly to the bank.
- **Auctions Board**: View ongoing property and asset auctions with downloadable documents.
- **Downloads Center**: Download forms, applications, and official PDFs.
- **Annual Reports**: View historical progress reports and financial charts.
- **Contact Us**: Responsive inquiry form and interactive Google Map integration with branch location details.

### 🛡️ Admin Dashboard (CMS)
- **Secure Authentication**: Protected routes with JSON Web Token (JWT) authorization.
- **Dynamic Content Management**:
  - **Hero Banners**: Add, update, and toggle active banners.
  - **Service & Loan Categories**: Manage service details and loan options.
  - **Interest Rates Editor**: Modify rates in real time.
  - **Auction Listings**: Post and manage new public bank auctions.
  - **Download Forms**: Upload and organize forms/documents.
- **Submissions Hub**:
  - **Applicant Tracker**: View, screen, and download resumes from job applications.
  - **Customer Inquiries**: Read and manage contact submissions.
- **Management Team**: Update directory of Board of Directors and key bank personnel.
- **Media Library**: Manage images, video links, and gallery assets.

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 18, Vite, TypeScript, TailwindCSS v4, Framer Motion, Material UI (MUI), Lucide Icons, Recharts, React Router Dom v7, Axios |
| **Backend** | Node.js, Express.js, MongoDB + Mongoose ODM, JWT, BcryptJS, Multer (file parsing), Cloudinary SDK |
| **Database** | MongoDB Atlas (Cloud Database) |
| **Media Storage** | Cloudinary (Image & Document management) |

---

## 📂 Project Structure

```text
gandhi-urban-bank/
├── backend/
│   ├── config/             # Database connection & configurations
│   ├── controllers/        # Route controllers containing business logic
│   ├── middleware/         # Auth verification and file upload middlewares
│   ├── models/             # Mongoose database models/schemas
│   ├── routes/             # Express API endpoints/routes
│   ├── uploads/            # Temporary local storage for file processing
│   ├── app.js              # Express app setup and middleware hook-ups
│   ├── server.js           # Server startup script
│   ├── seedAdmin.js        # Script to create the initial admin account
│   └── seedHeroBanners.js  # Script to populate initial hero banners
│
└── frontend/
    ├── public/             # Static public files (logos, icons)
    ├── src/
    │   ├── api/            # API client configurations (Axios base instance)
    │   ├── app/
    │   │   ├── components/ # Shared UI components (navbar, footer, cards)
    │   │   ├── pages/      # Pages (Home, Loans, Admin Dashboard, etc.)
    │   │   └── routes.tsx  # React router configuration
    │   ├── services/       # API call handlers mapping backend endpoints
    │   ├── styles/         # CSS styles and theme settings
    │   ├── types/          # TypeScript interface/type definitions
    │   └── main.tsx        # React entrypoint
    ├── vite.config.ts      # Vite bundler options
    └── package.json        # Frontend dependencies and scripts
```

---

## ⚙️ Installation & Configuration

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) or a local MongoDB instance
- [Cloudinary](https://cloudinary.com/) Account (for uploads)

### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend` folder and populate it:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   ```
4. Seed the database with the Super Admin credentials and initial home banners:
   ```bash
   # Seed admin account (Default: admin2@gandhibank.com / Admin@1234)
   node seedAdmin.js
   
   # Seed initial banners
   node seedHeroBanners.js
   ```
5. Start the backend server:
   ```bash
   # In development (uses nodemon if installed)
   npx nodemon server.js
   
   # Or using standard node
   node server.js
   ```
   The backend will be running on `http://localhost:5000`.

### 2. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `frontend` folder and set the backend API base url:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   ```
4. Start the frontend development server:
   ```bash
   npm run dev
   ```
   The frontend will be running on `http://localhost:5173`.

---

## Blockchain document verification

Annual Reports, Auditor’s Reports, Download Forms, Auctions, Chairman’s Reports, Loan Documents, Financial Statements, and Interest Rates share the **Document Verification** screen in the admin dashboard. Auction notices and public loan forms are linked to the corresponding listing or product. For Interest Rates, include the effective dates in the approved PDF and register a new version when the schedule is revised. The public verification check applies to that PDF.

For a test deployment, set these values in `backend/.env` and restart Express:

```env
DOCUMENT_CHAIN_ID=11155111
DOCUMENT_RPC_URL=https://your-sepolia-rpc-endpoint.example
DOCUMENT_PUBLISHER_ADDRESS=0xYOUR_PUBLIC_WALLET_ADDRESS
DOCUMENT_EXPLORER_URL=https://sepolia.etherscan.io
```

Use an EVM RPC that supports the `finalized` block tag. Configure the public address of the authorized publishing wallet and fund that wallet with test ETH for Sepolia gas. The admin browser wallet holds the private key and requests confirmation for each zero-value proof transaction. Keep the key out of `.env` and browser build settings. The explorer setting is optional.

1. Open **Admin → Document Verification**, select a section, upload an approved public PDF, and save the draft. Choose a previous confirmed version when publishing a correction.
2. Choose **Register proof with wallet** and approve the transaction. After the network finalizes it, choose **Check confirmation**. If the transaction was sent but the app could not link it, use **Link existing transaction** with the wallet’s transaction hash.
3. Open the public section and choose **Verify document**. The original PDF should match and an edited copy should fail. The browser calculates the fingerprint locally and the backend checks the finalized transaction from the authorized publisher.

Use official approved files for existing publications. Registration records the date of the blockchain transaction separately from the document’s issue date. Publish only public PDFs, including blank loan forms. Each upload is stored as a separate Cloudinary file. Cloudinary must allow public delivery of PDFs for the **Open PDF** links to work. Keep the RPC network available for public verification of confirmed proofs.

Run the ledger verification tests with `node --test backend/test/documentLedger.test.js` from the repository root.

## 📝 Seed Credentials
After running `node seedAdmin.js`, you can log into the Admin Dashboard (`/login` route on the portal) with:
- **Email:** `admin2@gandhibank.com`
- **Password:** `Admin@1234`

*Note: Please change the password and credentials after your first successful login for security.*

---

## 🛡️ License

This project is licensed under the ISC License.
