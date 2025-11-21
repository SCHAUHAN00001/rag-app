How to Clone and Run the RAG Web App

Follow these steps to set up the project locally.

1. Clone the Repository
git clone https://github.com/SCHAUHAN00001/rag-app.git
cd rag-app

2. Install & Run the Backend (Server)

Navigate into the server folder:

cd server


Install dependencies:

npm install


Start the server:

node index.js


You should see:

RAG server running at http://localhost:4000


This must stay running.
Keep this terminal open.

3. Install & Run the Frontend (Client)

Open a new terminal window and go to the client folder:

cd rag-app/client
npm install
npm run dev


You will see something like:

Local: http://localhost:5173/


Open this URL in your browser.

✔ 4. Test the Web App
Upload data:

Click Choose File

Upload your CSV or JSON (example: products catalog)

Click Upload & Ingest

Run a query:

Type any question like:

Which product supports fast charging?


And press Query.

Sample Input File Used

A sample dataset was used during testing, available here:

/mnt/data/Screenshot 2025-11-21 222935.png

🛠 Requirements

Node.js 18+

npm 9+

Modern browser (Chrome/Edge/Firefox)

Notes

Backend runs on port 4000

Frontend runs on port 5173

CORS is already enabled

No external API keys required (uses pseudo-embeddings)