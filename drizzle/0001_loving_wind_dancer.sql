CREATE TABLE `chat_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`planId` int,
	`role` enum('user','assistant') NOT NULL,
	`content` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `chat_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `intake_responses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`age` int,
	`weight` int,
	`height` int,
	`gender` varchar(32),
	`primaryGoal` varchar(128),
	`secondaryGoals` json,
	`targetWeight` int,
	`timelineWeeks` int,
	`fitnessLevel` enum('beginner','intermediate','advanced'),
	`currentRoutine` text,
	`equipment` json,
	`workoutDaysPerWeek` int,
	`sessionDurationMinutes` int,
	`injuries` text,
	`hasInjuries` boolean DEFAULT false,
	`dietaryPreferences` json,
	`foodAllergies` text,
	`mealsPerDay` int,
	`waterIntakeLiters` int,
	`stressLevel` int,
	`sleepHoursPerNight` int,
	`mentalHealthGoals` json,
	`currentMindfulnessPractice` text,
	`availableTimeSlots` json,
	`weeklySchedule` json,
	`requiresDoctorConsult` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `intake_responses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('reminder','milestone','adjustment','general') NOT NULL,
	`title` varchar(256) NOT NULL,
	`message` text NOT NULL,
	`isRead` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `weekly_checkins` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`planId` int NOT NULL,
	`weekNumber` int NOT NULL,
	`weightChange` int,
	`energyLevel` int,
	`missedWorkouts` int,
	`adherenceNotes` text,
	`mood` int,
	`sleepQuality` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `weekly_checkins_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `wellness_plans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`intakeId` int NOT NULL,
	`weekNumber` int NOT NULL DEFAULT 1,
	`status` enum('generating','active','completed','archived') NOT NULL DEFAULT 'generating',
	`fitnessPlan` json,
	`nutritionPlan` json,
	`mentalHealthPlan` json,
	`pdfUrl` text,
	`pdfKey` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `wellness_plans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `avatarUrl` text;