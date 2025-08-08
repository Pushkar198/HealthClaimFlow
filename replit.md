# Overview

Claim Buddy is a comprehensive health insurance claim management platform that streamlines the claim processing workflow for hospitals, patients, and insurance agents. The application features AI-powered document processing using Google Gemini to automatically extract claim data from medical documents, eliminating manual data entry and reducing processing time. The platform supports multiple user types including individual customers, hospitals, insurance agents, and administrators, each with tailored interfaces and workflows.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client application is built with React 18 using Vite as the build tool and bundler. The UI framework leverages shadcn/ui components built on top of Radix UI primitives, providing a consistent and accessible design system. The styling is implemented with Tailwind CSS using CSS variables for theming support. Navigation is handled by Wouter for client-side routing, and state management utilizes TanStack Query for server state synchronization.

The application follows a component-based architecture with separate pages for different user roles:
- Landing page for user selection
- Customer claim submission portal
- Hospital claim submission portal  
- Agent dashboard for claim review and verification
- Admin dashboard for user and system management

## Backend Architecture
The server is built with Express.js and follows a RESTful API design pattern. The application uses TypeScript throughout for type safety and better developer experience. File uploads are handled through Multer middleware with validation for PDF, JPG, and PNG formats up to 10MB.

The server implements session-based authentication integrated with Replit's OpenID Connect system, providing secure user authentication and authorization. Different user roles (customers, hospitals, agents, admins) have distinct access levels and endpoints.

## Database Design
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema includes:
- Users table for authentication (required by Replit Auth)
- Sessions table for session storage
- Agents table with support for regular and medical agent types
- Claims table with comprehensive claim information and status tracking
- Documents table for storing uploaded files and extracted metadata

The database supports complex relationships between entities and includes proper indexing for performance optimization.

## AI Integration
Google Gemini AI is integrated for intelligent document processing. The system can analyze medical documents (hospital bills, discharge summaries, medical reports) and automatically extract relevant information including:
- Patient demographics and contact information
- Medical details (diagnosis, treatments, medications)
- Financial information (costs, amounts, room types)
- Hospital and provider information
- Insurance policy details

The AI service processes multiple document formats and provides structured JSON output that pre-fills claim forms, significantly reducing manual data entry.

## File Storage and Processing
Document uploads are stored in a local uploads directory with proper file validation and size limits. The system supports multiple file formats (PDF, JPG, PNG) and processes them through the AI pipeline for data extraction. Extracted data is stored in the database and associated with specific claims.

## External Dependencies

- **Neon Database**: PostgreSQL serverless database hosting with connection pooling
- **Google Gemini AI**: Document analysis and data extraction service for processing medical documents
- **Replit Authentication**: OpenID Connect integration for user authentication and session management
- **shadcn/ui**: Component library built on Radix UI primitives for consistent UI design
- **Tailwind CSS**: Utility-first CSS framework for styling with custom theming
- **TanStack Query**: Server state management and caching for efficient data fetching
- **Drizzle ORM**: Type-safe database ORM with PostgreSQL dialect support
- **Express.js**: Web application framework for the backend API server
- **Multer**: Middleware for handling multipart/form-data file uploads