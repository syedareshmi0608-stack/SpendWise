# SpendWise – Personal Expense Tracker

SpendWise is a MERN stack personal expense tracker that helps users manage their daily expenses, monitor spending patterns, and interact with an AI-powered financial assistant.

## Features

- **User Authentication:** Register and log in securely.
- **Transaction Management:** Add and view income and expense transactions.
- **Analytics Dashboard:** View spending information and financial summaries.
- **Budget Tracking:** Manage personal budgets.
- **AI Financial Assistant:** Ask questions about spending and transactions using an AI-powered chat assistant.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| AI Integration | Groq API |

## Project Structure

```text
SpendWise/
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── index.html
│   └── package.json
│
└── .gitignore
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/syedareshmi0608-stack/SpendWise.git
cd SpendWise
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GROQ_API_KEY=your_groq_api_key
```

Start the backend:

```bash
node server.js
```

The backend runs on port `5000`.

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Testing and Validation

- Verified backend server startup.
- Verified successful MongoDB connection.
- Tested the AI chat API using PowerShell.
- Checked the AI assistant's ability to respond using transaction information.
- Reviewed frontend and backend transaction handling.

## Code0 Experience

Code0 was used as an AI-assisted development and code-understanding tool.

Key activities:

1. **Repository Analysis:** Used Code0 to understand the project structure, application architecture, and communication between frontend and backend.
2. **Transaction Deletion Investigation:** Used Code0 to investigate why deleting a transaction from the interface did not remove it from MongoDB. Identified the missing backend DELETE endpoint.
3. **Security Review:** Used Code0 to identify exposed environment credentials and review secret-management practices. Rotated credentials and configured Git ignore rules to prevent environment files from being committed.

The suggested findings were reviewed against the project code and manually tested where applicable.


## Known Limitations

- Automated testing coverage can be improved.
- Additional input validation and error handling can be added.
- Security enhancements such as API rate limiting can be implemented.
- Budget data persistence and management can be improved.

## Future Improvements

- Add comprehensive automated tests for frontend and backend workflows.
- Improve input validation and error handling.
- Implement transaction filtering and pagination.
- Improve budget management and persistent storage.
- Strengthen API security and performance.

## Author

**Syeda Reshmi**

GitHub: [syedareshmi0608-stack](https://github.com/syedareshmi0608-stack)

---

*SpendWise – Track smarter. Spend better.*

## Screenshots

### Application Screenshots

![Screenshot 1](Screenshots/Screenshot%202026-12-18%20112933.png)

![Screenshot 2](Screenshots/Screenshot%202026-12-18%20112956.png)

![Screenshot 3](Screenshots/Screenshot%202026-12-18%20113104.png)

![Screenshot 4](Screenshots/Screenshot%202026-12-18%20113137.png)

![Screenshot 5](Screenshots/Screenshot%202026-12-18%20113204.png)

![Screenshot 6](Screenshots/Screenshot%202026-12-18%20113223.png)

![Screenshot 7](Screenshots/Screenshot%202026-12-18%20113247.png)

![Screenshot 8](Screenshots/Screenshot%202026-12-18%20113313.png)

![Screenshot 9](Screenshots/Screenshot%202026-12-18%20113336.png)

![Screenshot 10](Screenshots/Screenshot%202026-12-18%20113355.png)

![Screenshot 11](Screenshots/Screenshot%202026-12-18%20113420.png)

![Screenshot 12](Screenshots/Screenshot%202026-12-18%20113450.png)

![Screenshot 13](Screenshots/Screenshot%202026-12-18%20113509.png)

![Screenshot 14](Screenshots/Screenshot%202026-12-18%20113545.png)

![Screenshot 15](Screenshots/Screenshot%202026-12-18%20113601.png)

![Screenshot 16](Screenshots/Screenshot%202026-12-18%20113625.png)
