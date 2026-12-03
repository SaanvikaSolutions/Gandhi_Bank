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

The website creates a **fingerprint** for each PDF. A fingerprint is a short code calculated from the file. The bank admin approves a blockchain transaction that records this code and the document’s details. Later, visitors can use **Verify document** to check whether their copy matches the registered PDF. The website stores the PDF in Cloudinary and keeps its verification record in MongoDB.

This works for Annual Reports, Auditor’s Reports, Download Forms, Auctions, Chairman’s Reports, Loan Documents, Financial Statements, and Interest Rates.

### 1. Set up the bank admin’s wallet

1. Give the bank admin an account that can open **Document Verification** in the admin portal.
2. On the computer they will use, install a browser wallet such as [Rabby](https://rabby.io/). Use a publishing wallet controlled by the bank so the admin can approve transactions after the developer hands over the site.
3. Select the publishing account in the wallet and copy its **public address**. It starts with `0x`. Give this address to the person configuring the backend. Keep the recovery phrase and private key in the bank’s approved storage and out of GitHub, Render, and Netlify.
4. For testing, select **Ethereum Sepolia** in the wallet. Request **Sepolia test ETH** from a faucet using the same public address. The wallet uses a small amount of test ETH to pay the network fee each time it registers a proof. [Ethereum networks and Sepolia faucets](https://ethereum.org/developers/docs/networks/)

### 2. Configure the developer’s local app or the live app

Get a **Sepolia HTTPS RPC URL** from a provider such as Alchemy. The RPC URL lets the backend read transactions from the blockchain. In the provider’s dashboard, create or select an app that supports Ethereum Sepolia and copy its HTTPS endpoint. Use an endpoint that supports querying the `finalized` block. [Create an Alchemy app and find its endpoint](https://www.alchemy.com/docs/create-an-api-key)

Use the following settings for a **Sepolia test**. Replace the example RPC URL and wallet address with your own values.

```env
DOCUMENT_CHAIN_ID=11155111
DOCUMENT_RPC_URL=https://your-sepolia-rpc-endpoint.example
DOCUMENT_PUBLISHER_ADDRESS=0xYOUR_PUBLIC_WALLET_ADDRESS
DOCUMENT_EXPLORER_URL=https://sepolia.etherscan.io
```

- **Local test.** Put the values in `backend/.env` and restart the local backend. Use the local frontend URL to sign in.
- **Live-site test.** Open the backend service in **Render → Environment**, add the values, and save and deploy. Deploy the frontend to Netlify and make sure its API requests reach the Render backend. If your frontend uses `/api`, the production site needs to forward that path to Render. Keep the RPC URL and any API key it contains in the backend settings. [Set environment variables in Render](https://render.com/docs/configure-environment-variables)

The live admin can then use the portal from their own computer with the developer’s computer offline. The wallet account must match `DOCUMENT_PUBLISHER_ADDRESS`, and the wallet and the backend must use the same network. This app accepts one configured publishing address for new proofs. The explorer URL is optional and gives admins a link to the transaction.

If local testing used a separate database, those test records will stay in that database. Upload the PDF and register its proof through the live portal to test the live setup. Use sample PDFs on a staging deployment or in an approved live-site test, since a confirmed proof makes its document public. Sepolia is a test network.

### 3. Register a PDF from the admin portal

1. Open the admin portal, select **Document Verification**, and choose a section such as **Interest Rates**.
2. Click **Upload PDF**, enter the title and issue date, select an approved public PDF, and save the draft. For auctions and loan forms, select the relevant listing or loan product. For interest rates, include the effective dates in the PDF. When issuing a correction, select the previous confirmed version to link the new version to it.
3. Click **Register proof with wallet**. Approve the connection if the wallet asks, select the bank’s configured account and network, and approve the transaction. The transaction sends zero ETH and uses gas for the network fee.
4. Wait for the network to finalize the transaction, then click **Check confirmation**. When you see **“Proof confirmed. This version is now public,”** the document is ready to check on the public website.

### 4. Check that it works

1. Open the matching section of the public website and choose **Verify document**.
2. Select the original PDF. Its fingerprint should match the registered proof.
3. Edit a copy of the PDF and verify that copy. Its fingerprint should differ. Keep the original PDF as the published version.

Only upload documents approved for public access, such as blank loan forms. Cloudinary must allow public PDF delivery for **Open PDF** to work. The issue date is the date on the document. The blockchain registration date records when the proof was published.

### Common problems

| What you see | What to check |
| --- | --- |
| Blockchain settings are incomplete or the network could not be reached | Check the backend settings, redeploy after changing them, and confirm the RPC URL supports the configured network and finalized blocks. |
| The wallet cannot submit the proof | Confirm the wallet is unlocked and using the authorized account, the correct network, and enough gas. For Sepolia, check the Sepolia test ETH balance. |
| The proof is still pending | Wait for finalization and select **Check confirmation** again. If the transaction was sent and the portal could not link it, use **Link existing transaction** with the transaction hash from the wallet history. |
| An older proof becomes unavailable after changing networks | Keep the backend connected to the network that holds the proof. The current backend verifies proofs on its configured network. |

Developers can run the verification tests from the repository root with `node --test backend/test/documentLedger.test.js`.

## 📝 Seed Credentials
After running `node seedAdmin.js`, you can log into the Admin Dashboard (`/login` route on the portal) with:
- **Email:** `admin2@gandhibank.com`
- **Password:** `Admin@1234`

*Note: Please change the password and credentials after your first successful login for security.*

---

## 🛡️ License

This project is licensed under the ISC License.
