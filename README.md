# Tesla Energy Service Platform

A full-stack application with React frontend and Go backend.

[Project GitHub Link](https://github.com/HarryXiong24/tesla-energy-service-platform)

## Project Structure

```
├── frontend/      # React + TypeScript + Vite
├── server/        # Go + Gin + GORM + SQLite
├── doc/           # Project documentation assets, store related images and   documents
├── README.md      # Project README, important to read before you start the project
├── start.sh       # Start the project
└── deploy.sh      # Deploy the project to Firebase Hosting and Cloud Run
```

## Getting Started

> You should read the project documentation before you start the project.

### Online Demo

**Web Application:**

[Web](https://tesla-energy-service-platform.web.app/)

**Desktop Application:**

Download the desktop application from Installer.

```bash
Tesla Energy Service-0.0.0-arm64.dmg
```

> Important Note: Since this is not an official App in Mac, your Mac may show it is from an unidentified developer and cannot open it. If this happens, please run this command to release the Mac Installer in your local env, and then you can open it.

```bash
./deploy.sh electron # there will have a release folder in your root folder, and you can open the app from there
```

### Local Demo

#### Prerequisites

You need to install the following prerequisites to run the project:

> 1. Node.js (>= v22.13.1)
> 2. Go (>= v1.23.1)
> 3. pnpm (>= v9.5.0)

#### Run Everything By One Command

```bash
./start.sh
```

Notes: This script will start both Web and Electron App automatically, and generate Mac desktop Installer in the release folder.

#### Run Frontend Manually

```bash
cd frontend
npm install # Install dependencies
npm run dev # Start the development server
```

Runs on `http://localhost:8000`

Notes: This script will start both Web and Electron App automatically.

#### Run Server Manually

```bash
cd server
go mod tidy # Install dependencies
go run main.go # Start the server
```

Runs on `http://localhost:8080`

# Project Design Approach

> **If you are interested in the project design approach, this part is very important to understand my project design approach from the start.**

## Requirements Analysis

According to the document, I divide the requirements into functional requirements and non-functional requirements.

### Functional Requirements

1. Users should be able to configure the number of battery devices. The system must calculate and display the total price, required land dimension, and site energy density.
2. Users should be able to view their energy service plans anytime even if they clear the browser cache.
3. To support the feature 2, users should be able to have their own accounts, so that they can manage their energy devices plans anytime (Account management features should include login, register, logout, and update information).

### Non-Functional Requirements

1. The application should be intuitive for customers and follow some rules listed in the document.
2. The application should have a good security to protect users' information.
3. The entire app must be runnable with a single command.

**Bonus Features:**

1. Implement as an Electron desktop application.
2. Include a Testing Library for unit tests.

I will try my best to implement them during the development.

## Tech Stack Selection & Reasoning

### Frontend

> React + TypeScript + React Router + Vite + Axios + MobX + Shadcn/ui + TailwindCSS

Notes:

1. React or NextJS? Originally I was thinking of using NextJS because it is a full-stack framework and has a good SEO support and SSR rendering. However, considering the bonus requirement, if I have time to implement an Electron desktop application, NextJS doesn't have a good compatibility with Electron, so I choose React.
2. About Shadcn/ui and TailwindCSS. Shadcn/ui is lightweight and highly customizable, and shadcn/ui is built on top of TailwindCSS. So they are a good combination.
3. About Vite & React Router & Axios. They are standard tools for building a SPA React application by default, so no need to explain too much.
4. MobX or Redux? Redux is too heavy for this demo project, and I like MobX so much personally.

### Backend

> Go + Gin + GORM + SQLite

Notes:

1. Go or NodeJS? Frankly speaking, for this demo project, NodeJS is enough as a server. But I would like to show my ability to use Go to build a backend service.
2. About Gin and GORM. There are standard tools for building a go server by default.
3. About SQLite. SQLite is a lightweight and easy to use in demo projects.

## Overall Design

### System Architecture

![System Architecture Diagram](./doc/assets/system_architecture.png)

### Entities Design

![Entities Design Diagram](./doc/assets/entities_design.png)

### API Design

```bash
# Public Routes
POST   /api/v1/signup
POST   /api/v1/signin
GET    /api/v1/devices

# Protected Routes
GET    /api/v1/users/get-profile
PUT    /api/v1/users/update-profile
POST   /api/v1/users/signout

GET    /api/v1/users/plans/get-plans
GET    /api/v1/users/plans/get-plans/:id
POST   /api/v1/users/plans/create-plan
PUT    /api/v1/users/plans/update-plan/:id
DELETE /api/v1/users/plans/delete-plan/:id
```

## Module Design

### Account Management Module

> Functionality:
>
> 1. User can sign up to the system.
> 2. User can sign in to the system.
> 3. User can sign out from the system.
> 4. User can automatically sign in when they are signed in and token is not expired.
> 5. User can update their profile information.
> 6. User can access my plans and profile page when they are signed in.
> 7. User cannot save plan when they are not signed in, cannot access pages that require authentication.

Here I want to emphasize 3 important points designed in the module:

**Sign up & sign in**

The sign up and sign in flows are pretty similar.

When user submits their email and password, the backend will validate the input, and then either create a new user (sign up) or check the password (sign in). If everything is good, the backend generates a JWT token (valid for 24 hours) and sends it back. The frontend saves this token into `localStorage` and updates the `userStore`, so the UI can show the logged-in state right away.

One thing worth mentioning: during sign up, the password is hashed using bcrypt before saving to the database.

![Sign up & sign in](./doc/assets/signup_signin.png)

**Automatically sign in when token is not expired**

This is how I keep the user logged while the page is refreshed.

When the app first loads, `App.tsx` calls `userStore.initUser()`. This function checks if there's a token in `localStorage`. If there is, it sends a request to `GET /api/users/get-profile` with the token in the header.

The backend middleware (`AuthMiddleware`) verifies the JWT — checks the signature and whether it's expired. If the token is still valid, the backend returns the user's profile, and the frontend restores the logged-in state. If the token is expired or invalid, I just remove it from `localStorage` and the user stays as a guest.

The whole idea is simple: the token is the "proof" of login. As long as it exists and is valid, the user doesn't need to type their password again.

![Automatically sign in when token is not expired](./doc/assets/auto_login.png)

**Protect pages that require authentication**

I did this both in the frontend and backend.

In the frontend, for pages like `/plans` and `/profile`, I wrap them with an `AuthGuard` component to protect the page.

It checks `userStore.user` — if the user is logged in, it renders the page normally. If not, it pops up the sign-in dialog. If the user closes the dialog without signing in, they get redirected back to the home page. This way, unauthenticated users can never see protected content.

In the backend, I use the `AuthMiddleware` to protect the routes that require authentication.

If the token is invalid or expired, the middleware will return a 401 Unauthorized response, and the frontend will redirect the user to the sign-in page.

### Site Configuration Module

> Functionality:
>
> 1. User can configure the device counts and types.
> 2. System will calculate the number of transformer required.
> 3. System will calculate the total price, required land dimension, and site energy density.
> 4. System will calculate an advice for the site layout preview.
> 5. User can save/update the plan.
> 6. User can reset the plan.

The core of this module lives in the `siteConfigureStore`.

All calculations are done as MobX computed properties, so whenever the user changes a device count, everything else (cost, energy, area, layout) updates automatically.

**Configuring device counts**

Each battery type has its own `DeviceCard` with +/- buttons. The user can only change battery counts — transformer count is auto-calculated, so its card doesn't have buttons.

**Transformer calculation**

The rule is simple: `transformers = ceil(totalBatteries / 2)`.

Every 2 batteries need 1 transformer. This is a computed getter in the store, so it always stays in sync with the battery counts.

**Cost, energy, and area calculation**

These are also computed getters.

They loop through each device type, multiply the count by the per-unit value and add up the transformer portion too.

The device information comes from the backend `/api/devices` endpoint, so if device prices change on the server side, the frontend picks them up automatically.

**Site layout preview**

This is probably the most difficult part. I spent a lot of time to design the algorithm and implement UI.

According to the rules, each row has a max width of 100ft. Plus based on the device information, all devices are 10ft deep.

So for the canvas, the height is the number of rows \* 10ft, and it can expand infinitely. The width is the max width of 100ft, it is a constant value, we can use a `scale` value to adjust the width. But our devices can be any width, so we need to scale the canvas to fit the container width. To calculate the `scale` value, I use the `ResizeObserver` API to dynamically scale the drawing to fit the container width. Formula: `scale = max(MIN_SCALE, containerWidth / MAX_SITE_WIDTH)`.

Next is how to arrange the devices into rows. I uses a algorithm to arrange devices into rows:

1. Collect all devices (batteries + transformers) into an array.
2. Sort them by width in descending order (bigger ones first).
3. For each device, try to fit it into the existing row that has the least remaining space but can still fit the device. By doing this, we can minimize the wasted gaps.
4. If no row can fit it, open a new row.

**Save / update plan**

When the user clicks "Save Plan", the `SavePlanDialog` collects the current counts, plus the computed values from the store, and sends them to the backend.

If the user is editing an existing plan (loaded from My Plans page), it calls the update API instead.

If the user is not signed in, we show the sign-in dialog first.

**Reset**

The reset button simply sets all battery counts back to 0 and clears the current plan ID and name.

After reset, the page goes back to the "Unsaved Plan" state, ready for a new configuration.

### My Plans List Module

> Functionality:
>
> 1. User should sign in to the system to access this module.
> 2. User can view their plans list.
> 3. User can create a new plan.
> 4. User can edit a plan.
> 5. User can delete a plan.

This module is simply to design the logic, so I will not show more detailed here. Just some key points for each functionality.

**User should sign in to the system to access this module**

Just use our userStore to check if the user is signed in.

**User can view their plans list**

For list page, it would be better to have a pagination feature. However I didn't implement it for this demo project. It is because in the real scenario, user should not have too many plans, so the pagination is not so necessary. Secondly, for this demo project, pagination is not a key requirement.

**User can create a new plan**

To implement this, I just use router to navigate to the configuration page and let the user configure a new plan.

**User can edit a plan**

To implement this, I also use router to navigate to the configuration page and let the user configure the plan.

But this time, I will pass the data to the siteConfigureStore to load the plan data into the store.

**User can delete a plan**

Using the deletePlan API to delete the plan from the database. And if the deleted plan is currently loaded, I will reset the siteConfigureStore to clear the data.

## How to implement an Electron desktop application

Truth be told, I don't have too many experience to implement an Electron desktop application. So I learned from some online resources while implementing this project and I am so happy to have a chance to learn something new.

Here, I want to share my thoughts about the process.

First, I searched for what conditions need to be met while transforming a web application to an Electron desktop application.

1. The web application should be a SPA application (SPA) instead of a NextJS(SSR) application.
2. If I want to call some desktop APIs like file system, I need to implement a preload script to bridge the gap between the main process and the renderer process. The whole process and learning curve will be a bit challenging. But luckily, this project doesn't have such communication requirements.
3. For a Vite + React application, it is good for using `vite-plugin-electron` plugin to transform the application to an Electron desktop application. And it has a low cost.
4. Last, I just need to learn how to write a `main.ts` file to start the application.

Based on the above analysis, I found that the time cost is not too high. So I decided to implement it.

### Unit Tests

Given the time limit, I didn't aim for full coverage and focused on backend logic that is easy to break when changing code.

**Where the tests live:**

`server/tests/` (plan, password, models, device, repository).

**What is covered:**

1. Plan validation
   Valid inputs (including zero plan and mixed device counts), wrong transformer count, wrong total cost, and negative device counts. Also a table-driven test for more edge cases. Plus `CreatePlan` with empty name returns "plan name is required" without touching the DB.
2. Password helpers
   `HashPassword` + `CheckPassword` round-trip, and `CheckPassword` with wrong password returns false.
3. Models  
   `BuildDeviceCostMap()` returns the expected device IDs and costs. `models.Devices` contains all required device types and sane cost/size values.
4. Device service  
   `GetAllDevices()` returns the same set as `models.Devices` and includes transformer and megapack_xl.
5. Repositories
   User: create + find by ID, find by email, update. Plan: create + find by ID, find by user ID, update, and soft delete (find after delete fails).

**How to run:**

```bash
cd server && go test ./tests/ -v
```
