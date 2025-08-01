# Overview

This is a full-stack web application for AI image generation using OpenAI's DALL-E API. The application allows users to create AI images by providing text prompts, with options to customize image size and quality. Built with a modern React frontend and Express.js backend, it features a clean, responsive design using shadcn/ui components and includes image gallery functionality with fullscreen viewing capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives with Tailwind CSS
- **State Management**: TanStack Query (React Query) for server state management
- **Form Handling**: React Hook Form with Zod validation for type-safe form schemas
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with CSS variables for theming and dark mode support

## Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful API endpoints for image generation and retrieval
- **Request Validation**: Zod schemas for runtime type checking and validation
- **Error Handling**: Centralized error handling middleware with proper HTTP status codes
- **Development**: Hot reloading with tsx and custom Vite middleware integration

## Data Storage
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Defined in shared TypeScript files for consistent typing across frontend and backend
- **Tables**: Users table for authentication and generated_images table for storing image metadata
- **Migrations**: Drizzle Kit for database schema migrations and management
- **Development Storage**: In-memory storage implementation for development/testing

## Authentication & Authorization
- **Session Management**: PostgreSQL-backed sessions using connect-pg-simple
- **User Model**: Basic username/password authentication schema
- **Security**: Password hashing and session-based authentication (implementation pending)

# External Dependencies

## AI Service Integration
- **OpenAI API**: DALL-E 3 model for AI image generation
- **Image Parameters**: Support for multiple sizes (1024x1024, 1792x1024, 1024x1792) and quality settings (standard, HD)
- **API Configuration**: Environment variable-based API key management

## Database Services
- **Neon Database**: Serverless PostgreSQL database hosting
- **Connection**: Uses @neondatabase/serverless driver for optimal performance

## Development Tools
- **Replit Integration**: Custom Vite plugins for Replit development environment
- **Runtime Error Handling**: @replit/vite-plugin-runtime-error-modal for development debugging
- **Code Navigation**: Cartographer plugin for enhanced development experience

## UI Component Dependencies
- **Radix UI**: Comprehensive set of accessible React components
- **Lucide React**: Icon library for consistent iconography
- **Embla Carousel**: For image carousel functionality
- **Class Variance Authority**: For component variant management
- **Tailwind Merge**: For efficient CSS class merging