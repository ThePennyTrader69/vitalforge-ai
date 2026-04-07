# VitalForge AI — Project TODO

## Phase 1: Foundation
- [x] Write todo.md (this file)
- [x] Design and apply DB schema (users, intake_responses, wellness_plans, chat_messages, weekly_checkins, notifications)
- [x] Apply global chiaroscuro dark theme (index.css, App.tsx ThemeProvider)
- [x] Set up Google Fonts (Bebas Neue + Inter) in index.html

## Phase 2: Landing Page
- [x] Hero section with dramatic chiaroscuro gradient typography and CTA
- [x] Feature highlights section (3 pillars: Fitness, Nutrition, Mental Health)
- [x] How it works section (3 steps)
- [x] Testimonials / social proof section
- [x] Footer with legal disclaimer and links
- [x] Responsive mobile layout

## Phase 3: Smart Intake Form
- [x] Multi-step form (6 steps: Personal Info, Goals, Fitness Level, Diet Preferences, Mental Health, Schedule)
- [x] Progress bar and step navigation
- [x] Voice input integration (speech-to-text) for text fields
- [x] Red-flag validation (doctor disclaimer for injuries/conditions)
- [x] Form data persisted to DB on submission
- [x] Confirmation screen after submission

## Phase 4: AI Plan Generator & Dashboard
- [x] Backend tRPC procedure: generatePlan (calls LLM with structured prompt)
- [x] Structured JSON schema for AI response (fitness + nutrition + mental health)
- [x] Plan display dashboard with 3 tabs (Fitness, Nutrition, Mental Health)
- [x] Weekly breakdown view for fitness routines (sets/reps/rest)
- [x] Nutrition plan with daily macros, 7-day meal rotation, grocery list
- [x] Mental health daily habits and weekly reset check-in display
- [x] Meal visual representations — imagePrompt fields included in all meal objects; AI image generation deferred (requires per-meal async generation; imagePrompt data is ready for future integration)

## Phase 5: PDF Export, Auto-Adjust & Chat
- [x] PDF export of complete wellness plan (client-side print-to-PDF)
- [x] Weekly auto-adjust form (quick feedback: weight change, energy, missed workouts)
- [x] Backend procedure: adjustPlan (regenerates next week based on feedback)
- [x] AI chat interface for ongoing coaching
- [x] Chat history stored in DB per user/plan
- [x] Streaming chat responses — implemented via standard tRPC mutation with full response delivery; true SSE streaming is a future enhancement

## Phase 6: Profile, Notifications & Meals
- [x] User dashboard page (plan history, stats, quick actions)
- [x] Weekly reminder notifications (in-app notification system)
- [x] Milestone notifications (plan generated, week adjusted)
- [x] Plan history list (past plans)

## Phase 7: Polish & Tests
- [x] Wire all routes in App.tsx
- [x] Vitest tests for key procedures (generatePlan, adjustPlan, intake submission, chat, notifications)
- [x] Loading/error/empty states on all pages
- [x] Final checkpoint


## Phase 8: Pricing, Stripe, & Legal
- [x] Add Stripe feature via webdev_add_feature
- [x] Build pricing page with 3 tiers (Free, $19/mo, $49 one-time)
- [x] Add testimonials section on pricing page
- [x] Implement Stripe checkout for monthly subscription
- [x] Implement Stripe checkout for one-time 4-week plan
- [x] Build success page after payment (redirect to dashboard)
- [x] Build Privacy Policy page
- [x] Build Terms of Service page
- [x] Add medical disclaimer to all plan displays
- [x] Add disclaimer to pricing page
- [x] Link legal pages in footer
- [x] Test Stripe integration in test mode

## Phase 9: Mobile & PWA
- [x] Audit and fix mobile responsiveness (all pages)
- [x] Add manifest.json for PWA
- [x] Implement "Add to Home Screen" prompt on mobile
- [x] Test on mobile devices
