# ProjectDoc Manager

A simple, production-ready web application for managing projects and their documentation. Built with Next.js, Supabase, and TypeScript.

## Features

- **Project Management**: Create, edit, and delete projects with status tracking
- **Documentation Hub**: Organize docs by type (Spec, Roadmap, Notes, Retro) and status (Idea, In Progress, Done)
- **Smart Filtering**: Search by title/tags, filter by status and type
- **Real-time Updates**: Track when projects and docs were last updated
- **Tag System**: Flexible tagging for easy categorization
- **Authentication**: Secure email/password authentication
- **Responsive Design**: Clean, professional UI that works on all devices

## Tech Stack

- **Framework**: Next.js 13 (App Router)
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **UI**: Tailwind CSS + shadcn/ui
- **Auth**: Custom email/password with bcrypt
- **Icons**: Lucide React

## Quick Start

### Prerequisites

- Node.js 16+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd projectdoc-manager
```

2. Install dependencies:
```bash
npm install
```

3. The project is pre-configured with Supabase. The `.env` file contains:
   - `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anon key

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Database Schema

The application uses three main tables:

### Users
- `id` (UUID, primary key)
- `email` (unique)
- `name`
- `password_hash`
- `created_at`

### Projects
- `id` (UUID, primary key)
- `name`
- `code` (unique project identifier)
- `owner_id` (references users)
- `description`
- `status` (PLANNING, ACTIVE, PAUSED, DONE)
- `created_at`, `updated_at`

### Docs
- `id` (UUID, primary key)
- `project_id` (references projects)
- `title`
- `content` (supports markdown)
- `type` (SPEC, ROADMAP, NOTE, RETRO, OTHER)
- `status` (IDEA, IN_PROGRESS, DONE)
- `tags` (array of strings)
- `created_by_id` (references users)
- `created_at`, `updated_at`

## Application Structure

```
project/
├── app/                      # Next.js App Router pages
│   ├── login/               # Login page
│   ├── register/            # Registration page
│   ├── projects/            # Project list and management
│   │   ├── [id]/           # Project detail and edit
│   │   └── new/            # Create new project
│   └── docs/                # Documentation management
│       ├── [id]/           # Doc detail and edit
│       └── new/            # Create new doc
├── components/              # Reusable React components
│   ├── ui/                 # shadcn/ui components
│   ├── AuthGuard.tsx       # Protected route wrapper
│   └── NavBar.tsx          # Navigation bar
├── lib/                     # Utility functions
│   ├── auth.ts             # Authentication helpers
│   ├── supabase/           # Supabase client and types
│   └── utils.ts            # General utilities
└── public/                  # Static assets
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Vercel will automatically detect Next.js and configure the build
4. The application will be deployed with serverless functions

### Environment Variables

Ensure these variables are set in your deployment environment:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Usage Guide

### First Time Setup

1. Visit the application and click "Register"
2. Create an account with your email and password
3. You'll be automatically logged in and redirected to the projects page

### Creating a Project

1. Click "New Project" on the projects page
2. Enter a project name, unique code (e.g., "PROJ-001"), and description
3. Select a status (Planning, Active, Paused, or Done)
4. Click "Create Project"

### Managing Documentation

1. Open a project to view its documentation
2. Click "New Doc" to create documentation
3. Set the document type (Spec, Roadmap, Note, Retro, Other)
4. Set the status (Idea, In Progress, Done)
5. Add tags for categorization (comma-separated)
6. Write your content (markdown supported)

### Searching and Filtering

On the project detail page:
- Use the search box to find docs by title or tags
- Filter by status using the status dropdown
- Filter by type using the type dropdown
- All filters work together

## Security

- Passwords are hashed using bcrypt before storage
- Row Level Security (RLS) is enabled on all Supabase tables
- Users can only access their own projects and documentation
- Authentication is cookie-based with HttpOnly flags

## Contributing

This is a production-ready MVP. To extend functionality:
1. Add team collaboration features
2. Implement version history for docs
3. Add file attachments
4. Export docs to PDF/Markdown
5. Add email notifications

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
