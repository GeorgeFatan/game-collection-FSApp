# GameShelf Collection

**LIVE DEMO:** https://game-collection-fs-app.vercel.app/

> **Performance Notice (Render Free Tier):**
> The backend is hosted on Render using the free tier. Free instances automatically spin down after periods of inactivity, which causes a cold-start delay of up to 50 seconds on the first request of the day. This delay is a limitation of the hosting plan, not application performance.

## Overview

GameShelf Collection is a full-stack web application that allows users to create an account, authenticate securely with Two-Factor Authentication (2FA), and manage their personal video game collection.

## Architecture & Deployment

* **Frontend:** React + TypeScript + Vite (deployed on **Vercel**)
* **Backend:** NestJS + Prisma ORM (deployed on **Render**)
* **Database:** PostgreSQL (hosted on **Supabase**)
* **Transactional Email:** Brevo REST API (for 2FA verification codes)

## Technologies Used

### Frontend
* React
* TypeScript
* Vite

### Backend
* NestJS
* Prisma ORM
* JWT Authentication
* Brevo API (Email 2FA)

## Features

* **User Registration & Login** with password hashing
* **Email-Based Two-Factor Authentication (2FA):** 6-digit one-time verification code sent via Brevo API with 5-minute expiration
* **Protected Routes** secured with JWT
* **Personal Game Shelf:** Add, view details, and remove games using a public gaming API
