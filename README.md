# TaskPilot AI – Smart Task Management Dashboard

## About the Project

TaskPilot AI is a React-based task management dashboard designed to help users organize, manage, and track their daily tasks.

Users can enter commands in natural language to create tasks, update task status, view task categories, and generate task reports through a workflow-based interface.

## Features

- **Task Dashboard:** View task information and progress.
- **Task Creation:** Create new tasks using commands.
- **Task Updates:** Update task status using task IDs.
- **Task Filtering:** View all, completed, pending, and overdue tasks.
- **Task Reports:** Generate a summary of task information.
- **Workflow Management:** Generate and execute workflows based on user commands.
- **Role-Based Interface:** Admin and Viewer roles with different permissions.
- **Activity History:** Track recent task activities.
- **Local Storage:** Preserve tasks and activity history after refreshing the browser.
- **Responsive Design:** Supports desktop, tablet, and mobile screens.

## Technologies Used

- React.js
- JavaScript
- HTML5
- CSS3
- Vite
- Browser Local Storage

## Installation and Setup

1. Clone or download the project.
2. Open the project folder in Visual Studio Code.
3. Open the terminal.
4. Install the dependencies:

```bash
npm install
```

5. Start the development server:

```bash
npm run dev
```

6. Open the local URL displayed in the terminal.

## How to Use

1. Open the TaskPilot AI dashboard.
2. Select the Admin or Viewer role.
3. Enter a task-related command.
4. Click **Generate Workflow**.
5. Click **Execute Workflow**.
6. View the result in the dashboard.

### Example Commands

```text
Create task: Prepare hackathon presentation
Update task 101 to Completed
Show all tasks
Show completed tasks
Show pending tasks
Show overdue tasks
Generate report
```

## Role Permissions

**Admin**
- Can create tasks.
- Can update tasks.
- Can execute permitted task operations.

**Viewer**
- Can view task information.
- Cannot create or update tasks.

*Note: The role selection is a frontend demonstration. It is not secure backend authentication.*

## Data Storage

The application uses browser Local Storage to preserve task information and activity history. Data remains available after refreshing the browser in the same browser profile.

## Future Scope

- Backend and database integration.
- Secure user authentication.
- AI-powered task suggestions.
- Team collaboration.
- Email and notification reminders.
- Cloud deployment.

## Project Purpose

The purpose of TaskPilot AI is to make task management easier through a simple dashboard and command-based workflow system.

