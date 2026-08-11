# Real-Time Chat Application

## Project Overview

A web-based real-time chat application that allows multiple users to join a public chat room, send and receive messages instantly, and view previously stored messages.

The application uses React for the frontend and Node.js, Express, Socket.IO, and MongoDB for the backend.

---

## Key Features

- User-friendly chat interface
- Username-based joining
- Send and receive messages
- Real-time message delivery using Socket.IO
- Public chat room
- Message history persistence
- View previous messages after refreshing
- Message timestamps
- Online user count
- User online/offline status
- Connection/disconnection handling
- Typing indicator
- Message delivered status
- Message read status
- MongoDB-based message storage
- Input validation and error handling
- Automatic scrolling to the latest message

---

## Bonus Features Implemented

The following optional features from the assignment have been implemented:

- Username-based login – Users join the chat using a username.
- Typing indicator – Shows when another user is typing.
- Online/offline user status – Displays currently connected users and their status.
- Message delivered status – Tracks whether messages have been delivered.
- Message read status – Tracks whether messages have been viewed.
- MongoDB persistence – Stores chat messages in MongoDB for retrieving chat history.

---

## Technology Stack

### Frontend
- React
- Vite
- JavaScript / JSX
- CSS
- Socket.IO Client

### Backend
- Node.js
- Express.js
- Socket.IO
- Mongoose
- MongoDB Atlas
- CORS
- dotenv

### Development Tools
- Git & GitHub
- Postman
- VS Code
- Nodemon

# Project Setup Instructions

## 1. Clone the Repository

Clone the GitHub repository:
git clone <YOUR_GITHUB_REPOSITORY_URL>

## 2. MongoDB Setup

This application uses MongoDB to store chat messages and retrieve previous chat history.

### Create a MongoDB Database

1. Create a MongoDB Atlas account at https://www.mongodb.com/atlas.
2. Create a new cluster.
3. Create a database user with a username and password.
4. Add your IP address to the Network Access / IP Access List.
5. Click Connect → Drivers.
6. Select Node.js as the driver.
7. Copy the MongoDB connection string.

The connection string will look similar to:

## --text
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/<database_name> Under security/database and network access
## -- Replace the username,password, database_name with your own 

## 3.Navigate to the project folder:
cd real-time-chat-project

## 4. Steps to run backend
## --Navigate to the backend folder:
cd backend
## --Install the backend dependencies:
npm install
## --Create a .env file inside the backend folder and add:
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
Replace your_mongodb_connection_string with your MongoDB connection string.
## -- start the backend server
npm run dev
## -- The backend will run on:
http://localhost:5000

## 5. Steps to run the frontend:

## --Open a new terminal and navigate to the project folder:
cd real-time-chat-project
## -- Navigate to the frontend folder:
cd frontend
## -- Install the frontend dependencies:
npm install
## --Create a .env file inside the frontend folder and add:
VITE_API_URL=http://localhost:5000
## -- Start the frontend development server:
npm run dev
## --The frontend will normally run on:
http://localhost:5173
## --Open the displayed URL in a browser to access the application.

## 6. Running the Complete Application
Both the backend and frontend must be running simultaneously.
## --Terminal 1 – Backend:
cd real-time-chat-project/backend
npm install
npm run dev
## --Terminal 2 – Frontend:
cd real-time-chat-project/frontend
npm install
npm run dev
Then open:
http://localhost:5173

## 7.Environmental variables required
The application uses environment variables to configure the backend server, MongoDB connection, CORS, and communication between the frontend and backend.

Actual `.env` files are not included in the repository for security reasons. Example environment files are provided for reference.
### Example .env files 
## Backend .env file :
.env.example in backend
## Frontend .env file:
.env.example in frontend

---

## Backend Environment Variables

The backend requires the following environment variables.

Create a .env file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173

## Frontend Environment Variables: 
Create a .env file inside the backend folder:
'''env 
VITE_API_URL=http://localhost:5000



## 8.Design Decisions

The following design decisions were made while developing the Real-Time Chat Application.

### 1. React for the Frontend

React was selected to build the chat interface because it provides a component-based structure and makes it easier to manage dynamic UI updates such as messages, typing indicators, connection status, and online users.

### 2. Node.js and Express for the Backend

Node.js with Express was used to build the backend REST API because it provides a lightweight and efficient server environment suitable for real-time applications.

### 3. Socket.IO for Real-Time Communication

Socket.IO was used for real-time communication because real-time messaging is a mandatory requirement of the assignment.

It is responsible for:

- Delivering new messages instantly.
- Broadcasting messages to connected users.
- Handling user connections and disconnections.
- Providing typing indicators.
- Updating online/offline user status.
- Updating message delivery and read status.

### 4. REST API for Chat History

REST APIs are used for operations such as fetching previously stored messages.

This separates persistent data retrieval from real-time communication.

### 5. MongoDB for Message Persistence

MongoDB was selected to store chat messages because the application needs to preserve messages even after users refresh or reconnect to the application.

Mongoose is used to define the message schema and interact with MongoDB.

### 6. Public Chat Room

A single public chat room was implemented as required by the assignment.

All connected users join the same Socket.IO room and can receive messages from other users in that room.

### 7. Username-Based Identification

A simple username-based login was implemented instead of full authentication because authentication was listed as an optional bonus feature and was not required as a secure authentication system.

The username is used to identify users within the chat room.

### 8. Message Status Tracking

Message delivery and read status are stored using `deliveredTo` and `readBy` arrays in the message document.

This allows the application to track which users have received or viewed a message.

### 9. Environment Variables

Environment variables are used for configuration values such as:

- Backend port
- MongoDB connection string
- Frontend URL
- Backend API URL

This keeps configuration separate from the source code and prevents sensitive database credentials from being committed to the repository.

### 10. Separation of Frontend and Backend

The project is divided into separate `frontend` and `backend` applications.

This makes the codebase easier to maintain, test, and deploy independently.

### 11. Input Validation

Usernames and messages are validated on the backend to prevent empty or excessively long values from being stored.

The message length is limited to 1000 characters and the username length is limited to 30 characters.


## 9. Assumptions made

- The application is designed as a **public chat room**, so all users who join the room can view the messages.
- Users are identified using a **username**. No real authentication or password-based login is implemented.
- Usernames are assumed to be unique for normal usage.
- Messages are assumed to be text-based and are limited to **1000 characters**.
- The application assumes that users have a stable internet connection for real-time communication through Socket.IO.
- MongoDB is assumed to be available and properly configured through the required environment variable.
- The application is intended to run locally during development using the frontend and backend development servers.
- Online/offline status is based on the user's active Socket.IO connection.
- Message delivery and read status are tracked for users who are connected to and viewing the chat.
- The application does not currently include private or one-to-one conversations.
- The username-based login is a dummy login mechanism and does not provide authentication or account security.




