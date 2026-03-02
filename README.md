# Professional Signup Application

This project is a full-stack application for managing professionals, featuring a React frontend and a Django REST Framework backend.

## Project Structure

- **client/**: React application built with Vite and TypeScript.
- **server/**: Django application providing the REST API.

## Prerequisites

- Node.js (v16 or higher)
- Python (v3.8 or higher)

## Setup Instructions

### 1. Backend (Server)

Navigate to the server directory:

```bash
cd server
```

Create and activate a virtual environment (recommended):

```bash
# macOS/Linux
python3 -m venv venv
source venv/bin/activate

# Windows
python -m venv venv
venv\Scripts\activate
```

Install Python dependencies:

```bash
pip install -r requirements.txt
```

Run database migrations:

```bash
python manage.py migrate
```

Start the Django development server:

```bash
python manage.py runserver
```
The API will be running at `http://localhost:8000`.

### 2. Frontend (Client)

Open a new terminal and navigate to the client directory:

```bash
cd client
```

Install Node dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```
The application will be running at `http://localhost:5173` (or the port shown in your terminal).

## Running Tests

### Server Tests

```bash
cd server
python manage.py test
```

### Client Tests

```bash
cd client
npm test
```

## Tradeoffs

1. I would have preferred to use PostgreSQL or MySQL instead of SQLite in a production environment, but wanted to keep the scope and time limited
2. Processing of CSV files for bulk upload is happening on the frontend, this is so I can reuse the bulk upload endpoint specified in the requirements vs creating a new handler that accepts a file instead of a JSON payload

## Future work

1. For ease of use we can support handling a PDF resume/CV being uploaded to the system
   1. All processing should happen on the backend service. I would personally leverage specialized systems such as OCR (easyocr) to extract text from both text-based and image-based PDF files, optionally I could leverage an LLM with pytorch to analyze resumes and attempt to extract the specific information we would need to build the Professional model, like extracting the job title and company name from their latest experience block among other things.
2. We woud likely need to secure this application through some sort of authentication system
3. Integration tests would provide additional validation for both client and server
4. Allow user to sort by relevant columns on the UI, as we scale we can move the sorting mechanism to the API
5. Minor UX improvements like showing separate alert/toast components on success and error


## Other Notes

I spent just over an hour total writing this project with help from Gemini Code Assist